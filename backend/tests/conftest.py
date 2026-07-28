import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import get_settings
from app.db.base import Base
from app import models  # noqa: F401 - registers all models on Base.metadata

settings = get_settings()


@pytest.fixture()
def db_session():
    """Real Postgres session for repository/service tests.

    Requires `docker compose up -d postgres` (see repo root docker-compose.yml).
    Each test runs inside a transaction that is rolled back afterwards so tests
    stay isolated without needing to recreate the schema per test.
    """
    engine = create_engine(settings.database_url, future=True)
    Base.metadata.create_all(engine)
    connection = engine.connect()
    transaction = connection.begin()
    SessionLocal = sessionmaker(bind=connection, autoflush=False, autocommit=False, future=True)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()
        engine.dispose()
