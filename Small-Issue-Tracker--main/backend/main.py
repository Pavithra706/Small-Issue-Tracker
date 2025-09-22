from typing import List, Optional, Tuple
from fastapi import FastAPI, HTTPException, Query, Depends, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import select
from sqlmodel import Session

from .database import init_db, get_session
from .models import Issue, IssueCreate, IssueRead, IssueUpdate

app = FastAPI(title="Small Issue Tracker")

# Allow local dev frontends (Angular default port)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/health")
def health():
    return {"status": "ok"}


def parse_pagination(page: int, page_size: int) -> Tuple[int, int]:
    page = max(1, page)
    page_size = min(max(1, page_size), 100)
    offset = (page - 1) * page_size
    return offset, page_size


@app.get("/issues", response_model=List[IssueRead])
def list_issues(
    search: Optional[str] = Query(default=None, description="Search by title"),
    status: Optional[str] = Query(default=None),
    priority: Optional[str] = Query(default=None),
    assignee: Optional[str] = None,
    sort_by: Optional[str] = Query(default="updatedAt"),
    sort_dir: Optional[str] = Query(default="desc"),
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=10, ge=1, le=100),
    session: Session = Depends(get_session),
    response: Response = None,
):
    stmt = select(Issue)

    if search:
        like = f"%{search}%"
        stmt = stmt.where(Issue.title.ilike(like))

    if status:
        stmt = stmt.where(Issue.status == status)
    if priority:
        stmt = stmt.where(Issue.priority == priority)
    if assignee:
        stmt = stmt.where(Issue.assignee == assignee)

    # Compute total BEFORE pagination
    total = len(session.exec(stmt).all())

    # Sorting
    if sort_by == "priority":
        # Priority order: critical > high > medium > low
        priority_order = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        results = session.exec(stmt).all()
        results.sort(key=lambda i: priority_order.get(str(i.priority), 0), reverse=(sort_dir == "desc"))
        offset, size = parse_pagination(page, pageSize)
        paged = results[offset : offset + size]
        if response is not None:
            response.headers["X-Total-Count"] = str(total)
        return paged
    else:
        order_col = Issue.updatedAt
        if sort_dir == "asc":
            stmt = stmt.order_by(order_col.asc())
        else:
            stmt = stmt.order_by(order_col.desc())

    offset, size = parse_pagination(page, pageSize)
    stmt = stmt.offset(offset).limit(size)
    items = session.exec(stmt).all()
    if response is not None:
        response.headers["X-Total-Count"] = str(total)
    return items


@app.get("/issues/{issue_id}", response_model=IssueRead)
def get_issue(issue_id: int, session: Session = Depends(get_session)):
    issue = session.get(Issue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    return issue


@app.post("/issues", response_model=IssueRead, status_code=201)
def create_issue(payload: IssueCreate, session: Session = Depends(get_session)):
    issue = Issue(**payload.model_dump())
    session.add(issue)
    session.commit()
    session.refresh(issue)
    return issue


@app.put("/issues/{issue_id}", response_model=IssueRead)
def update_issue(issue_id: int, payload: IssueUpdate, session: Session = Depends(get_session)):
    issue = session.get(Issue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(issue, k, v)

    from datetime import datetime
    issue.updatedAt = datetime.utcnow()
    session.add(issue)
    session.commit()
    session.refresh(issue)
    return issue


@app.delete("/issues/{issue_id}", status_code=204)
def delete_issue(issue_id: int, session: Session = Depends(get_session)):
    issue = session.get(Issue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    session.delete(issue)
    session.commit()
    return Response(status_code=204)