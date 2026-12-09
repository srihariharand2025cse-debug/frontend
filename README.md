# PulseWorks Student Frontend

This React/Vite frontend connects to a separately hosted REST API. No backend is included in this project, so the app does not use mock data. Configure the API root with `VITE_API_BASE_URL`; it defaults to `http://localhost:5000/api`.

## Run the frontend

```sh
npm install
npm run dev
```

For a different API URL, create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Restart Vite after changing environment variables. The API server must allow browser requests from the frontend origin (CORS).

## Backend API contract

The frontend expects these endpoints and JSON formats. All routes except `POST /auth/login` use a bearer token in the `Authorization` header. Login returns a `token` or `accessToken`.

| Method | Endpoint | Request body / response |
| --- | --- | --- |
| `POST` | `/auth/login` | Body: `{ "email": "...", "password": "..." }`; response: `{ "token": "..." }` (or `accessToken`) |
| `GET` | `/auth/me` | Current user object containing at least `role` |
| `GET` | `/tasks` | Array of tasks (or `{ "tasks": [...] }`); a task has `_id`, `title`, `description`, `priority`, `status`, and optionally `assignedTo.name` |
| `POST` | `/tasks` | Body: `{ "title", "description", "priority", "assignedTo" }` |
| `PUT` | `/tasks/:id` | Body: `{ "status": "pending" \| "in_progress" \| "completed" }` |
| `DELETE` | `/tasks/:id` | Deletes the task |
| `GET` | `/users` | Array of users (or `{ "users": [...] }`); a user has `_id`, `name`, `email`, `role`, and `blocked` |
| `POST` | `/users` | Body: `{ "name", "email", "password" }` |
| `PUT` | `/users/:id` | Body: `{ "blocked": true \| false }` |
| `DELETE` | `/users/:id` | Deletes the user |
| `GET` | `/users/me` | Current user profile with `name` and `email` |
| `PUT` | `/users/me` | Body: `{ "name": "..." }`; returns the updated user profile |

Error responses can include a message in `{ "message": "..." }`, which is displayed in the UI.
