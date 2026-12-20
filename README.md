# Assignment 1 - Tasks API (Node.js, no frameworks)

- **Full name:** Maksatuly Sayat
- **Group:** SE-2533
- **Last digit of student ID:** 0
- **Variant:** 0 - Tasks, `/api/tasks`, filter by `status`

A small JSON REST API built with the built-in `http` module only. Data is stored in `data/tasks.json`.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install     # no dependencies to install, kept for the standard workflow
npm start       # runs on process.env.PORT or 3000
npm run dev     # restarts on file changes (node --watch)
```

## Task fields

| Field | Rules |
|---|---|
| `title` | string, 1-100 characters, required |
| `description` | string |
| `status` | `todo`, `in-progress` or `done` |
| `dueDate` | real date in `YYYY-MM-DD` format |

The server sets `id` (`crypto.randomUUID()`), `createdAt` and `updatedAt`. Values for them sent by the client, and any unknown fields, are ignored.

## Endpoints

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | |
| GET | `/api/tasks` | List tasks, optional `?status=` filter (case-insensitive) | 200 | |
| GET | `/api/tasks/:id` | Get one task | 200 | 404 |
| POST | `/api/tasks` | Create a task | 201 + `Location` | 400 |
| PUT | `/api/tasks/:id` | Replace a task | 200 | 400, 404 |
| PATCH | `/api/tasks/:id` | Update the fields sent | 200 | 400, 404 |
| DELETE | `/api/tasks/:id` | Delete a task | 204 | 404 |

Unknown paths return 404. A known path with an unsupported method returns 405 with an `Allow` header.

### curl examples

```bash
# GET /
curl http://localhost:3000/

# GET /api/tasks (with filter)
curl "http://localhost:3000/api/tasks?status=todo"

# GET /api/tasks/:id
curl http://localhost:3000/api/tasks/<id>

# POST /api/tasks
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" \
  -d '{"title":"Prepare slides","status":"todo","dueDate":"2027-01-25"}'

# PUT /api/tasks/:id
curl -X PUT http://localhost:3000/api/tasks/<id> -H "Content-Type: application/json" \
  -d '{"title":"Prepare slides v2","status":"in-progress"}'

# PATCH /api/tasks/:id
curl -X PATCH http://localhost:3000/api/tasks/<id> -H "Content-Type: application/json" \
  -d '{"status":"done"}'

# DELETE /api/tasks/:id
curl -X DELETE http://localhost:3000/api/tasks/<id>
```

## Response format

- One record: `{ "data": { ... } }`
- List: `{ "count": 2, "data": [ ... ] }`
- Error: `{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }` (`details` only for validation errors)

## Project structure

```
src/
  server.js    creates the server, request logger, top-level error handling
  router.js    matches method + path (including :id) to a handler
  handlers.js  one function per endpoint
  storage.js   readAll() / writeAll() with fs/promises
  validate.js  validation rules for tasks
  utils.js     sendJson(), sendError(), parseBody(), HttpError
  config.js    base path and student info
data/tasks.json   sample data (5 records)
postman/          Postman collection (v2.1)
```

## Testing

Import `postman/assignment1.postman_collection.json` into Postman. It has the 7 endpoint requests and 4 error cases (invalid JSON, validation error, 404, 405). Run the server first; the collection uses `{{baseUrl}}` (default `http://localhost:3000`) and saves the id of the created task automatically.

## AI usage statement

I used Claude (Anthropic) as a coding assistant, which my instructor allowed for this assignment. Claude generated the code in `src/`, the sample data, this README and the Postman collection from the assignment text. I created the GitHub repository and the Git history, and I test and study the code in order to explain and modify it during the defense.
