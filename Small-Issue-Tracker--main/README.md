# Small Issue Tracker

Backend: FastAPI + SQLModel + SQLite
Frontend: Angular + Angular Material + Playwright (E2E)

## Project Overview & Objective
A small Issue Tracker with a FastAPI backend and an Angular frontend.
Objective: provide CRUD APIs and a UI to list, search, filter, sort, paginate, create, edit, and view issues, backed by SQLite.

## Backend Setup

1. Create and activate a virtual environment (recommended).
2. Install dependencies:

```bash
pip install -r backend/requirements.txt
```

3. Run the server:

```bash
uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

4. Open the docs at:
- Swagger UI: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/health

## Frontend Setup

1. Navigate to frontend folder and install deps:

```bash
cd frontend
npm install
```

2. Run the dev server:

```bash
npm start
```

- App runs at http://127.0.0.1:4200

## API Summary
- GET /health → {"status":"ok"}
- GET /issues → list (search title, filter: status/priority/assignee, sort: priority|updatedAt asc|desc, pagination: page,pageSize)
  - Response header: `X-Total-Count` → total items matching filters (for pagination)
- GET /issues/{id}
- POST /issues
- PUT /issues/{id}
- DELETE /issues/{id}

## Curl Examples

- Create:
```bash
curl -X POST http://127.0.0.1:8000/issues \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Example issue",
    "description": "Details...",
    "status": "open",
    "priority": "medium",
    "assignee": "alex"
  }'
```

- List with search/filter/sort/pagination:
```bash
curl "http://127.0.0.1:8000/issues?search=Example&status=open&priority=medium&sort_by=updatedAt&sort_dir=desc&page=1&pageSize=10" -i
```

- Update:
```bash
curl -X PUT http://127.0.0.1:8000/issues/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress",
    "priority": "high"
  }'
```

- Delete:
```bash
curl -X DELETE http://127.0.0.1:8000/issues/1 -i
```

## Notes
- SQLite file `backend/issues.db` is created on first run.
- CORS allows localhost:4200 for Angular dev.
- E2E tests (front-end) with Playwright:
  ```bash
  cd frontend
  npm run e2e
  ```