# INSTEA Frontend Development Guide

This guide sets up and verifies the INSTEA React frontend on macOS, Linux, or WSL. For the product synopsis, feature catalog, screenshots, architecture, and sprint roadmap, see the [project README](../README.md).

## Prerequisites

- Git
- Node.js LTS and npm installed in the environment where commands will run
- Recommended: [nvm](https://github.com/nvm-sh/nvm) for Node.js version management

### Install Git and curl in WSL

```bash
sudo apt update
sudo apt install -y git curl
```

### Install Node.js with nvm

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.7/install.sh | bash
source ~/.bashrc
nvm install --lts
nvm use --lts
node --version
npm --version
```

On WSL, install Node.js inside WSL. A Windows installation does not replace the Linux installation used by the WSL terminal.

## Clone and install

```bash
mkdir -p ~/projects
cd ~/projects
git clone https://github.com/buriburi11/INSTEA.git
cd INSTEA/frontend
npm ci
```

If the repository is already cloned, fetch the current remote state before creating a work branch:

```bash
cd ~/projects/INSTEA
git fetch origin --prune
git status -sb
```

## Environment variables

Create a local environment file from the committed example:

```bash
cd ~/projects/INSTEA/frontend
cp .env.example .env.local
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_APP_NAME` | Display name used in the UI | `INSTEA` |
| `VITE_API_BASE_URL` | Base URL of the backend API | `http://localhost:8080/api` |
| `VITE_APP_ENV` | Environment label | `development` |

Read values from `src/config/env.js` instead of accessing `import.meta.env` throughout the application.

```js
import { env } from './config/env'

fetch(`${env.apiBaseUrl}/products`)
```

Vite bundles every `VITE_` value into browser-delivered JavaScript. Never place passwords, private API keys, tokens, or other secrets in frontend environment variables.

## Run the application

```bash
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`. Keep the terminal running while using the site and press `Ctrl+C` to stop it.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build optimized production assets |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run the full test suite once |

## Testing

The frontend uses Vitest, React Testing Library, user-event, jest-dom, and jsdom.

```bash
npm run test:run
```

To run tests in watch mode:

```bash
npm test
```

Press `q` to quit watch mode.

### Test conventions

- Place tests beside the code they cover.
- Use `ComponentName.test.jsx` for React components and `.test.js` for plain modules.
- `describe`, `it`, and `expect` are available globally.
- jest-dom matchers are loaded by `src/setupTests.js`.
- Wrap components that use router features in `MemoryRouter` from `react-router`.
- Prefer queries based on accessible roles, labels, and user-visible names.
- Use `user-event` for keyboard and pointer interactions.

## Before opening a pull request

```bash
npm run test:run
npm run lint
npm run build
git diff --check
git status --short
```

The Vite chunk-size message may appear as a build warning. A successful build still ends with `built in ...`; address code splitting as a separate optimization unless the warning becomes a release requirement.

## Project organization

```text
src/
├── assets/          # Images and branding
├── auth/            # Authentication and permission state
├── components/      # Shared and feature components
├── config/          # Environment configuration
├── data/            # Mock application data
├── layouts/         # Public, member, and admin layouts
├── notifications/   # Member notification state
├── pages/           # Route-level pages
├── services/        # API-facing modules
├── types/           # Shared model definitions
└── utils/           # Validation, pricing, dates, and storage helpers
```

## Development guidelines

- Use semantic HTML elements and native controls before creating custom interactive widgets.
- Confirm every interactive control works with Tab and Enter or Space; use arrow keys for groups where appropriate.
- Give form fields programmatic labels and images meaningful alternative text.
- Keep visible focus states and do not rely on color alone to communicate status.
- Reuse established components, colors, spacing, and patterns before adding new variants.
- Keep mock data free of real personal information and credentials.
- Add new environment variables to `.env.example`, `src/config/env.js`, and the root README table.
- Commit `package-lock.json` whenever dependencies change.
- Do not commit `node_modules/`, `dist/`, local `.env` files, or secrets.

## Troubleshooting

### `npm: command not found`

Reload the shell and select the installed Node.js version:

```bash
source ~/.bashrc
nvm use --lts
```

### `npm ci` reports a lock-file error

Confirm the terminal is in the frontend directory and both package files exist:

```bash
pwd
ls package.json package-lock.json
```

Use `npm install` only if a lock file does not exist or when intentionally changing dependencies.

### Vite reports that the port is in use

Open the alternate URL Vite prints or stop the other development server with `Ctrl+C`.

### Git reports trailing whitespace

Locate the exact line:

```bash
git --no-pager diff --check
```

If a file contains Windows carriage returns, normalize it before rechecking:

```bash
sed -i 's/\r$//' path/to/file
git --no-pager diff --check
```

On macOS, use `perl -pi -e 's/\r$//' path/to/file` if the installed `sed` does not support `-i` without a backup suffix.

## Backend connection

The frontend currently uses mock data and frontend service modules. As backend endpoints are introduced, preserve service-module boundaries so pages and components do not call `fetch` directly. Keep authentication tokens and integration secrets on the backend.
