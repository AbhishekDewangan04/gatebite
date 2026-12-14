import { FbAuthProvider, useFbAuth } from "@/lib/fbAuth";

export function AuthProvider({ children }) {
  return <FbAuthProvider>{children}</FbAuthProvider>;
}

export function useAuth() {
  const { user, loading, signIn, signInTest, signOut } = useFbAuth();
  return {
    user,
    isAuthenticated: Boolean(user),
    isLoadingAuth: loading,
    signIn,
    signInTest,
    logout: signOut,
  };
}
