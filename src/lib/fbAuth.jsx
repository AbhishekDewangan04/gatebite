import { createContext, useContext, useEffect, useState } from "react";

const VERSION = "10.12.2";
const HOST = `https://www.gstatic.com/firebasejs/${VERSION}`;
const TEST_KEY = "gatebite-test-user";

export const showTestLogin = import.meta.env.VITE_SHOW_TEST_LOGIN !== "false";

const TEST_USER = {
  uid: "test-student",
  email: "test@gatebite.app",
  displayName: "Test Student",
  photoURL: "",
};

const readTest = () => {
  if (!showTestLogin || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(TEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

let cachedApp = null;
let cachedAuth = null;

export async function getFirebaseApp() {
  if (cachedApp) return cachedApp;
  const appModule = await import(/* @vite-ignore */ `${HOST}/firebase-app.js`);
  cachedApp = appModule.getApps().length ? appModule.getApp() : appModule.initializeApp(firebaseConfig);
  return cachedApp;
}

async function loadFirebaseAuth() {
  if (cachedAuth) return cachedAuth;
  const [app, authModule] = await Promise.all([
    getFirebaseApp(),
    import(/* @vite-ignore */ `${HOST}/firebase-auth.js`),
  ]);
  cachedAuth = { auth: authModule.getAuth(app), authModule };
  return cachedAuth;
}

const shape = (user) => ({
  uid: user.uid,
  email: user.email || "",
  displayName: user.displayName || String(user.email || "Student").split("@")[0],
  photoURL: user.photoURL || "",
});

const FbAuthContext = createContext(null);

export function FbAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const test = readTest();
    if (test) setUser(test);
    if (!firebaseReady) {
      setLoading(false);
      return;
    }
    let alive = true;
    let unsubscribe = () => {};
    loadFirebaseAuth()
      .then(({ auth, authModule }) => {
        if (!alive) return;
        unsubscribe = authModule.onAuthStateChanged(auth, (next) => {
          if (next) setUser(shape(next));
          else setUser(readTest());
          setLoading(false);
        });
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  const signIn = async () => {
    if (!firebaseReady) return { ok: false, reason: "unconfigured" };
    try {
      const { auth, authModule } = await loadFirebaseAuth();
      const provider = new authModule.GoogleAuthProvider();
      const result = await authModule.signInWithPopup(auth, provider);
      setUser(shape(result.user));
      return { ok: true };
    } catch (error) {
      const code = String(error?.code || "");
      if (code.includes("popup-closed-by-user") || code.includes("cancelled-popup-request")) {
        return { ok: false, reason: "closed" };
      }
      if (code.includes("popup-blocked")) return { ok: false, reason: "blocked" };
      return { ok: false, reason: "error" };
    }
  };

  const signInTest = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(TEST_KEY, JSON.stringify(TEST_USER));
    }
    setUser(TEST_USER);
    return { ok: true };
  };

  const signOut = async () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(TEST_KEY);
    }
    setUser(null);
    if (!firebaseReady) return;
    try {
      const { auth, authModule } = await loadFirebaseAuth();
      await authModule.signOut(auth);
    } catch {
      setUser(null);
    }
  };

  return (
    <FbAuthContext.Provider value={{ user, loading, signIn, signInTest, signOut }}>
      {children}
    </FbAuthContext.Provider>
  );
}

export function useFbAuth() {
  return (
    useContext(FbAuthContext) || {
      user: null,
      loading: false,
      signIn: async () => ({}),
      signInTest: () => ({ ok: false }),
      signOut: async () => {},
    }
  );
}
