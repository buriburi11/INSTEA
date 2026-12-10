<p align="center">
  <img src="docs/images/instea-logo.png" alt="INSTEA logo" width="190" />
</p>

<h1 align="center">INSTEA</h1>

<p align="center">
  A responsive tea-house ordering, rewards, community, and operations platform built for customers, members, staff, and administrators.
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#product-preview">Product Preview</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#project-timeline">Timeline</a>
</p>

---

## Project synopsis

INSTEA is a unified web experience for a modern tea house. Customers can discover products and events, customize drinks, place pickup orders, and participate in a loyalty program. Registered members receive a personalized dashboard with Tea Leaves, rewards, stamp cards, streaks, notifications, order history, favorites, and a digital membership card. Staff and administrators use a separate role-aware console to manage products, orders, customers, loyalty activity, community content, access permissions, and employee accounts.

The current implementation focuses on a polished, testable React frontend backed by reusable mock data and service modules. Later sprints connect these flows to a Spring Boot API, PostgreSQL, Square payments, notifications, and cloud media storage.

<p align="center">
  <img src="docs/images/brand-tea-pour.png" alt="Tea being poured into a cup in INSTEA's botanical tea-house setting" width="720" />
</p>

## Project goals

- Give INSTEA a clear public web presence for its story, menu, locations, and events.
- Make drink discovery, customization, pickup ordering, and checkout easy to understand.
- Encourage repeat visits through Tea Leaves, rewards, digital stamps, streaks, and member privileges.
- Build community through seasonal polls, tea trivia, reviews, announcements, and gatherings.
- Provide staff with practical tools for day-to-day operations and role-based administration.
- Deliver a responsive and keyboard-accessible experience with clear validation and application states.

## Features

### Public storefront and ordering

- Branded home, about, menu, product, locations, community, and events pages
- Category browsing and detailed product information
- Drink size, temperature, sweetness, ice, topping, quantity, and special-instruction controls
- Cart pricing, pickup scheduling, contact information, payment placeholder, review, and confirmation flows
- Event list and calendar views with event detail and reservation interfaces

### Member experience

- Registration, sign-in, verification, password recovery, profile, and logout flows
- Personalized member overview and digital member card with QR-code presentation
- Tea Leaves balance, tier progress, reward wallet, leaves history, and redemption options
- Stamp cards, weekly check-in streaks, visit calendars, and milestone progress
- Order history, order details, reorder, favorites, notifications, and notification preferences

### Community and loyalty

- Seasonal product polls and keep-or-retire voting
- Daily tea trivia and member leaderboard
- Announcements, social calendar, events, ratings, and reviews
- Rewards, expiring offers, member privileges, recommendations, and community milestones

### Staff and administration

- Staff sign-in and role-aware administration shell
- Dashboard, order, product, customer, loyalty, and community management
- Poll, announcement, and trivia-question administration
- Roles and permissions matrix
- Employee account list, role and status filters, creation, password reset, deactivation, and reactivation controls

### Accessibility and quality

- Semantic form controls and descriptive labels
- Keyboard-operable buttons, checkboxes, filters, navigation, and toggle controls
- Responsive desktop and mobile layouts
- Loading, error, empty, unauthorized, and validation states
- Automated component and interaction tests with Vitest and React Testing Library

## Product preview

### Storefront

![INSTEA home page with hero, navigation, and product cards](docs/images/home-hero-menu.webp)

<table>
  <tr>
    <td width="50%">
      <img src="docs/images/home-rewards-events.webp" alt="INSTEA rewards information, offers, and upcoming gatherings" />
    </td>
    <td width="50%">
      <img src="docs/images/home-location-story.webp" alt="INSTEA location, brand story, newsletter, and footer" />
    </td>
  </tr>
</table>

<details>
  <summary><strong>View the complete home-page prototype</strong></summary>
  <br />
  <p align="center">
    <img src="docs/images/full-homepage.png" alt="Complete INSTEA home-page prototype" width="600" />
  </p>
