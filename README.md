<div align="center">

# GATEBITE

### one gate. one order. less to pay.

**Hostel group food ordering.** Students join a scheduled drop at their gate, add their dishes, and one pooled order splits the delivery and platform fee.

![React](https://img.shields.io/badge/React-0b0b0b?style=for-the-badge&logo=react&logoColor=BEE33A)
![TanStack](https://img.shields.io/badge/TanStack_Start-132D1A?style=for-the-badge&logoColor=F8E9D6)
![Tailwind](https://img.shields.io/badge/Tailwind-132D1A?style=for-the-badge&logo=tailwindcss&logoColor=BEE33A)
![Firebase](https://img.shields.io/badge/Firebase_Auth-E10600?style=for-the-badge&logo=firebase&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-BEE33A?style=for-the-badge&logo=vite&logoColor=132D1A)

**Solo delivery fee ₹70** &nbsp;→&nbsp; **Pooled fee ₹11 per head**

[Quick start](#-quick-start) · [How it works](#-how-it-works) · [Features](#-features) · [Fee calculator](#-fee-calculator) · [Swiggy MCP](#-swiggy-mcp-trace) · [Roadmap](#-roadmap)

</div>

---

## The problem

Ordering late at night from a hostel means paying a full delivery fee and platform fee for one meal, while five other people on your gate are ordering from nearby restaurants at the same hour. Each of them pays the same fee. Each order sends its own rider to the same gate.

## The idea

A **drop** is a scheduled order window at one gate, for example *Main gate, 9:30 PM*. Students join the drop, add their dishes, and when the countdown ends the pool locks. One captain places one order for the whole group. The fee is split between everyone who joined.

> **Fee per head = (₹35 delivery + ₹10 platform) ÷ members**

With 4 members that is **₹11.25 each** instead of **₹70** alone.

---

## 🚀 Quick start

You need **Node 18 or newer** and **npm**.

```bash
git clone https://github.com/AbhishekDewangan04/gatebite.git
cd gatebite
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Open **http://localhost:5173**. You can click **Continue as test user** on the Sign in page and use the whole app straight away. No Firebase account is needed for that.

### Try it in 60 seconds

- [ ] **Home**: watch the live countdown to the 9:30 PM drop
- [ ] **Sign in**: tap *Continue as test user*
- [ ] **Drops**: pick a gate filter, search, then tap *Join Drop*
- [ ] **Pool**: see members, the live fee per head, and vote between two restaurants
- [ ] **Assistant**: tap *Ask assistant*, then *Add to pool* on a suggestion
- [ ] **Captain**: tap *Lock pool and continue*, then confirm the order
- [ ] **MCP trace**: open the drawer and watch the six calls tick off
- [ ] **Tracking**: the order advances every 6 seconds, then show the gate code
- [ ] **Receipt**: see what you saved and leave a star rating
- [ ] **Insights**: edit the assumptions and watch the projection change

Stuck in a demo state? On **Drops**, press **Reset** to restore the starting data.

---

## 🧭 How it works

```mermaid
flowchart LR
    A[Home] --> B[Sign in]
    B --> C[Drops]
    C --> D[Pool]
    D --> E[Assistant]
    E --> D
    D --> F[Captain]
    F -->|Lock pool, then confirm| G[Tracking]
    G -->|Gate code| H[Receipt]
    H -->|Reorder last drop| C
    H --> I[Insights]
```

```mermaid
sequenceDiagram
    participant S as Student
    participant P as Pool
    participant C as Captain
    participant R as Restaurant
    S->>P: Join drop at a gate
    S->>P: Add dishes, vote on restaurant
    Note over P: Countdown ends, pool locks
    P->>C: Combined cart and bill
    C->>R: One order, cash on delivery
    R-->>S: Delivered to the gate
    S->>S: Collect with 4-digit gate code
```

### The rules

| Rule | Value |
| --- | --- |
| Restaurants per drop | 1 |
| Members per pool | 3 to 6 |
| Pool total cap | ₹1000 |
| Fee per head | (35 + 10) ÷ members, live |
| Lock | When the countdown ends |
| Under 3 members | The drop collapses |
| Leaving | Only before lock |
| Payment | Cash on delivery only |
| Placing the order | Fires once, behind a 2-step confirm |
| Cancelling | No cancel button. Call Swiggy customer care |

---

## ✨ Features

<details open>
<summary><b>Core ordering</b></summary>

- Six seeded drops across Main gate, Block B, Block C and Library gate
- Filters (All gates, Main gate, Block B, Veg only, Under ₹250) and live search
- Join a drop in two taps
- Pool page with live member list, empty slots, progress bar and cap
- Restaurant vote before lock, with ties going to the earlier vote
- Leave the pool before lock, and a drop with fewer than 3 members collapses
- Combined cart and bill for the captain, with a 2-step lock and confirm

</details>

<details>
<summary><b>Order assistant</b></summary>

- Suggests dishes from the app's own menu data only, never invented
- Respects budget, veg, open restaurants and your dietary profile
- Shows how much of the delivery fee you save by pooling
- One tap on *Add to pool* updates your pool summary
- Favourite any dish and reorder your last drop

</details>

<details>
<summary><b>Tracking and handoff</b></summary>

- Five-step live tracking that advances every 6 seconds
- Gate handoff: each member gets a 4-digit pickup code and a *Collected* button
- The pool completes once everyone has collected
- A reminder 15 minutes before the pool locks

</details>

<details>
<summary><b>Fairness and impact</b></summary>

- **Fee split toggle**: equal, or by order value
- **Captain rotation**: the next member is named captain for the next drop
- **Trips saved**: rider trips avoided by pooling, shown as an estimate
- **Receipt**: what you paid, what you saved versus ₹70 solo, and a star rating
- **Insights**: orders by slot and an 8-week savings projection driven by editable assumptions

</details>

<details>
<summary><b>Polish</b></summary>

- Light and dark theme, saved between visits
- Skeleton loaders, toasts, empty and error states, with an 8 second timeout and Retry
- Mobile layout down to 390px with a hamburger menu
- Keyboard focus rings and aria labels
- Dietary profile (veg, egg, jain) in the avatar menu
- Streak badge for consecutive drop days

</details>

---

## 🧮 Fee calculator

Delivery ₹35 plus platform ₹10, split across the pool. Solo is ₹70.

| Members | Fee per head | Saved vs solo |
| :---: | :---: | :---: |
| 2 | ₹22.50 | ₹47.50 (drop does not run) |
| 3 | ₹15.00 | ₹55.00 |
| 4 | ₹11.25 | ₹58.75 |
| 5 | ₹9.00 | ₹61.00 |
| 6 | ₹7.50 | ₹62.50 |

Home and Drops show whole rupees. Pool, Captain and Receipt show two decimals.

---

## 🔌 Swiggy MCP trace

The app includes a drawer that shows how a real order would flow through Swiggy's Food MCP server. Open it from **Captain** or **Tracking**.

| # | Tool | When it ticks |
| :---: | --- | --- |
| 1 | `get_addresses` | Captain opens |
| 2 | `search_restaurants` | Captain opens |
| 3 | `get_restaurant_menu` | Captain opens |
| 4 | `update_food_cart` | Pool locks |
| 5 | `place_food_order` | Second confirm |
| 6 | `track_food_order` | Every tracking step |

> **Honest note:** the pool layer is **simulated**. Swiggy MCP carts belong to one signed-in account and are capped at ₹1000, so in a real version a single captain account places one real cart. Every row in the drawer is labelled *Simulated*, and all fee figures are placeholders until measured with real data.

---

## ⚙️ Configuration

Copy `.env.example` to `.env`.

| Variable | Default | What it does |
| --- | --- | --- |
| `VITE_SHOW_TEST_LOGIN` | `true` | Shows the *Continue as test user* button. Set to `false` for real sign-in only |
| `VITE_DATA_STORE` | `local` | `local` keeps data in your browser. `firestore` uses Firebase |
| `VITE_FIREBASE_API_KEY` | empty | Firebase web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | empty | Firebase web app config |
| `VITE_FIREBASE_PROJECT_ID` | empty | Firebase web app config |
| `VITE_FIREBASE_APP_ID` | empty | Firebase web app config |

<details>
<summary><b>Set up real Google sign-in</b></summary>

1. Create a project at the [Firebase Console](https://console.firebase.google.com/).
2. Open **Build → Authentication**, click **Get started**, and enable **Google** under Sign-in method.
3. Under **Settings → Authorized domains**, make sure `localhost` is listed. Add your own domain when you deploy.
4. In **Project settings → General → Your apps**, add a web app and copy its four config values into `.env`.
5. **Restart `npm run dev`.** Vite only reads `.env` at startup.

Never commit `.env`. It is already in `.gitignore`.

</details>

<details>
<summary><b>Troubleshooting</b></summary>

| What you see | What it means |
| --- | --- |
| `CONFIGURATION_NOT_FOUND` in the console | Authentication is not enabled in your Firebase project yet |
| Google popup does not open | Your domain is missing from Authorized domains, or the popup was blocked |
| `Cross-Origin-Opener-Policy ... window.closed` | A harmless popup warning from Firebase |
| `favicon.ico 404` | Harmless |
| Page stays on a loading skeleton | Check `VITE_DATA_STORE`. Use `local` unless Firestore is set up |
| Demo state looks stuck | Open **Drops** and press **Reset** |
| New `.env` values ignored | Restart the dev server |

</details>

---

## 🗂 Project structure

```text
src/
├── routes/          Home, Sign in, Drops, Pool, Assistant, Captain, Tracking, Receipt, Insights
├── components/
│   ├── assistant/   Dish picks and pool summary
│   ├── captain/     Fee split toggle
│   ├── drops/       Drop cards
│   ├── home/        Hero art, bowl, tonight card, intro dialog
│   ├── pool/        Timer and members cards
│   ├── site/        Nav, theme toggle, route guard, MCP trace drawer
│   ├── tracking/    Gate handoff
│   └── ui/          Shared building blocks
└── lib/             Data layer, actions, demo and seed data, rules, auth, theme, clock
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on port 5173 |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |

---

## 🎨 Design

| | Light | Dark |
| --- | --- | --- |
| Background | `#F8E9D6` | `#140D0C` |
| Card | `#FDF4E6` | `#1E1514` |
| Ink | `#132D1A` | `#F8E9D6` |
| Red | `#E10600` | `#E10600` |
| Lime | `#BEE33A` | `#BEE33A` |

Anton for headings and big numbers, DM Sans for body text, and a Georgia italic tagline.

---

## 🗺 Roadmap

- [x] Drops, pools, voting, captain flow and tracking
- [x] Order assistant with dietary profile
- [x] Gate handoff codes, fee split toggle and captain rotation
- [x] Swiggy MCP trace drawer (simulated)
- [x] Google sign-in with Firebase and a test user
- [ ] Real Swiggy MCP cart for the captain account
- [ ] Firestore as the default store, with live updates between phones
- [ ] Push reminders before a pool locks
- [ ] Fees measured from real orders in place of placeholders
- [ ] Pilot across two or three campuses

---

## ⚠️ Status and disclaimer

Gatebite is a **student prototype**. The pool layer, tracking, rider details and fees are simulated. The fee numbers (₹35, ₹10, ₹70) are placeholders, and the trips saved figure is an estimate. This project is **not affiliated with or endorsed by Swiggy**.

---

<div align="center">

Built by [@AbhishekDewangan04](https://github.com/AbhishekDewangan04)

**one gate. one order. less to pay.**

</div>
