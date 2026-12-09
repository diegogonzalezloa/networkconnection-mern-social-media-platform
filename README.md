# NetworkConnection

NetworkConnection is a TypeScript social platform project built around a React
single-page application, an Express API, and MongoDB. The project is being
developed from the NetworkConnection Software Requirements Specification
(NC-SRS-001) and Software Design Document (NC-SDD-001).

> **Project status:** Version 1.0 is in development. The current implementation
> covers account registration, email verification, username availability checks,
> and the login API. The broader social-network features described in the design
> documents are planned work and should not be assumed to be implemented or
> production-ready.

**Screenshots:**

![Screenshot Mobile 1](docs/images/screenshot-mobile-1.png)
![Screenshot Mobile 2](docs/images/screenshot-mobile-2.png)
![Screenshot Desktop](docs/images/screenshot-desktop.png)

## Contents

- [NetworkConnection](#networkconnection)
  - [Contents](#contents)
  - [Current status](#current-status)
  - [Features](#features)
    - [Implemented](#implemented)
    - [Planned in the requirements and design](#planned-in-the-requirements-and-design)
  - [Technology](#technology)
  - [Architecture](#architecture)
  - [Requirements](#requirements)
  - [Local setup](#local-setup)
  - [Environment configuration](#environment-configuration)
  - [Available scripts](#available-scripts)
  - [API](#api)
  - [Security notes](#security-notes)
  - [Deployment direction](#deployment-direction)
  - [Project documentation](#project-documentation)
  - [Author and license](#author-and-license)
  - [Technical references](#technical-references)

## Current status

| Area                                                              | Status                 |
| ----------------------------------------------------------------- | ---------------------- |
| Registration with validation and password hashing                 | Implemented            |
| Email verification flow                                           | Implemented            |
| Username availability endpoint and registration form feedback     | Implemented            |
| Login API                                                         | Implemented            |
| Login form wired to the API and complete session lifecycle        | In progress            |
| Profiles, posts, follows, feeds, search, media, moderation, admin | Planned in the SRS/SDD |

The table reflects the project source inspected for this README. The SRS and SDD
describe the target product, not a guarantee that every feature is present in
the code.

## Features

### Implemented

- Account registration with request validation and bcrypt password hashing.
- Verification email delivery through Gmail OAuth 2.0 and an email verification
  endpoint.
- Username availability check used by the registration interface.
- Login API accepting a username or email; it issues a short-lived access token
  and a refresh token in a signed, HttpOnly cookie.
- Request IDs and structured HTTP logging with sensitive fields redacted.
- Interactive Swagger UI in non-production environments.

### Planned in the requirements and design

- Profile and account settings, privacy controls, user blocking and muting.
- Posts with image/video attachments, captions, hashtags and mentions.
- Following and Explore feeds, cursor pagination, likes, comments, reposts and
  bookmarks.
- Social graph and private-account follow requests.
- Search and trending hashtags.
- Reporting, moderation, audit events and administrative tools.

Real-time chat, push or in-app notifications, ephemeral posts and short-form
video are outside the SRS Version 1.0 scope. Roadmap items can change as
implementation evolves.

## Technology

- **Client:** React 19, TypeScript, Vite, React Router, Tailwind CSS 4, Axios,
  Zod.
- **Server:** Node.js, Express 5, TypeScript, Mongoose, MongoDB, Zod.
- **Shared code:** TypeScript workspace package for common validation and
  utility definitions.
- **Supporting libraries:** bcrypt, JSON Web Tokens, Nodemailer, Helmet, CORS,
  request rate limiting, Pino, Swagger UI.

The versions above describe the package manifests in this checkout. Consult the
lockfile for the resolved dependency versions.

## Architecture

This is an npm workspaces monorepo with three packages:

```text
client/   React + Vite browser application
server/   Express API, authentication modules, MongoDB models and middleware
shared/   Types and validation utilities shared by client and server
```

During local development, `npm run dev` starts the client on
`http://localhost:5173` and the API on `http://127.0.0.1:3000`. Vite proxies
`/api/v1` requests to the API so browser requests use the client origin. The
API's configured prefix is `/api/v1`.

## Requirements

- Node.js **22.22.0 or later**, as declared by the root package manifest.
- npm (the repository includes `package-lock.json`; use npm for workspace
  installation).
- A MongoDB server reachable at the host and port configured below. MongoDB
  Community can be run locally, or use a MongoDB Atlas deployment and configure
  the corresponding connection support in the application.
- Gmail OAuth credentials for the configured Nodemailer mail flow.
- A Cloudinary URL. The current server environment validator requires this
  setting at startup.

The [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
explains supported release lines. Install MongoDB using the
[official MongoDB installation documentation](https://www.mongodb.com/docs/manual/installation/).

## Local setup

1. Clone or open this repository and change into the TypeScript project root
   (the directory containing the root `package.json`).
2. Install the workspace dependencies:

   ```sh
   npm ci
   ```

3. Start MongoDB. For a local MongoDB instance, the defaults below expect
   `127.0.0.1:27017`.
4. Create `server/.env` with the values in
   [Environment configuration](#environment-configuration). Do not commit this
   file.
5. Start the client and API together:

   ```sh
   npm run dev
   ```

6. Open the client at [http://localhost:5173](http://localhost:5173). In
   development, Swagger UI is available at
   [http://127.0.0.1:3000/api/v1/docs](http://127.0.0.1:3000/api/v1/docs).

To start only one process, use `npm run dev:client` or `npm run dev:server` from
the project root. The server validates its required environment settings at
startup and exits with validation errors if any required value is missing or
malformed.

## Environment configuration

Create `server/.env` locally. The `server/src/config/env.ts` schema currently
requires all of these values, including mail and Cloudinary settings:

```dotenv
NODE_ENV=development
LOG_LEVEL=debug

DB_HOST=127.0.0.1
DB_PORT=27017
DB_NAME=networkConnection

APP_HOST=127.0.0.1
APP_PORT=3000
APP_PREFIX=/api/v1
CLIENT_URL=http://localhost:5173
FILE_SIZE=10

COOKIE_SECRET=<64-character-hex-secret>
VERIFICATION_TOKEN_SECRET=<64-character-hex-secret>
VERIFICATION_TOKEN_EXPIRES=15
ACCESS_TOKEN_SECRET=<64-character-hex-secret>
ACCESS_TOKEN_EXPIRES=15
REFRESH_TOKEN_SECRET=<64-character-hex-secret>
REFRESH_TOKEN_EXPIRES=7
PASSWORD_RESET_TOKEN_SECRET=<64-character-hex-secret>
PASSWORD_RESET_TOKEN_EXPIRES=15
EMAIL_CHANGE_TOKEN_SECRET=<64-character-hex-secret>
EMAIL_CHANGE_TOKEN_EXPIRES=15

MAIL_USER=<sender-email-address>
MAIL_CLIENT_ID=<google-oauth-client-id>
MAIL_CLIENT_SECRET=<google-oauth-client-secret>
MAIL_REFRESH_TOKEN=<google-oauth-refresh-token>
MAIL_REDIRECT_URI=<redirect-uri-configured-for-your-google-oauth-client>

CLOUDINARY_URL=<cloudinary-account-url>
```

Generate each cookie/token secret independently with a cryptographically secure
random generator. For example, `openssl rand -hex 32` produces a 64-character
hexadecimal value. Replace every placeholder; blank strings and example secrets
will fail validation or create an unsafe configuration. Set the same client URL
and OAuth redirect URI in the corresponding provider configuration. The API's
current configuration uses local MongoDB host/port values; check
`server/src/loaders/database.ts` before using a MongoDB Atlas URI because
connection handling may need to be adapted.

The client uses the Vite development proxy configured in
`client/vite.config.ts`; there is no client-side secret or required `VITE_*`
setting for the local setup described here.

## Available scripts

Run these commands from the project root:

| Command                | Purpose                                         |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Start API and client together                   |
| `npm run dev:server`   | Start the API in development mode               |
| `npm run dev:client`   | Start the Vite client                           |
| `npm run build`        | Build server, then client                       |
| `npm run build:server` | Compile the server TypeScript                   |
| `npm run build:client` | Typecheck and build the client                  |
| `npm run start`        | Start the built server in production mode       |
| `npm run typecheck`    | Run type checking for workspaces that define it |
| `npm run lint`         | Lint the project with ESLint                    |
| `npm run format:check` | Check formatting with Prettier                  |

The `server` workspace also defines
`npm run seed:admin --workspace @network-connection/server`; review its
implementation and configuration before using it.

## API

The current implemented authentication routes use the `/api/v1/auth` prefix:

| Method | Path                              | Purpose                                         |
| ------ | --------------------------------- | ----------------------------------------------- |
| `GET`  | `/api/v1/auth/username/:username` | Check whether a username is available           |
| `POST` | `/api/v1/auth/register`           | Register an account and send verification email |
| `POST` | `/api/v1/auth/verification`       | Verify an email using its token                 |
| `POST` | `/api/v1/auth/login`              | Sign in with username or email                  |

Interactive API documentation is served at `/api/v1/docs` outside production.
The generated API specification and the route-level Swagger definitions are
maintained in `server/src/config/swagger.ts` and
`server/src/modules/auth/auth.swagger.yaml`. The SRS defines a wider API
surface; endpoints for features that are not implemented should not be inferred
from that design.

## Security notes

- Keep `server/.env` and all provider credentials out of version control. Never
  expose server secrets through client-side `VITE_*` variables.
- Use unique, high-entropy secrets for cookies and each token purpose. Do not
  reuse the placeholders shown above.
- The implemented server applies request validation, sanitization, rate
  limiting, Helmet security headers, CORS restrictions and structured logging.
  These controls do not by themselves constitute a security audit or make an
  unfinished application production-ready.
- The authentication design uses a short-lived access token and an HttpOnly
  refresh-token cookie. OWASP recommends protecting session identifiers and
  sending them over HTTPS; configure HTTPS and cookie settings appropriately for
  a real deployment.

See the [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) for authoritative session-management guidance.

## Deployment direction

The SDD proposes hosting the SPA on Vercel, the API on Render, and persistent
data on MongoDB Atlas. This is a design target rather than a verified
deployment. Before deploying, configure production secrets, provider callback
URLs, allowed client origin, HTTPS, database access controls, and production
cookie settings; then verify every feature and operational requirement that is
in scope.

## Project documentation

- **SRS:** NC-SRS-001, Software Requirements Specification, Version 1.0. It
  defines product scope, functional requirements, quality requirements and
  verification criteria. [File](docs/planning/srs-v1.pdf)
- **SDD:** NC-SDD-001, Software Design Document, Version 1.0 (Draft). It
  describes architecture, modules, data models and proposed interaction flows.
  [File](docs/planning/sdd-v1.pdf)

The SRS and SDD are planning artifacts. When they differ from implemented
behavior, inspect the source code and treat the implementation status above as
current.

## Author and license

Created by Diego Alejandro Gonzalez Loaiza. This project is distributed under
the [MIT License](LICENSE.txt).

## Technical references

These primary sources support the setup and technical descriptions in this README:

- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [MongoDB Manual: installation](https://www.mongodb.com/docs/manual/installation/)
- [Express 5 API reference](https://expressjs.com/en/5x/api/)
- [React documentation](https://react.dev/learn)
- [Vite guide](https://vite.dev/guide/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Mongoose guides](https://mongoosejs.com/docs/guides/)
- [Tailwind CSS with Vite](https://tailwindcss.com/docs/installation/using-vite)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [RFC 7519: JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519)
- [WCAG 2.1 Recommendation](https://www.w3.org/TR/WCAG21/)
