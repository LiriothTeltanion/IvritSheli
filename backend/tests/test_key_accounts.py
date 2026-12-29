"""Accounts that need no outside provider: a name in, a personal key out."""

from __future__ import annotations

import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from test_cloud_auth import cloud_settings

from ivrit_sheli.api import create_app
from ivrit_sheli.auth import access_key_digest, new_access_key
from ivrit_sheli.cloud_store import MemoryCloudStore

JSON = {"Content-Type": "application/json"}


def app_client(tmp_path: Path, store: MemoryCloudStore, **extra: str) -> TestClient:
    return TestClient(create_app(cloud_settings(tmp_path, extra), cloud_store=store))


def csrf(client: TestClient) -> dict[str, str]:
    return {
        "X-CSRF-Token": str(client.cookies.get("ivrit_csrf")),
        "Origin": "http://127.0.0.1:8000",
    }


def test_generated_keys_are_long_readable_and_forgiving_to_type() -> None:
    keys = {new_access_key() for _ in range(200)}
    assert len(keys) == 200
    assert all(re.fullmatch(r"(?:[0-9A-HJKMNP-TV-Z]{4}-){5}[0-9A-HJKMNP-TV-Z]{4}", key) for key in keys)
    key = "0A1B-2C3D-4E5F-6G7H-8J9K-MNPQ"
    digest = access_key_digest(key)
    assert digest and len(digest) == 64
    assert access_key_digest(" oa1b 2c3d4e5f-6g7h 8j9k mnpq\n") == digest
    assert access_key_digest("OAIB-2C3D-4E5F-6G7H-8J9K-MNPQ") == digest
    for wrong in ("", "short", key + "0", "0A1B-2C3D-4E5F-6G7H-8J9K-MNP!", "א" * 24):
        assert access_key_digest(wrong) is None


def test_a_learner_joins_without_a_provider_and_returns_on_another_device(tmp_path: Path) -> None:
    store = MemoryCloudStore()
    with app_client(tmp_path, store) as first:
        created = first.post("/api/v1/auth/key/register", json={"display_name": "  Dana   Levi "})
        assert created.status_code == 201
        body = created.json()
        assert body["authenticated"] is True
        assert body["read_only"] is False
        assert body["user"]["display_name"] == "Dana Levi"
        assert body["user"]["provider"] == "key"
        access_key = body["access_key"]
        assert "access_key" not in first.get("/api/v1/auth/me").json()
        assert access_key not in repr(store._users) + repr(store._provider_ids)

        saved = first.post(
            "/api/v1/items",
            json={"hebrew_text": "שלום", "translation_en": "hello"},
            headers=csrf(first),
        )
        assert saved.status_code == 201

        second = TestClient(first.app)
        back = second.post("/api/v1/auth/key/login", json={"access_key": access_key.lower()})
        assert back.status_code == 200
        assert back.json()["user"]["id"] == body["user"]["id"]
        words = [item["hebrew_text"] for item in second.get("/api/v1/items").json()["items"]]
        assert "שלום" in words


def test_two_learners_with_the_same_name_stay_separate(tmp_path: Path) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        ids = {
            client.post("/api/v1/auth/key/register", json={"display_name": "Noa"}).json()["user"]["id"]
            for _ in range(2)
        }
        assert len(ids) == 2


@pytest.mark.parametrize("name", ["", "   ", "x" * 61, "\u0000\u200f", "\u200d"])
def test_unreadable_names_are_refused(tmp_path: Path, name: str) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        assert client.post("/api/v1/auth/key/register", json={"display_name": name}).status_code == 422


@pytest.mark.parametrize(
    ("typed", "kept"),
    [
        ("\U0001f469\u200d\U0001f680 Zoë", "\U0001f469\u200d\U0001f680 Zoë"),
        ("\u200fדנה\u200e", "דנה"),
        ("a\u0000b\u202e", "ab"),
        ("  Ana \t María ", "Ana María"),
    ],
)
def test_a_name_keeps_what_people_see(tmp_path: Path, typed: str, kept: str) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        made = client.post("/api/v1/auth/key/register", json={"display_name": typed})
        assert made.json()["user"]["display_name"] == kept
        renamed = client.put("/api/v1/profile", json={"display_name": typed + "2"}, headers=csrf(client))
        assert renamed.json()["display_name"].startswith(kept)


def test_an_unknown_key_opens_nothing(tmp_path: Path) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        for wrong in ("nope", new_access_key()):
            denied = client.post("/api/v1/auth/key/login", json={"access_key": wrong})
            assert denied.status_code == 401
            assert denied.json()["error"]["code"] == "access_key_unknown"
        assert client.get("/api/v1/auth/me").json()["authenticated"] is False


def test_a_new_key_retires_the_old_one_and_other_devices(tmp_path: Path) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        old = client.post("/api/v1/auth/key/register", json={"display_name": "Dana"}).json()["access_key"]
        elsewhere = TestClient(client.app)
        assert elsewhere.post("/api/v1/auth/key/login", json={"access_key": old}).status_code == 200

        assert client.post("/api/v1/account/access-key", headers=JSON).status_code == 403
        fresh = client.post("/api/v1/account/access-key", headers=csrf(client)).json()["access_key"]
        assert fresh != old
        assert client.get("/api/v1/auth/me").json()["authenticated"] is True
        assert elsewhere.get("/api/v1/auth/me").json()["authenticated"] is False
        assert elsewhere.post("/api/v1/auth/key/login", json={"access_key": old}).status_code == 401
        assert elsewhere.post("/api/v1/auth/key/login", json={"access_key": fresh}).status_code == 200


def test_deleting_the_account_ends_its_key(tmp_path: Path) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        key = client.post("/api/v1/auth/key/register", json={"display_name": "Dana"}).json()["access_key"]
        removed = client.request("DELETE", "/api/v1/account", json={"confirm": True}, headers=csrf(client))
        assert removed.status_code == 200
        assert client.post("/api/v1/auth/key/login", json={"access_key": key}).status_code == 401


def test_cross_site_and_disabled_registration_are_refused(tmp_path: Path) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        for headers in ({"Origin": "https://evil.example"}, {"Sec-Fetch-Site": "cross-site"}):
            for path, body in (("register", {"display_name": "Dana"}), ("login", {"access_key": "x"})):
                assert client.post(f"/api/v1/auth/key/{path}", json=body, headers=headers).status_code == 403
    with app_client(tmp_path, MemoryCloudStore(), KEY_ACCOUNTS_ENABLED="false") as client:
        assert client.get("/api/v1/auth/me").json()["key_accounts"] is False
        assert client.post("/api/v1/auth/key/register", json={"display_name": "Dana"}).status_code == 503


def test_the_demo_cannot_mint_a_key(tmp_path: Path) -> None:
    with app_client(tmp_path, MemoryCloudStore()) as client:
        client.post("/api/v1/auth/demo", headers=JSON)
        assert client.post("/api/v1/account/access-key", headers=csrf(client)).status_code == 403