</details>

### Ordering, community, and events

<table>
  <tr>
    <td width="50%">
      <img src="docs/images/product-customization.webp" alt="Jasmine Green Tea product customization page" />
    </td>
    <td width="50%">
      <img src="docs/images/community-polls-trivia.webp" alt="Community page with polls, tea trivia, and leaderboard" />
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="docs/images/events-list.webp" alt="Events page with category filters and list or calendar controls" />
    </td>
  </tr>
</table>

### Brand story

![INSTEA About page describing the brand story and tea-house philosophy](docs/images/about-page.png)

### Administration

![Employee Management page with role and status filters and account actions](docs/images/admin-employee-management.webp)

## Architecture

The frontend is organized around page-level routes, reusable UI components, authentication and permission contexts, mock domain data, and service modules that will become the boundary to the backend API.

```mermaid
flowchart TB
    A[React web client] --> B[Service modules]
    B --> C[Spring Boot REST API]
    C --> D[(PostgreSQL)]
    C --> E[Square payments]
    C --> F[Email and SMS]
    C --> G[Cloud media storage]
```

### Entity relationship diagram

[Open the full ERD PDF](docs/architecture/instea-erd.pdf)

[![INSTEA entity relationship diagram](docs/architecture/instea-erd.png)](docs/architecture/instea-erd.pdf)

The data model covers customer and staff identities, products and customization, orders and payments, loyalty transactions, rewards and redemptions, stamps and check-ins, events and reservations, community polls and trivia, reviews, favorites, announcements, and notification preferences.

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, JavaScript, JSX, CSS |
| Routing | React Router 8 |
| Build tooling | Vite 8 |
| Icons | Lucide React |
| Testing | Vitest, React Testing Library, jest-dom, user-event, jsdom |
| Code quality | ESLint |
| Planned backend | Java, Spring Boot, REST API |
| Planned data layer | PostgreSQL |
| Planned integrations | Square, email/SMS verification, cloud object storage |

## Repository structure

```text
INSTEA/
├── docs/
│   ├── architecture/        # ERD and architecture references
│   └── images/              # README product screenshots
├── frontend/
│   ├── public/              # Static public assets
│   ├── src/
│   │   ├── assets/          # Brand and product assets
│   │   ├── auth/            # Authentication and permission contexts
│   │   ├── components/      # Shared, admin, checkout, and member UI
│   │   ├── config/          # Environment configuration
│   │   ├── data/            # Frontend mock data
│   │   ├── layouts/         # Public, member, and admin layouts
│   │   ├── pages/           # Route-level pages
│   │   ├── services/        # API-facing service modules
│   │   ├── types/           # Shared model definitions
│   │   └── utils/           # Validation, pricing, dates, and storage helpers
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Getting started

### Prerequisites

- Git
- Node.js LTS and npm, preferably installed with [nvm](https://github.com/nvm-sh/nvm)

### Install and run

```bash
git clone https://github.com/buriburi11/INSTEA.git
cd INSTEA/frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

For WSL-specific setup and detailed frontend instructions, see [frontend/README.md](frontend/README.md).

## Environment configuration

The frontend reads environment values through `frontend/src/config/env.js`.

