# TaskForge

TaskForge is a MERN team task management app with JWT authentication, projects, members, task assignment, role-based access, and dashboard statistics.

## Folder Structure

```text
TaskForge
  backend
    config
    controllers
    middleware
    models
    routes
    server.js
  frontend
    src
      api
      components
      context
      pages
```

## Backend Setup

```bash
cd backend
npm install
npm run dev
```

Required backend environment variables:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskforge?retryWrites=true&w=majority
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Required frontend environment variable:

```env
VITE_API_URL=http://localhost:5000/api
```

## API Test Order

Use `Authorization: Bearer <token>` for protected routes.

1. `POST /api/auth/signup`
2. `POST /api/auth/login`
3. `GET /api/auth/me`
4. `POST /api/projects`
5. `POST /api/projects/:projectId/members`
6. `POST /api/projects/:projectId/tasks`
7. `PATCH /api/tasks/:taskId/status`
8. `GET /api/dashboard`

## Deployment

Backend on Railway:

1. Create a Railway service from the GitHub repo.
2. Set the service root directory to `backend`.
3. Add `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `FRONTEND_URL`.
4. Use `npm start` as the start command.

Frontend on Railway:

1. Create a second Railway service from the same GitHub repo.
2. Set the project root directory to `frontend`.
3. Add `VITE_API_URL=https://your-railway-backend-url/api`.
4. Use build command `npm run build` and output directory `dist`.
5. Use start command `npm start`.

After both deployments, update backend `FRONTEND_URL` with the final Railway frontend URL.

Optional frontend on Vercel:

1. Import the GitHub repo into Vercel.
2. Set the project root directory to `frontend`.
3. Add `VITE_API_URL=https://your-railway-backend-url/api`.
4. Use build command `npm run build` and output directory `dist`.

## Problem Statement

Teams often struggle to track tasks, assign responsibilities, and monitor project progress efficiently. TaskForge was built to provide a centralized team collaboration and task management platform with secure authentication and role-based access.


## Architecture

Frontend (React.js)
→ API Layer (Axios)
→ Backend (Node.js + Express)
→ MongoDB Database

Authentication handled using JWT tokens and protected middleware routes.


## Challenges Faced

- Managing protected routes and JWT authentication
- Synchronizing dashboard statistics dynamically
- Handling role-based project permissions
- Structuring scalable backend APIs