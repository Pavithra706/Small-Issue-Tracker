from sqlmodel import SQLModel, create_engine, Session
from pathlib import Path

# SQLite database file in local folder
DB_PATH = Path(__file__).with_name("issues.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, echo=False)


def init_db() -> None:
    """Create all tables."""
    SQLModel.metadata.create_all(engine)


def get_session() -> Session:
    """Context-managed session provider."""
    return Session(engine)