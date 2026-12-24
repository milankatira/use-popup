# ⚡ UsePopup – Smart & Simple Notification Popup Builder

UsePopup is a powerful yet lightweight popup notification builder that helps you capture user attention, increase engagement, and boost conversion — all without writing a single line of code.
---

## 🚀 Features

### 🔧 Website & Domain Management
- Add multiple websites to your dashboard
- Unique embed script per website
- Toggle popups per domain

### 🎯 Popup Creation & Targeting
- Advanced timing controll

### ✏️ Customization & Design
- Visual editor with live preview
- Custom icon upload
- Modify title, message, and CTA
- Style control: color, border radius, font size
- Optional close button
- Animation effects for entry/exit

### ⚙️ Script Integration
- 1-click embed script copy
- Simple script installation guide
- Automatic popup loader

### 📊 Analytics (Coming Soon)
- Track views, clicks, CTR per popup
- Time-based performance graphs
- Conversion insights per device/domain

### 🧑‍💻 User Dashboard
- Authenticated user access
- Dark mode support
- View all popups created across websites
- Edit / delete popups instantly

---

## 🔐 Tech Stack

- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **API:** Go (`server/`)
- **Database:** MongoDB
- **Auth:** Clerk
- **UI Components:** ShadCN, Lucide Icons
---

### Database Schema

![Schema Diagram](use-popup-schema-diagram.png)

## 🛠 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/milankatira/use-popup
cd use-popup
```

### 2. Set the Environment

Create `.env.local` in the project folder. The Go API reads the same file.

| Variable | Used by | Value |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js | Clerk publishable key |
| `CLERK_SECRET_KEY` | Next.js, Go | Clerk secret key |
| `DATABASE_URL` | Go | MongoDB address with the database name. It must be a replica set, as on Atlas. |
| `API_URL` | Next.js | Address of the Go API, read at build time. Default: `http://localhost:8080`. Required on Vercel. |
| `PORT` | Go | Optional. Default: `8080` |
| `CLERK_JWT_KEY` | Go | Optional. Public key (PEM), to check sign-ins without calling Clerk |
| `CLERK_AUTHORIZED_PARTIES` | Go | Optional. Allowed app addresses, separated by commas |

### 3. Start the App

This needs Node.js, Yarn and Go 1.27.5 or newer.

```bash
yarn install
yarn dev:api   # Go API on port 8080
yarn dev       # in a second terminal: the app on port 3000
```

## 🔌 API

Next.js forwards `/api/*` to the Go API. Private routes need a Clerk session token as `Authorization: Bearer <token>`.

| Method and path | Access | Purpose |
|---|---|---|
| `GET /api/websites/{id}` | Public | Website and popups, for the embed widget |
| `PATCH /api/websites/{id}/settings` | Private | Change the timing |
| `PUT /api/me` | Private | Create the account on first sign-in |
| `GET, POST /api/me/websites` | Private | List or add websites |
| `GET, DELETE /api/me/websites/{id}` | Private | Load or delete a website |
| `GET, POST /api/me/websites/{id}/popups` | Private | List or add popups |
| `PATCH, DELETE /api/me/popups/{id}` | Private | Change or delete a popup |

The embed code on customer websites calls `GET /api/websites/{id}`, so its path and response must not change.

### Tests

```bash
TEST_DATABASE_URL='mongodb://localhost:27017/?directConnection=true' yarn test:api
```

Without `TEST_DATABASE_URL`, the tests are skipped.

### Deployment

Deploy the Go API first, with `server/Dockerfile`. Then set `API_URL` on Vercel and deploy the app.
