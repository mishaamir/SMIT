# Library Management REST API

## Setup
1. Install Node.js LTS.
2. Open this folder in VS Code or terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Server: `http://localhost:3001`.

Data is stored in an in-memory array, so it resets when the server restarts.

## Book JSON
Send JSON with: `title`, `author`, `category`, `publishedYear`, `available`.
`available` must be a boolean (`true` or `false`).

Example:
```json
{
  "title": "Express Basics",
  "author": "Misha",
  "category": "Programming",
  "publishedYear": 2025,
  "available": true
}
```

## API Testing (Postman / Thunder Client)
Use `http://localhost:3001` as the base URL.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/books` | Get all books |
| GET | `/api/books/1` | Get book by ID |
| POST | `/api/books` | Add a book (send JSON) |
| PUT | `/api/books/1` | Replace book (send all fields) |
| PATCH | `/api/books/1` | Update selected fields |
| DELETE | `/api/books/1` | Delete book |
| GET | `/api/books/search?title=Node` | Search by title |
| GET | `/api/books/available` | List available books |

For POST and PUT, choose Body > raw > JSON in Postman. Set `Content-Type: application/json`.
