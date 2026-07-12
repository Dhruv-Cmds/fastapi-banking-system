from unittest.mock import AsyncMock

import pytest

from app.api.routes import account as account_routes
from app.api.routes import auth as auth_routes
from app.core import (
    AccountNotFoundError,
    DepositLimitExceededError,
    InsufficientFundsError,
    InvalidCredentialsError,
    NonZeroBalanceError,
    PermissionDeniedError,
    TransferLimitExceededError,
    UsernameAlreadyExistsError,
    WithdrawLimitExceededError,
)


async def assert_error_response(response, status_code, error_code):
    assert response.status_code == status_code
    data = response.json()
    assert data["error"] == error_code
    assert isinstance(data["message"], str)
    assert data["message"]


@pytest.mark.asyncio
async def test_invalid_credentials_format(client, monkeypatch):
    monkeypatch.setattr(
        auth_routes.auth_service,
        "login",
        AsyncMock(side_effect=InvalidCredentialsError()),
    )

    response = await client.post(
        "/api/login",
        json={"username": "testuser", "password": "wrongpassword"},
    )

    await assert_error_response(response, 401, "INVALID_CREDENTIALS")


@pytest.mark.asyncio
async def test_invalid_token_format(client):
    response = await client.get(
        "/api/accounts",
        headers={"Authorization": "Bearer invalid_token"},
    )

    await assert_error_response(response, 401, "INVALID_TOKEN")


@pytest.mark.asyncio
async def test_duplicate_username_format(client, monkeypatch):
    monkeypatch.setattr(
        auth_routes.auth_service,
        "signup",
        AsyncMock(side_effect=UsernameAlreadyExistsError()),
    )

    response = await client.post(
        "/api/signup",
        json={
            "username": "duplicate",
            "name": "Another User",
            "password": "password123",
        },
    )

    await assert_error_response(response, 400, "USERNAME_ALREADY_EXISTS")


@pytest.mark.asyncio
async def test_account_not_found_format(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "get_transactions",
        AsyncMock(side_effect=AccountNotFoundError()),
    )

    response = await client.get("/api/transactions/9999")

    await assert_error_response(response, 404, "ACCOUNT_NOT_FOUND")


@pytest.mark.asyncio
async def test_insufficient_funds_format(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "withdraw",
        AsyncMock(side_effect=InsufficientFundsError()),
    )

    response = await client.post(
        "/api/accounts/1/withdraw",
        json={"amount": 100},
    )

    await assert_error_response(response, 400, "INSUFFICIENT_FUNDS")


@pytest.mark.asyncio
async def test_deposit_limit_exceeded_format(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "deposit",
        AsyncMock(side_effect=DepositLimitExceededError()),
    )

    response = await client.post(
        "/api/accounts/1/deposit",
        json={"amount": 100000},
    )

    await assert_error_response(response, 400, "DEPOSIT_LIMIT_EXCEEDED")


@pytest.mark.asyncio
async def test_withdraw_limit_exceeded_format(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "withdraw",
        AsyncMock(side_effect=WithdrawLimitExceededError()),
    )

    response = await client.post(
        "/api/accounts/1/withdraw",
        json={"amount": 30000},
    )

    await assert_error_response(response, 400, "WITHDRAW_LIMIT_EXCEEDED")


@pytest.mark.asyncio
async def test_transfer_limit_exceeded_format(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "transfer",
        AsyncMock(side_effect=TransferLimitExceededError()),
    )

    response = await client.post(
        "/api/transfer",
        json={
            "from_account_id": 1,
            "to_account_no": 200006,
            "amount": 150000,
        },
    )

    await assert_error_response(response, 400, "TRANSFER_LIMIT_EXCEEDED")


@pytest.mark.asyncio
async def test_account_closure_non_zero_balance_format(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "delete_account",
        AsyncMock(side_effect=NonZeroBalanceError()),
    )

    response = await client.delete("/api/accounts/1")

    await assert_error_response(response, 400, "NON_ZERO_BALANCE")


@pytest.mark.asyncio
async def test_unauthorized_account_access_format(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "deposit",
        AsyncMock(side_effect=PermissionDeniedError()),
    )

    response = await client.post(
        "/api/accounts/1/deposit",
        json={"amount": 100},
    )

    await assert_error_response(response, 403, "PERMISSION_DENIED")


@pytest.mark.asyncio
async def test_401_for_auth_errors(client, monkeypatch):
    monkeypatch.setattr(
        auth_routes.auth_service,
        "login",
        AsyncMock(side_effect=InvalidCredentialsError()),
    )

    response = await client.post(
        "/api/login",
        json={"username": "testuser", "password": "wrongpassword"},
    )

    assert response.status_code == 401


@pytest.mark.asyncio
async def test_404_for_not_found_errors(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "get_transactions",
        AsyncMock(side_effect=AccountNotFoundError()),
    )

    response = await client.get("/api/transactions/99999")

    assert response.status_code == 404


@pytest.mark.asyncio
async def test_400_for_validation_errors(client, monkeypatch, override_current_user):
    monkeypatch.setattr(
        account_routes.account_service,
        "deposit",
        AsyncMock(side_effect=DepositLimitExceededError()),
    )

    response = await client.post(
        "/api/accounts/1/deposit",
        json={"amount": 999999},
    )

    assert response.status_code == 400


@pytest.mark.asyncio
async def test_error_response_structure_complete(client, monkeypatch):
    monkeypatch.setattr(
        auth_routes.auth_service,
        "login",
        AsyncMock(side_effect=InvalidCredentialsError()),
    )

    response = await client.post(
        "/api/login",
        json={"username": "testuser", "password": "wrongpassword"},
    )

    data = response.json()
    assert isinstance(data["error"], str)
    assert isinstance(data["message"], str)
    assert data["error"]
    assert data["message"]
