# Employee Task Management REST API

## Setup
1. Install Node.js LTS.
2. Open this folder in VS Code or terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Server: `http://localhost:3000`.

Data is stored in an in-memory array, so it resets when the server restarts.

## Task JSON
Send JSON with: `title`, `description`, `assignedTo`, `priority`, `status`, `dueDate`.
Priority: `Low`, `Medium`, `High`.
Status: `Pending`, `In Progress`, `Completed`.
Date format: `YYYY-MM-DD`.

Example:
```json
{
  "title": "Prepare Report",
  "description": "Prepare monthly report",
  "assignedTo": "Ali",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-01"
}
```

## API Testing (Postman / Thunder Client)
Use `http://localhost:3000` as the base URL.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/1` | Get task by ID |
| POST | `/api/tasks` | Create task (send JSON) |
| PUT | `/api/tasks/1` | Replace task (send all fields) |
| PATCH | `/api/tasks/1` | Update selected fields |
| DELETE | `/api/tasks/1` | Delete task |
| GET | `/api/tasks/status/Pending` | Filter by status |
| GET | `/api/tasks/priority/High` | Filter by priority |
| GET | `/api/tasks/summary` | Task counts |
| GET | `/api/tasks/employee/Ali` | Tasks assigned to employee |
| GET | `/api/tasks/overdue` | Overdue incomplete tasks |

For POST and PUT, choose Body > raw > JSON in Postman. Set `Content-Type: application/json`.
