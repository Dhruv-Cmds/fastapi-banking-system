import os
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient


TESTS_DIR = Path(__file__).resolve().parent
BACKEND_DIR = TESTS_DIR.parent.parent

sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("ENV", "test")
os.environ.setdefault("SECRET_KEY", "test-secret-key")

from app.api import get_current_user, get_db
from app.core import UserRole
from app.main import app


class DummyDBSession:
    async def execute(self, *args, **kwargs):
        raise AssertionError("database access must be mocked in tests")

    async def commit(self):
        return None

    async def rollback(self):
        return None

    async def refresh(self, _obj):
        return None

    async def flush(self):
        return None

    def add(self, _obj):
        return None


@pytest.fixture
def current_user():
    return SimpleNamespace(id=1, role=UserRole.USER, username="tester")


@pytest_asyncio.fixture
async def client():
    dummy_db = DummyDBSession()

    async def override_db():
        yield dummy_db

    app.state.limiter.enabled = False
    app.dependency_overrides[get_db] = override_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

    app.dependency_overrides.clear()


@pytest.fixture
def override_current_user(current_user):
    async def _override():
        return current_user

    app.dependency_overrides[get_current_user] = _override
    return current_user
