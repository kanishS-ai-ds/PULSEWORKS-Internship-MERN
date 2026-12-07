# PulseWorks task dashboard

A small MERN learning project based on the provided dashboard sketch. It includes a React dashboard, an Express REST API, MongoDB persistence with Mongoose, and JWT-based account authentication.

## What you can demonstrate

- Register an account or sign in; passwords are hashed with bcrypt before storage.
- Create, edit, filter, search, complete, and delete tasks.
- See task counts and a recent activity feed update as you work.
- Load six sample tasks in a new workspace to quickly explore the dashboard.
- Add attachment names and sizes to a task. This starter stores attachment metadata only; it does not upload file contents.
- Open a task to see the AI summary and document question-and-answer demo. These are intentionally local examples, not a connection to a real AI service.

## Run locally

Requirements: Node.js 18+ and a running MongoDB instance, either local or hosted.

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long random value.
3. From the project root, run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:5173`, create an account, and try **Load sample tasks**.

The React development server proxies `/api` requests to the Express API at `http://localhost:5000`. The API refuses to start without `JWT_SECRET` and reports a MongoDB connection error if the database is unavailable.

## Project map

- `client/src/App.jsx` — screens, dashboard state, task forms, and demo assistant interactions.
- `client/src/styles.css` — responsive dashboard and login styles.
- `client/src/api.js` — shared API request helper.
- `server/src/index.js` — API routes, authentication, validation, and server startup.
- `server/src/models.js` — Mongoose models for users, tasks, and activity.
- `server/test/api.test.js` — Jest + Supertest coverage for authentication, dashboard tasks, and analytics.

## API tests

Run `npm test` from the project root. Jest exercises valid and invalid registration/login requests, authenticated task and analytics responses, and rejects unauthenticated access. The analytics endpoint is `GET /api/analytics`; task lists are returned by `GET /api/tasks`.

## MERN flow (for a presentation)

1. **React** collects input and displays the workspace.
2. The frontend calls **Express REST endpoints** through `client/src/api.js`.
3. **JWT middleware** checks protected requests and identifies the account.
4. **Mongoose** validates and reads/writes users, tasks, and activity in **MongoDB**.
5. Express returns JSON; React updates the page with the response.

This is a classroom starter, not a production-hardened application. For production, add rate limiting, stricter deployment configuration, real shared workspaces/roles, and secure file storage.
