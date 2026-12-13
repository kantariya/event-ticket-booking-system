<h1 align="center">🎟️ EventHub</h1>
<h3 align="center">Full-Stack Event Discovery &amp; Ticket Booking System</h3>

<p align="center">
  <img src="https://img.shields.io/badge/build-passing-brightgreen?style=flat-square" alt="Build Passing"/>
  <img src="https://img.shields.io/badge/backend%20tests-67%2F67-brightgreen?style=flat-square" alt="Backend Tests"/>
  <img src="https://img.shields.io/badge/frontend%20tests-42%2F42-brightgreen?style=flat-square" alt="Frontend Tests"/>
  <img src="https://img.shields.io/badge/E2E%20tests-2%2F2-brightgreen?style=flat-square" alt="Playwright E2E Tests"/>
  <img src="https://img.shields.io/badge/TDD-Red%20→%20Green%20→%20Refactor-ff6b6b?style=flat-square" alt="TDD"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22"/>
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5"/>
  <img src="https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 6"/>
  <img src="https://img.shields.io/badge/SQLite-Persistent-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19"/>
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4"/>
</p>

<br/>

<details>
<summary><h2>📑 Table of Contents</h2></summary>

| # | Section | Description |
|:---:|:---|:---|
| 1 | [🌟 Project Overview](#-project-overview) | What EventHub is and what it does |
| 2 | [🏆 Why This Project Stands Out](#-why-this-project-stands-out) | Key highlights for evaluators |
| 3 | [🔑 Demo Seed Credentials](#-demo-seed-credentials) | Local development seed accounts |
| 4 | [✨ Features](#-features) | Core features list |
| 5 | [🎯 Skills Demonstrated](#-skills-demonstrated) | Technical competencies mapped to code |
| 6 | [💻 Tech Stack](#-tech-stack) | Technologies used (backend & frontend) |
| 7 | [🏗️ Architecture Overview](#%EF%B8%8F-architecture-overview) | Three-layer design, JWT flow, DB schema & TDD workflow diagrams |
| 8 | [📁 Project Structure](#-project-structure) | Full monorepo directory tree |
| 9 | [📷 Screenshots](#-screenshots) | Application screenshots |
| 10 | [⚙️ Environment Variables](#%EF%B8%8F-environment-variables) | Configuration reference |
| 11 | [🚀 Installation & Running Locally](#-installation--running-locally) | Step-by-step local setup guide |
| 12 | [📦 Build Instructions](#-build-instructions) | Production build commands |
| 13 | [📖 API Documentation](#-api-documentation) | REST endpoint reference |
| 14 | [🔒 Authentication & Security](#-authentication--security) | Security architecture & access matrix |
| 15 | [🧪 Testing](#-testing) | How to run backend, frontend & E2E tests |
| 16 | [📊 Test Report](#-test-report) | Full test results (111/111 passing) |
| 17 | [💡 Design Decisions & Trade-offs](#-design-decisions--trade-offs) | Architectural reasoning & trade-offs |
| 18 | [🔮 Future Improvements](#-future-improvements) | Planned enhancements |
| 19 | [🤖 My AI Usage](#my-ai-usage) | Transparent AI usage disclosure |
| 20 | [👤 Author](#-author) | Contact information |

</details>

---

## 🌟 Project Overview

**EventHub** is a full-stack Event Ticket Booking System built for the Incubyte TDD Kata assessment using a strict **Red → Green → Refactor** test-driven development workflow. It pairs a layered **Node.js / TypeScript / Express / Prisma / SQLite** REST API with a modern, dark-themed **React 19 / Vite / Tailwind CSS v4** single-page application (SPA).

The platform supports role-based access control (`USER` and `ADMIN`), upcoming event discovery with multi-parameter search and filtering, transactional ticket booking with concurrency-safe seat reservation, personal booking history with historical price preservation and pre-event cancellation, and a full administrator operations suite.

---

## 🏆 Why This Project Stands Out

<table>
  <tr>
    <td align="center" width="25%">
      <h3>🧪 111 Tests</h3>
      <p>100% pass rate across<br/>67 backend + 42 frontend +<br/>2 Playwright E2E workflows</p>
    </td>
    <td align="center" width="25%">
      <h3>⚡ Atomic Transactions</h3>
      <p>Conditional Prisma transactions<br/>prevent concurrent overselling<br/>and double seat restoration</p>
    </td>
    <td align="center" width="25%">
      <h3>🏗️ Clean 3-Layer Backend</h3>
      <p>Routes → Services → Repositories<br/>with repository interfaces,<br/>Zod validation &amp; minor-unit prices</p>
    </td>
    <td align="center" width="25%">
      <h3>🎨 Modern Dark SPA</h3>
      <p>Tailwind CSS v4 design tokens,<br/>accessible modals, skeletons,<br/>and responsive 375px–1440px UI</p>
    </td>
  </tr>
</table>

---

## 🔑 Demo Seed Credentials

When running locally with `npm run db:seed` in `backend/`, the repeatable seed script creates the following development accounts (guarded so it never seeds when `NODE_ENV=production`) along with four upcoming sample events:

| Role | Email | Password |
|:---|:---|:---|
| 👤 **Standard User** | `user@example.com` | `User@123` |
| 🛡️ **Admin** | `admin@example.com` | `Admin@123` |

---

## ✨ Features

- 🔒 **Role-Based JWT Authentication** — Registration and login with normalized emails, `bcryptjs` password hashing, `HS256` JWT issuance/verification, `sessionStorage` persistence, and automatic handling of expired tokens.
- 🎫 **Event Discovery Dashboard** — Responsive card grid showcasing upcoming events with category-based visual headers, real-time seat availability badges (`Available`, `Selling fast`, `Sold out`, `Event started`), and local result sorting.
- 🔍 **Multi-Criteria Search & Filtering** — Server-backed search combining event name, venue, category, date range, and min/max price with debouncing, range validation, and `AbortController` stale-request cancellation.
- 🛒 **Transactional Ticket Booking** — Interactive booking modal with live total calculation, quantity bounds, duplicate-submission prevention, atomic DB reservation preventing concurrent overselling, and instant seat refresh.
- 📋 **My Bookings & Cancellation** — Personal booking history with summary metrics, status filter tabs (`All`, `Confirmed`, `Cancelled`), preserved historical `totalPrice`, and pre-event cancellation with atomic seat restoration.
- 🛡️ **Admin Dashboard & Event Management** — Dedicated admin metrics scoped to upcoming events, responsive table/mobile card management, event creation and editing, atomic `Add Seats` modal, and permanent deletion guarded against `409` booking-history conflicts.

---

## 🎯 Skills Demonstrated

<table>
  <tr>
    <th align="left" width="30%">Skill Area</th>
    <th align="left" width="70%">Where It's Applied</th>
  </tr>
  <tr>
    <td><strong>🔧 Clean Architecture &amp; SOLID</strong></td>
    <td>Three-layer backend (<code>routes → services → repositories</code>), repository interfaces (<code>IUserRepository</code>, <code>IEventRepository</code>, <code>IBookingRepository</code>), thin controllers, and DB-independent services</td>
  </tr>
  <tr>
    <td><strong>🗄️ Relational Databases &amp; Transactions</strong></td>
    <td>Prisma 6 schema with UUID primary keys, SQLite migrations, <code>onDelete: Restrict</code> booking integrity, integer minor currency units, and atomic <code>$transaction</code> updates</td>
  </tr>
  <tr>
    <td><strong>🔐 Application Security</strong></td>
    <td><code>bcryptjs</code> password hashing, <code>HS256</code> JWT allowlist validation, <code>authenticate</code> and <code>requireAdmin</code> middleware, Zod <code>.strict()</code> schemas rejecting role escalation</td>
  </tr>
  <tr>
    <td><strong>🌐 RESTful API Design</strong></td>
    <td>Resource-oriented endpoints, consistent JSON error payloads (<code>{ "message": "..." }</code>), proper HTTP status codes (200, 201, 204, 400, 401, 403, 404, 409, 500)</td>
  </tr>
  <tr>
    <td><strong>⚛️ Modern Frontend</strong></td>
    <td>React 19 with strict TypeScript, React Router v7 route guards (<code>ProtectedRoute</code>, <code>AdminRoute</code>, <code>PublicOnlyRoute</code>), centralized <code>fetch</code> API client, and Context API auth/toast state</td>
  </tr>
  <tr>
    <td><strong>🎨 UI/UX &amp; Accessibility</strong></td>
    <td>Tailwind CSS v4 dark design tokens, Lucide icons, keyboard-accessible dialogs with Escape/focus restoration, loading skeletons, and verified 375px–1440px responsive layouts</td>
  </tr>
  <tr>
    <td><strong>🧪 Testing &amp; TDD Discipline</strong></td>
    <td>111 passing assertions across backend integration/concurrency/unit tests (Vitest + Supertest), frontend component/integration tests (Vitest + RTL), and real-browser E2E workflows (Playwright)</td>
  </tr>
  <tr>
    <td><strong>📝 Git History Discipline</strong></td>
    <td>53 incremental commits narrating Red → Green → Refactor cycles with accurate AI co-authorship trailers</td>
  </tr>
</table>

---

## 💻 Tech Stack

### Backend
- **Runtime & Language:** Node.js 22 LTS, TypeScript (strict mode, ES modules, `NodeNext` resolution)
- **Framework:** Express 5
- **ORM & Database:** Prisma ORM 6.x with persistent file-based SQLite (`dev.db` and isolated `test.db`)
- **Validation & Security:** Zod v4, `bcryptjs`, `jsonwebtoken` (`HS256`), `cors`, `dotenv`
- **Testing & Tooling:** Vitest, Supertest, `@vitest/coverage-v8`, `tsx`

### Frontend
- **Framework:** React 19 + TypeScript (strict mode) + Vite 8
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss"`), Lucide React
- **Routing & HTTP:** React Router DOM v7, centralized native `fetch` client with Vite `/api` proxy
- **Testing:** Vitest, React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`, JSDOM, Playwright (Chromium)

---

## 🏗️ Architecture Overview

The system separates the React SPA from the Express REST API. In development, Vite proxies `/api` requests to the Express server on port `5000`.

```mermaid
graph TD
    subgraph FE["Frontend Client (React 19, Vite 8 & Tailwind v4)"]
        AppRouter[AppRoutes] --> ProtectedRoute[ProtectedRoute / AdminRoute]
        ProtectedRoute --> AppLayout[AppLayout]
        AppLayout --> EventsPage[EventsPage]
        AppLayout --> MyBookingsPage[MyBookingsPage]
        AppLayout --> AdminPages[Admin Pages]
        AuthCtx[AuthContext] -. Session &amp; 401 Handler .-> ApiClient[Centralized apiClient]
        EventsPage --> ApiClient
        MyBookingsPage --> ApiClient
        AdminPages --> ApiClient
    end

    subgraph BE["Backend Server (Express 5 & TypeScript)"]
        AuthMW[authenticate / requireAdmin] --> ZodMW[Zod validate Middleware]
        ZodMW --> Routes[Auth / Event / Booking Routes]
        Routes --> Services[AuthService / EventService / BookingService]
        Services --> RepoIfaces[Repository Interfaces]
        RepoIfaces --> PrismaRepos[Prisma Repositories &amp; Transactions]
        Routes -. Errors .-> ErrHandler[Centralized errorHandler]
    end

    subgraph DB["Persistence Layer (SQLite via Prisma 6)"]
        PrismaRepos --> SQLite[(Persistent SQLite DB)]
    end

    ApiClient ====>|"/api/* JSON over HTTP + Bearer JWT"| AuthMW
```

### Key Architectural Patterns
1. **Three-Layer Backend**: Routes handle HTTP, Zod validation, and RBAC middleware; Services enforce business rules via repository interfaces without importing Express or Prisma; Prisma repositories isolate queries, error mapping (`P2002`, `P2003`, `P2025`), and transactions.
2. **Concurrency-Safe Transactions**: Ticket booking and cancellation execute a conditional `updateMany` first inside `prisma.$transaction`, preventing overselling, duplicate cancellations, and SQLite lock-upgrade conflicts.
3. **Integer Minor Currency Units**: Prices are validated to 2 decimal places and stored in SQLite as integer cents (`ticketPrice`, `totalPrice`), avoiding floating-point arithmetic drift while exposing intuitive currency amounts in JSON.
4. **Centralized Frontend API Client**: All API requests flow through `apiRequest` using relative `/api` paths, automatic `Authorization: Bearer` header injection, `204` empty-body handling, and `401` session expiration clearing.

### 🔐 JWT Authentication & Booking Flow

```mermaid
sequenceDiagram
    actor User
    participant React as React Client
    participant Client as apiClient
    participant Middleware as Auth &amp; Zod Middleware
    participant Service as Backend Services
    participant Repo as Prisma Repository
    participant DB as SQLite DB

    Note over User, DB: Registration &amp; Login
    User->>React: Submit registration form
    React->>Client: POST /api/auth/register
    Client->>Middleware: Validate body (rejects role)
    Middleware->>Service: register()
    Service->>Service: Hash password with bcryptjs
    Service->>Repo: create(USER)
    Repo->>DB: INSERT User
    DB-->>React: 201 Created (SafeUser)

    User->>React: Submit login form
    React->>Client: POST /api/auth/login
    Client->>Service: login()
    Service->>Repo: findByEmail()
    Service->>Service: Verify bcrypt hash &amp; sign HS256 JWT
    Service-->>React: 200 OK + { token, user }
    React->>React: Persist session in sessionStorage

    Note over User, DB: Transactional Ticket Booking
    User->>React: Confirm ticket quantity
    React->>Client: POST /api/events/:id/book (Bearer JWT)
    Client->>Middleware: Verify HS256 JWT + Zod body
    Middleware->>Service: bookTickets()
    Service->>Repo: bookTickets() inside $transaction
    Repo->>DB: Conditional UPDATE Event seatsAvailable &gt;= tickets
    Repo->>DB: INSERT Booking (CONFIRMED, historical totalPrice)
    DB-->>React: 201 Created (BookingDto)
```

### 🗄️ Database Schema

```mermaid
erDiagram
    User {
        string id PK "UUID"
        string name
        string email UK
        string passwordHash
        enum role "USER | ADMIN"
        datetime createdAt
    }

    Event {
        string id PK "UUID"
        string eventCode UK
        string name
        string venue
        string category
        datetime dateTime
        int ticketPrice "Minor units (cents)"
        int seatsAvailable
        datetime createdAt
    }

    Booking {
        string id PK "UUID"
        string userId FK
        string eventId FK
        int tickets
        int totalPrice "Minor units (cents)"
        enum status "CONFIRMED | CANCELLED"
        datetime bookedAt
    }

    User ||--o{ Booking : "places (Restrict)"
    Event ||--o{ Booking : "has (Restrict)"
```

### 🔄 TDD Workflow

Every business feature was developed strictly using the Red → Green → Refactor cycle:

```mermaid
flowchart LR
    RED["🔴 RED<br/>Write Failing Test"] --> GREEN["🟢 GREEN<br/>Minimum Passing Code"]
    GREEN --> REFACTOR["🔵 REFACTOR<br/>Clean &amp; Preserve Behavior"]
    REFACTOR --> COMMIT["✅ COMMIT<br/>All Tests Pass"]
    COMMIT --> RED

    style RED fill:#dc3545,stroke:#a71d2a,color:#fff
    style GREEN fill:#198754,stroke:#146c43,color:#fff
    style REFACTOR fill:#0d6efd,stroke:#0a58ca,color:#fff
    style COMMIT fill:#6f42c1,stroke:#59359a,color:#fff
```

---

## 📁 Project Structure

```text
event-ticket-booking-system/
├── AGENTS.md                          # Engineering & TDD guidelines
├── README.md                          # Project documentation
├── prompts/                           # Preserved AI conversation histories
├── backend/
│   ├── prisma/
│   │   ├── migrations/                # Prisma SQLite migrations
│   │   ├── schema.prisma              # User, Event & Booking models
│   │   └── seed.ts                    # Idempotent development seed script
│   ├── src/
│   │   ├── config/                    # Environment & shared PrismaClient setup
│   │   ├── domain/                    # Currency helpers, typed errors & DTO mappers
│   │   ├── middlewares/               # auth, requireAdmin, Zod validate, errorHandler
│   │   ├── repositories/              # Repository interfaces & Prisma implementations
│   │   ├── routes/                    # authRoutes, eventRoutes, bookingRoutes
│   │   ├── services/                  # AuthService, TokenService, EventService, BookingService
│   │   ├── app.ts                     # Express app factory & DI wiring
│   │   └── server.ts                  # HTTP server entry point (port 5000)
│   ├── tests/                         # Vitest & Supertest integration/concurrency/unit tests
│   ├── .env.example                   # Development env template
│   ├── .env.test.example              # Isolated test env template
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
└── frontend/
    ├── e2e/                           # Playwright real-browser E2E tests & global setup
    ├── src/
    │   ├── components/
    │   │   ├── admin/                 # EventForm, AddSeatsModal
    │   │   ├── bookings/              # BookingCard
    │   │   ├── common/                # Button, Input, Modal, ConfirmationDialog, etc.
    │   │   ├── events/                # EventCard, BookTicketsModal, categoryMeta
    │   │   └── layout/                # AppLayout, AuthLayout, route guards
    │   ├── context/                   # AuthContext & ToastContext
    │   ├── hooks/                     # useAuth
    │   ├── pages/
    │   │   ├── admin/                 # AdminDashboardPage, AdminEventsPage, Create/EditEventPage
    │   │   ├── auth/                  # LoginPage, RegisterPage
    │   │   ├── EventsPage.tsx         # Event discovery & search dashboard
    │   │   ├── MyBookingsPage.tsx     # Personal booking history & cancellation
    │   │   └── NotFoundPage.tsx       # 404 fallback page
    │   ├── services/                  # apiClient, authService, eventService, bookingService
    │   ├── test/                      # Vitest setup & root routing test
    │   ├── types/                     # Backend API TypeScript contracts
    │   ├── utils/                     # Price, date & availability formatters
    │   ├── App.tsx                    # Router configuration
    │   ├── index.css                  # Tailwind CSS v4 theme & base styles
    │   └── main.tsx                   # React DOM entry point
    ├── index.html
    ├── package.json
    ├── playwright.config.ts
    ├── vite.config.ts                 # Vite /api proxy to http://localhost:5000
    └── vitest.config.ts
```

---

## 📷 Screenshots

> [!NOTE]
> Add captured application screenshots to a `screenshots/` folder at the repository root using the filenames below.

### Login
![Login](./screenshots/login.png)

### Register
![Register](./screenshots/register.png)

### Event Discovery Dashboard
![Event Discovery Dashboard](./screenshots/dashboard.png)

### Search & Filter
![Search & Filter](./screenshots/filter.png)

### Book Tickets Modal
![Book Tickets Modal](./screenshots/book-tickets.png)

### My Bookings & Cancellation
![My Bookings](./screenshots/my-bookings.png)

### Admin Dashboard
![Admin Dashboard](./screenshots/admin-dashboard.png)

### Admin Manage Events
![Admin Manage Events](./screenshots/admin-events.png)

### Admin Create Event
![Admin Create Event](./screenshots/admin-create-event.png)

---

## ⚙️ Environment Variables

### Backend (`backend/.env` & `backend/.env.test`)

Safe templates are provided in `backend/.env.example` and `backend/.env.test.example`:

| Variable Name | Description | Development Example | Test Example |
| :--- | :--- | :--- | :--- |
| `PORT` | Express API server port | `5000` | `5001` |
| `DATABASE_URL` | Persistent SQLite database path | `file:./dev.db` | `file:./test.db` |
| `JWT_SECRET` | Secret key for HS256 JWT signing (min 16 chars) | `replace-with-a-strong-random-secret` | `test-jwt-secret-replace-if-needed` |
| `JWT_EXPIRES_IN` | Token expiration duration | `1h` | `1h` |
| `NODE_ENV` | Runtime environment (`test` for Vitest/E2E) | `development` | `test` |

### Frontend
The frontend uses relative `/api` URLs and routes API traffic through the Vite development proxy in `frontend/vite.config.ts` targeting `http://localhost:5000`. No frontend `.env` file is required for local development.

---

## 🚀 Installation & Running Locally

### Prerequisites
- **Node.js 22 LTS** (verified on `v22.17.1`) and **npm** (verified on `10.9.2`)

### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd event-ticket-booking-system
```

### Step 2: Set Up and Run the Backend
1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create local `.env` and `.env.test` files from the provided templates (do not commit `.env` or `.env.test`):
   ```bash
   cp .env.example .env
   cp .env.test.example .env.test
   ```
   Update `JWT_SECRET` in `.env` with a strong secret (at least 16 characters).
3. Generate Prisma Client, apply migrations to `dev.db`, and seed sample data:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   The API server will listen on `http://localhost:5000`.

### Step 3: Set Up and Run the Frontend
1. Open a second terminal, navigate to `frontend/`, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. All `/api` requests are proxied to `http://localhost:5000`.

---

## 📦 Build Instructions

### Backend Typecheck & Production Build
```bash
cd backend
npm run typecheck
npm run build
npm start
```
Compiled JavaScript output is emitted to `backend/dist/`.

### Frontend Typecheck & Production Build
```bash
cd frontend
npm run typecheck
npm run build
```
Optimized static assets are emitted to `frontend/dist/`.

---

## 📖 API Documentation

All error responses return consistent JSON: `{ "message": "Human-readable error message" }`. Monetary values (`ticketPrice`, `totalPrice`) are returned in major currency units (e.g. `49.99`) and stored internally as integer minor units.

### Authentication Endpoints
| HTTP Method | Endpoint | Description | Request Body | Authorization |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new `USER` account | `{ name, email, password }` | Public |
| `POST` | `/api/auth/login` | Authenticate & receive JWT + user | `{ email, password }` | Public |

### Event Endpoints
| HTTP Method | Endpoint | Description | Request / Query | Authorization |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/events` | List upcoming events (sorted ascending) | *None* | Authenticated |
| `GET` | `/api/events/search` | Search upcoming events with combined filters | `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice` | Authenticated |
| `POST` | `/api/events` | Create a new event | `{ eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }` | Admin Only |
| `PUT` | `/api/events/:id` | Update event details (preserves booking prices) | Partial event fields | Admin Only |
| `DELETE` | `/api/events/:id` | Delete event (`409` if bookings exist) | *None* | Admin Only |

### Booking & Seat Inventory Endpoints
| HTTP Method | Endpoint | Description | Request Body | Authorization |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/events/:id/book` | Atomically reserve seats & create `CONFIRMED` booking | `{ tickets }` | Authenticated |
| `POST` | `/api/events/:id/add-seats` | Atomically increment `seatsAvailable` | `{ seats }` | Admin Only |
| `GET` | `/api/bookings/me` | View authenticated user's bookings (newest first) | *None* | Authenticated |
| `POST` | `/api/bookings/:id/cancel` | Cancel owner's booking before start & restore seats | *None* | Booking Owner |

---

## 🔒 Authentication & Security

1. **Password Hashing**: Passwords are hashed using `bcryptjs` (salt rounds: `10`) and `passwordHash` is never returned in API responses.
2. **Strict HS256 JWT Verification**:
   - Tokens are signed with `HS256`, include `sub` (user ID), `role`, and `exp`, and are verified using an explicit `algorithms: ["HS256"]` allowlist.
   - Missing, malformed, expired, or invalidly signed tokens return HTTP `401`.
3. **Privilege Escalation Prevention**: Public registration rejects `role` fields via `.strict()` Zod validation and always assigns `USER`. Admin actions verify `ADMIN` role server-side via `requireAdmin` (`403` otherwise).
4. **Frontend Session Handling**: JWTs and safe user info are stored in `sessionStorage`, checked for `exp` on load, and automatically cleared when expired or upon receiving a `401` from protected endpoints.

### Security Access Matrix

| Endpoint | Public | User | Admin |
|:---|:---:|:---:|:---:|
| `POST /api/auth/register` | ✅ | ✅ | ✅ |
| `POST /api/auth/login` | ✅ | ✅ | ✅ |
| `GET /api/events` | ❌ | ✅ | ✅ |
| `GET /api/events/search` | ❌ | ✅ | ✅ |
| `POST /api/events/:id/book` | ❌ | ✅ | ✅ |
| `GET /api/bookings/me` | ❌ | ✅ | ✅ |
| `POST /api/bookings/:id/cancel` | ❌ | ✅ (Owner only) | ✅ (Owner only) |
| `POST /api/events` | ❌ | ❌ | ✅ |
| `PUT /api/events/:id` | ❌ | ❌ | ✅ |
| `DELETE /api/events/:id` | ❌ | ❌ | ✅ |
| `POST /api/events/:id/add-seats` | ❌ | ❌ | ✅ |

---

## 🧪 Testing

### Backend Integration, Concurrency & Unit Tests
Runs sequentially (`fileParallelism: false`) against an isolated persistent SQLite test database (`backend/prisma/test.db`):
```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Component & Integration Tests
Runs with Vitest, React Testing Library, and JSDOM:
```bash
cd frontend
npm test
npm run test:coverage
```

### End-to-End Browser Tests (Playwright)
Runs Chromium against the real Vite dev server, Express API, and an isolated `test.db`:
```bash
cd frontend
npx playwright install chromium   # first time only
npm run test:e2e
```

---

## 📊 Test Report

All **111** automated tests across backend, frontend, and end-to-end Playwright workflows pass (`100%` pass rate).

```text
================================================================================
                                 TEST RESULTS SUMMARY
================================================================================
Backend (Vitest + Supertest + Prisma/SQLite):
  ✔ Test Files Passed: 15 / 15
  ✔ Passing Tests:     67 / 67  (0 failed, 0 skipped)
  ✔ V8 Coverage:       91.94% Stmts | 80% Branch | 98.86% Funcs | 91.89% Lines
                       (100% statement/function/line coverage in domain & services)

Frontend (Vitest + React Testing Library + JSDOM):
  ✔ Test Files Passed: 10 / 10
  ✔ Passing Tests:     42 / 42  (0 failed, 0 skipped)
  ✔ V8 Coverage:       83.79% Stmts | 72.15% Branch | 81.32% Funcs | 85.24% Lines

End-to-End (Playwright + Chromium against real Express + Vite + test.db):
  ✔ E2E Workflows:     2 / 2    (0 failed, 0 console errors, 0 horizontal overflow)
================================================================================
```

### Detailed Test Breakdown

#### Backend Test Suite (`67 / 67` Passed)
- `tests/infrastructure.test.ts`: Isolated persistent `test.db` safeguard verification (`1/1`)
- `tests/services.unit.test.ts`: Currency precision & repository-mocked service invariant tests (`3/3`)
- `tests/auth.register.test.ts`: Normalization, bcrypt hashing, duplicate email `409`, concurrent race, role rejection (`5/5`)
- `tests/auth.login.test.ts`: JWT `HS256` claims, `ADMIN` token, generic `401` errors, validation (`4/4`)
- `tests/auth.middleware.test.ts`: Missing/malformed/expired/disallowed-alg tokens, `requireAdmin` `403` (`8/8`)
- `tests/events.create.test.ts`: Admin creation, minor-unit persistence, boundary `0` values, duplicate `409`, validation (`6/6`)
- `tests/events.list.test.ts`: Auth guard, empty state, upcoming ascending filter excluding past events (`3/3`)
- `tests/events.search.test.ts`: Case-insensitive partial/category matching, inclusive range bounds, combined filters (`5/5`)
- `tests/events.update.test.ts`: Partial updates, retaining own `eventCode`, preserving historical booking prices (`5/5`)
- `tests/events.delete.test.ts`: `204` deletion, `409` booking-history conflict protection, auth & validation (`4/4`)
- `tests/events.addSeats.test.ts`: Atomic seat increment, concurrent `add-seats` updates, validation, RBAC (`4/4`)
- `tests/bookings.book.test.ts`: Atomic booking & `totalPrice` math, inventory checks, past-event rejection, concurrent anti-oversell (`6/6`)
- `tests/bookings.me.test.ts`: User isolation, newest-first order, historical prices, confirmed & cancelled (`3/3`)
- `tests/bookings.cancel.test.ts`: Owner-only `403`, past/started rejection, duplicate `409`, concurrent single seat restoration (`7/7`)
- `tests/seed.test.ts`: Seeded accounts/events, repeatability preserving inventory, production guard (`3/3`)

#### Frontend Test Suite (`42 / 42` Passed)
- `src/test/setup.test.tsx`: Root routing redirect & 404 page (`2/2`)
- `src/services/apiClient.test.ts`: Auth headers, `204` handling, error parsing, `401` handling, query params, price formatting (`7/7`)
- `src/context/AuthContext.test.tsx`: `sessionStorage` restore, expired JWT cleanup, login/logout, `ProtectedRoute`/`AdminRoute`, `401` auto-clear (`6/6`)
- `src/components/layout/AppLayout.test.tsx`: Role-scoped navigation, mobile menu close on navigation, logout (`3/3`)
- `src/pages/auth/AuthPages.test.tsx`: Login/register validation, password visibility toggle, duplicate-submit prevention, role redirects, `409` handling (`7/7`)
- `src/pages/EventsPage.test.tsx`: Skeletons, availability states, empty/error retry, category & combined filter validation/clearing (`4/4`)
- `src/components/events/BookTicketsModal.test.tsx`: Min/max quantity bounds, total calculation, booking confirmation & seat refresh, `400` error display (`2/2`)
- `src/pages/MyBookingsPage.test.tsx`: Summary metrics, historical price preservation, status tabs, cancellation eligibility & confirmation (`4/4`)
- `src/pages/admin/AdminEvents.test.tsx`: Real upcoming metrics, `AddSeatsModal` validation/projection, `204` delete & `409` conflict handling (`3/3`)
- `src/pages/admin/EventFormPages.test.tsx`: Create/edit inline validation, `409` duplicate code, direct `/edit` route loading & `PUT` update (`4/4`)

#### Playwright End-to-End Suite (`2 / 2` Passed)
- `e2e/booking-workflows.spec.ts`:
  1. Regular user registration → login → category/search discovery → booking 2 tickets (`$99.98`) → My Bookings verification → cancellation → seat restoration (`120`) → admin route block → responsive overflow checks (`375px`, `768px`, `1024px`, `1440px`) (`1/1`)
  2. Admin login → create event → edit event → add seats (`40 + 15 = 55`) → delete event without bookings (`1/1`)

---

## 💡 Design Decisions & Trade-offs

| Decision | Chosen Approach | Why | Trade-off |
|:---|:---|:---|:---|
| **Database & ORM** | Prisma 6 + file-based SQLite (`dev.db` / `test.db`) | Zero external DB setup for local evaluation while keeping repositories ready for PostgreSQL migration | SQLite uses single-writer locking (`connection_limit=1`), requiring schema/provider config update for PostgreSQL |
| **Concurrency Safety** | Conditional `updateMany` first inside `$transaction` | Prevents overselling, double seat restoration, and SQLite read-to-write lock upgrade deadlocks | Ties transaction orchestration to repository layer |
| **Currency Handling** | Integer minor units in DB, major units in API/UI | Eliminates floating-point math drift on `ticketPrice * tickets` while keeping JSON intuitive | Assumes 2-decimal currency precision |
| **Token Persistence** | `sessionStorage` with JWT `exp` validation | Survives page refresh within tab without persisting across browser restarts | Requires backend stateless JWT (no server-side revocation list) |
| **Edit Event Hydration** | `location.state` with `GET /api/events` fallback | Supports direct URL navigation and refresh without inventing an unrequested `GET /api/events/:id` endpoint | Scoped to upcoming events exposed by the backend |
| **Event Visuals** | Category-based CSS gradients & Lucide SVG visuals | Looks cohesive offline and avoids adding unsupported image fields or unreliable external URLs | Uniform card aesthetic rather than custom photography |

---

## 🔮 Future Improvements

1. **Event Detail Page** — Dedicated `/events/:id` view backed by a `GET /api/events/:id` endpoint for shareable event links.
2. **PostgreSQL Production Profile** — Migrate Prisma provider to PostgreSQL for multi-instance horizontal scaling.
3. **Pagination & Server-Side Sorting** — Add cursor or offset pagination to `GET /api/events` and `GET /api/bookings/me` for larger catalogs.
4. **Admin Booking & Seat Audit View** — Expose booking counts per event for administrators.

---

## My AI Usage

This project was developed following a strict Red → Green → Refactor TDD workflow with AI assistance credited across **52 of 53 commits** in the repository history (the initial Phase 0 setup commit was authored directly, followed by 52 AI co-authored TDD/infrastructure commits). Preserved conversation exports and histories are maintained in `prompts/`.

### AI Tools Used
- **ChatGPT** — Used for initial project planning, authoring the engineering and TDD guidelines in `AGENTS.md`, and structuring phase prompts; credited via `Co-authored-by: ChatGPT` across commits.
- **Gemini (Antigravity)** — Primary pair-programming coding assistant used across backend, frontend, testing, and documentation tasks; credited via `Co-authored-by: Gemini` across commits.

### How AI Was Used
1. **Enforcing Red → Green → Refactor TDD**:
   - *RED* — Drafted failing Supertest integration tests, concurrency race tests, Vitest + React Testing Library component tests, and Playwright E2E workflows before writing implementation code.
   - *GREEN* — Implemented the minimum Express/Prisma/React code required to pass each test suite cleanly.
   - *REFACTOR* — Extracted reusable UI primitives, added JSON 404 fallback handling, and wrote isolated service unit tests while keeping all tests green.
2. **Backend Development**:
   - Scaffolded the three-layer architecture (`routes → services → repositories`), Prisma 6 SQLite schema/migrations, `HS256` JWT authentication and RBAC middleware, Zod validation, atomic booking/cancellation transactions, and repeatable `prisma/seed.ts`.
3. **Frontend Development**:
   - Configured Tailwind CSS v4 design tokens, centralized `/api` client with `401` session expiration handling, `AuthContext`, protected/admin routing, event discovery/search, booking modal, `MyBookingsPage`, and admin CRUD/add-seats/delete screens.
4. **Documentation**:
   - Generated this `README.md` structure and verified all metrics, file paths, and test breakdowns against actual project outputs.

### What I Did Myself
- Set up the repository, supplied the authoritative Incubyte assessment specification, and directed each development phase.
- Reviewed changes, ran local commands/commits, and maintained AI usage transparency and `prompts/` artifacts.
- Verified application behavior and curated final submission deliverables (screenshots and personal reflection).

### Reflection

Using AI significantly improved my development workflow by reducing the time spent on repetitive tasks, project setup, test generation, and implementation. ChatGPT helped me plan the architecture, break down requirements, and prepare structured prompts, while Google Antigravity assisted with code implementation and debugging.

One of the most useful aspects was combining AI assistance with Test-Driven Development, which provided a structured approach to validating functionality and maintaining code quality.

However, AI can make incorrect assumptions, introduce unnecessary complexity, and generate code that may not fully satisfy the actual requirements. To minimize these issues, I used an AGENTS.md file to provide clear project requirements, architectural guidelines, coding standards, and TDD practices, helping AI maintain consistency throughout development. This also highlighted the importance of reviewing generated code, understanding implementation decisions, and verifying functionality through meaningful tests rather than blindly accepting AI-generated solutions.

Overall, this project helped me understand how AI can improve developer productivity while reinforcing the importance of human judgment, technical understanding, and responsibility for the final code.

---

## 👤 Author

- **Kishan Kantariya**
- **GitHub**: [@kantariya](https://github.com/kantariya)