| Variable | Purpose | Local default |
| --- | --- | --- |
| `VITE_APP_NAME` | Application display name | `INSTEA` |
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8080/api` |
| `VITE_APP_ENV` | Environment label | `development` |

Copy `frontend/.env.example` to `frontend/.env.local` and adjust local values as needed. Vite exposes every `VITE_` value to the browser, so never place passwords, tokens, or API secrets in these variables.

## Available commands

Run commands from `frontend/`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the frontend |
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run the complete test suite once |

## Testing

The project uses Vitest and React Testing Library for component, page, interaction, service, configuration, and utility tests.

```bash
cd frontend
npm run test:run
npm run lint
npm run build
```

Test files are colocated with the code they cover and use the `.test.js` or `.test.jsx` suffix. Components that use routing should be rendered inside a `MemoryRouter`; shared jest-dom matchers are loaded by `src/setupTests.js`.

Planned testing work includes API integration tests, backend service and repository tests, end-to-end ordering and administrative workflows, accessibility regression checks, and release acceptance testing.

## Developer workflow

1. Fetch the newest remote changes and create a focused branch from the current `main` branch.
2. Keep changes scoped to the assigned Jira work item.
3. Add or update tests for changed behavior.
4. Run `npm run test:run`, `npm run lint`, `npm run build`, and `git diff --check`.
5. Push the branch and open a pull request with a concise summary and verification notes.
6. Have another team member review the pull request before merging.

Do not commit `node_modules/`, production build output, `.env` files, credentials, or other secrets.

## Deployment

Deployment automation is planned for a later sprint. The intended release process is:

1. Validate the frontend and backend in a shared test environment.
2. Configure production environment variables and managed secrets.
3. Build and deploy the React frontend and Spring Boot API.
4. Provision PostgreSQL and cloud media storage.
5. Configure payment and notification integrations.
6. Run release, accessibility, security, and client-acceptance checks.
7. Publish operating and recovery documentation for handoff.

The final hosting provider, production domain, and continuous-deployment workflow will be documented when they are selected.

## Project timeline

The roadmap is organized by sprint and based on the project backlog. Completed sprints established the user interface and accessibility baseline; planned sprints connect the application to production services.

| Sprint | Points | Key milestones | Status |
| --- | ---: | --- | --- |
| Sprint 1 | 25 | Development setup, public website shell, information pages, menu UI, mock product/order data, and administrator shell | Complete |
| Sprint 2 | 38 | Customer authentication and recovery UI, product customization and cart, loyalty dashboard, stamps and streaks, checkout, order history, and favorites | Complete |
| Sprint 3 | 23 | Core administration, loyalty/community administration, member dashboard, admin dashboard, reviews, announcements, and social calendar | Complete |
| Sprint 4 | 44 | Accessibility and responsiveness passes, interaction tests, improved admin sign-in/navigation, and employee account management | Complete |
| Sprint 5 | 40 | API contract, shared test environment, Spring Boot foundation, PostgreSQL, customer authentication, and role authorization | Jan 24 - Feb 6 |
| Sprint 6 | 40 | Order/menu administration backend, public content API, Square integration, customization pricing, pickup scheduling, and cloud storage | Feb 7 - Feb 20 |
| Sprint 7 | 42 | Email/SMS verification, payment lifecycle, order history, rewards engine, QR membership, and production product photos | Feb 21 - Mar 7 |
| Sprint 8 | 42 | Stamps/check-ins, community services, favorites/preferences, notifications, customer settings, validation states, and final accessibility work | Mar 8 - Mar 21 |
| Sprint 9 | 50 | Automated and release testing, client polish, full-stack integration, privacy controls, deployment, handoff, and network-failure handling | Mar 22 - Apr 4 |

## Design resources

- [Interactive INSTEA prototype](https://www.figma.com/proto/MVfQPCwDE737j0Iapnbmad/INSTEA-Website-and-Application-UI?node-id=21-1186&starting-point-node-id=21%3A1186)
- [Entity relationship diagram](docs/architecture/instea-erd.pdf)
- [Project backlog](https://csus-team-stack190.atlassian.net/browse/INST)

## Current limitations

- Frontend data and authentication are currently mocked for development and demonstration.
- Payment entry is a non-production placeholder until Square integration is completed.
- Store, product, event, policy, and contact content may contain temporary client-approved placeholders.
- Production privacy, retention, monitoring, backup, and recovery procedures remain part of the deployment roadmap.

## Team

Developed by Team STACK in collaboration with INSTEA. Product decisions, requirements, and priorities are refined through sprint planning, Jira backlog review, pull-request review, and regular client feedback.

## License and use

This repository is a client-sponsored project and does not currently declare an open-source license. Do not reuse project code, branding, or assets outside the project without permission from the repository owners and INSTEA.
