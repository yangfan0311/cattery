# cattery

A small cattery management app. Track cats, their details, and their adoption
status through a simple web UI backed by a JSON REST API.

## Tech stack

- **Runtime:** Node.js 22 (see `.nvmrc`)
- **Server:** Express (ESM)
- **Frontend:** static HTML/CSS/JS served by Express
- **Storage:** JSON file at `data/cats.json` (no native dependencies)
- **Tests:** built-in `node --test` runner with `supertest`
- **Lint:** ESLint (flat config)

## Getting started

```bash
npm ci          # install dependencies
npm run dev     # start with auto-reload on http://localhost:3000
npm start       # start without watch
```

Then open http://localhost:3000 and add a cat.

## Scripts

| Command        | Description                                  |
| -------------- | -------------------------------------------- |
| `npm start`    | Start the server                             |
| `npm run dev`  | Start the server with `--watch` auto-reload  |
| `npm test`     | Run the test suite                           |
| `npm run lint` | Lint the codebase                            |

## API

| Method   | Path             | Description               |
| -------- | ---------------- | ------------------------- |
| `GET`    | `/api/health`    | Health check + cat count  |
| `GET`    | `/api/cats`      | List all cats             |
| `POST`   | `/api/cats`      | Create a cat              |
| `GET`    | `/api/cats/:id`  | Fetch one cat             |
| `PATCH`  | `/api/cats/:id`  | Update a cat (e.g. status)|
| `DELETE` | `/api/cats/:id`  | Remove a cat              |

A cat has `name` (required), `breed`, `age`, `status`
(`available` \| `reserved` \| `adopted`), and `notes`.

## Configuration

- `PORT` – HTTP port (default `3000`)
- `HOST` – bind address (default `0.0.0.0`)
