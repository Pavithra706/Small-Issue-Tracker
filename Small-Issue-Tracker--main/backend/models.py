from datetime import datetime
from typing import Optional
from enum import Enum
from sqlmodel import SQLModel, Field


class Status(str, Enum):
    open = "open"
    in_progress = "in_progress"
    resolved = "resolved"
    closed = "closed"


class Priority(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class IssueBase(SQLModel):
    title: str = Field(index=True, min_length=1)
    description: Optional[str] = None
    status: Status = Field(default=Status.open, index=True)
    priority: Priority = Field(default=Priority.medium, index=True)
    assignee: Optional[str] = Field(default=None, index=True)


class Issue(IssueBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    createdAt: datetime = Field(default_factory=datetime.utcnow, index=True)
    updatedAt: datetime = Field(default_factory=datetime.utcnow, index=True)


class IssueCreate(IssueBase):
    pass


class IssueRead(IssueBase):
    id: int
    createdAt: datetime
    updatedAt: datetime


class IssueUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[Status] = None
    priority: Optional[Priority] = None
    assignee: Optional[str] = None