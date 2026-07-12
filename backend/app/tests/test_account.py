import asyncio
from unittest.mock import AsyncMock

import pytest

from app.api.routes import account as account_routes
from app.core import AccountStatus


@pytest.mark.asyncio
async def test_concurrent_requests(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "get_accounts",
        AsyncMock(
            return_value=[
                {
                    "id": 1,
                    "acc_no": 111111,
                    "balance": "0.00",
                    "status": AccountStatus.ACTIVE,
                    "user_id": override_current_user.id,
                }
            ]
        ),
    )

    responses = await asyncio.gather(*[client.get("/api/accounts") for _ in range(20)])

    assert all(response.status_code == 200 for response in responses)
    assert all(response.json()[0]["acc_no"] == 111111 for response in responses)


@pytest.mark.asyncio
async def test_deposit(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "deposit",
        AsyncMock(
            return_value={
                "id": 1,
                "acc_no": 111111,
                "balance": "100.00",
                "status": AccountStatus.ACTIVE,
                "user_id": override_current_user.id,
            }
        ),
    )

    response = await client.post(
        "/api/accounts/1/deposit",
        json={"amount": 100},
    )

    assert response.status_code == 200
    assert response.json()["balance"] == "100.00"


@pytest.mark.asyncio
async def test_transfer(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "transfer",
        AsyncMock(
            return_value={
                "from_account_id": 1,
                "to_account_no": 123456,
                "amount": "10.00",
                "message": "Transfer successful",
            }
        ),
    )

    response = await client.post(
        "/api/transfer",
        json={
            "from_account_id": 1,
            "to_account_no": 123456,
            "amount": 10,
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "from_account_id": 1,
        "to_account_no": 123456,
        "amount": "10.00",
        "message": "Transfer successful",
    }


@pytest.mark.asyncio
async def test_requires_valid_token(client, monkeypatch):
    monkeypatch.setattr(
        account_routes.account_service,
        "get_accounts",
        AsyncMock(return_value=[]),
    )

    invalid_headers = {"Authorization": "Bearer invalid_token"}
    response = await client.get("/api/accounts", headers=invalid_headers)

    assert response.status_code == 401
    assert response.json()["error"] == "INVALID_TOKEN"
