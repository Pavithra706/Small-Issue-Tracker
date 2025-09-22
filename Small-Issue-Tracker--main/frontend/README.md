# Issue Tracker Frontend (Angular + Material)

Angular standalone app with Material UI. Connects to FastAPI backend at http://127.0.0.1:8000.

## Prerequisites
- Node.js LTS (18/20)
- npm

## Setup
```powershell
cd frontend
npm install
npm start
```
Opens http://localhost:4200

## Features
- Issues List: search (debounced), filter (status, priority, assignee), sort (priority/updatedAt), pagination controls
- Issue Detail: shows entire record
- Create/Edit: form with validation (title required)

## Config
- API base URL: src/environments/environment.ts