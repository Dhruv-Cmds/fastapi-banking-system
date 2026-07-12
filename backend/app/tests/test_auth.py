from unittest.mock import AsyncMock

import pytest

from app.api.routes import auth as auth_routes
from app.core import UserRole, UserStatus


@pytest.mark.asyncio
async def test_signup(client, monkeypatch):
    monkeypatch.setattr(
        auth_routes.auth_service,
        "signup",
        AsyncMock(
            return_value={
                "id": 1,
                "username": "testuser",
                "name": "Test User",
                "role": UserRole.USER,
                "status": UserStatus.ACTIVE,
            }
        ),
    )

    response = await client.post(
        "/api/signup",
        json={
            "username": "testuser",
            "name": "Test User",
            "password": "password123",
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "id": 1,
        "username": "testuser",
        "name": "Test User",
        "role": "USER",
        "status": "ACTIVE",
    }


@pytest.mark.asyncio
async def test_login(client, monkeypatch):
    monkeypatch.setattr(
        auth_routes.auth_service,
        "login",
        AsyncMock(
            return_value={
                "access_token": "token-123",
                "token_type": "bearer",
            }
        ),
    )

    response = await client.post(
        "/api/login",
        json={
            "username": "testuser",
            "password": "password123",
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "access_token": "token-123",
        "token_type": "bearer",
    }
