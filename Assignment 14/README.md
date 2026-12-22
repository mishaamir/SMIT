# Library Management REST API – MongoDB Integration

This project is the updated version of the previous Library Management REST API. It uses Node.js, Express.js, MongoDB and Mongoose with MVC architecture. Books are stored in MongoDB instead of an in-memory JavaScript array.

## Requirements

- Node.js (LTS)
- MongoDB Community Server running locally, or a MongoDB Atlas database
- Postman (for API testing)

## Installation

1. Open the `library-management` folder in VS Code or a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. The project includes a local `.env` example for MongoDB:

   ```env
   PORT=3001
   MONGO_URI=mongodb://127.0.0.1:27017/library_management
   ```

   Make sure your local MongoDB server is running before starting the project.

4. If you use MongoDB Atlas, copy your Atlas connection string into `MONGO_URI` in `.env`. Keep the real username and password private. Do not upload `.env` to GitHub.

5. Start the server:

   ```bash
   npm run dev
   ```

   Or:

   ```bash
   npm start
   ```

6. The website runs at `http://localhost:3001` and the API runs under `http://localhost:3001/api/books`.

## Project structure

```text
library-management/
├── config/
│   └── db.js
├── controllers/
│   └── bookController.js
├── middleware/
│   ├── errorHandler.js
│   └── notFound.js
├── models/
│   └── bookModel.js
├── routes/
│   └── bookRoutes.js
├── postman/
│   └── Library-Management-MongoDB.postman_collection.json
├── .env
├── .env.example
├── .gitignore
├── app.js
├── package.json
├── README.md
└── server.js
```

## Frontend

A responsive Library Management dashboard is included in the `public` folder. Open `http://localhost:3001` after starting the server. It provides an overview, book listing, title search, available-book filter, add-book form, edit and delete actions. The frontend calls the existing Express API using `fetch()`.

## Book fields

| Field | Type | Requirement |
|---|---|---|
| title | String | Required |
| author | String | Required |
| category | String | Required |
| publishedYear | Number | Required; valid year, not in the future |
| available | Boolean | Defaults to `true` |
| _id | ObjectId | Generated automatically by MongoDB |

Example request body:

```json
{
  "title": "Node.js Basics",
  "author": "Ali",
  "category": "Programming",
  "publishedYear": 2022,
  "available": true
}
```

For POST and PUT, select **Body → raw → JSON** in Postman. Use `Content-Type: application/json`.

## API endpoints

Base URL: `http://localhost:3001`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/books` | Create a book |
| GET | `/api/books` | Get all books |
| GET | `/api/books/:id` | Get one book by MongoDB ObjectId |
| PUT | `/api/books/:id` | Replace a book; send required fields |
| PATCH | `/api/books/:id` | Update selected fields |
| DELETE | `/api/books/:id` | Delete a book |
| GET | `/api/books/search?title=Node` | Search books by title |
| GET | `/api/books/available` | Get only available books |

### PUT and PATCH

- **PUT** replaces the book details. Send `title`, `author`, `category` and `publishedYear`. `available` is optional and defaults to `true`.
- **PATCH** changes only the fields included in the request body. For example:

  ```json
  {
    "available": false
  }
  ```

## Response codes

- `200` – Request successful
- `201` – Book created
- `400` – Invalid input or ObjectId
- `404` – Book or route not found
- `500` – Internal server error

Responses use a consistent JSON structure with `success`, `message` and, when relevant, `data`.

## Testing with Postman

Import `postman/Library-Management-MongoDB.postman_collection.json` into Postman. Run the requests in this order:

1. Create a book.
2. Get all books and copy a returned `_id`.
3. Replace `{{bookId}}` in the collection variable with that `_id`.
4. Test get-by-ID, PUT, PATCH and DELETE.
5. Test title search and available books.

The collection includes all eight required endpoints.

## Verify MongoDB persistence

1. Create one or more books using POST.
2. Open MongoDB Compass and connect to:

   `mongodb://127.0.0.1:27017`

3. Open the `library_management` database and its `books` collection.
4. Confirm that the created book documents are visible.
5. Stop the Node.js server and start it again.
6. Send GET `/api/books` again. The saved books should still be present because they are stored in MongoDB.

Take a screenshot of the Compass collection and Postman successful responses for submission.

## Security

- `.env` stores the local connection configuration and is ignored by Git.
- `.env.example` contains a safe sample configuration.
- Never commit real MongoDB Atlas credentials or passwords.
- Do not submit `node_modules`.
