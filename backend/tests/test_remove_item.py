"""
Module: saved word removal tests
Purpose: A learner can take a saved word away, undo it and add it again without losing progress.
Author: Kevin "Lirioth" Cusnir
Date: 2026-12-29 | TZ: Asia/Jerusalem
"""

from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from fastapi.testclient import TestClient
from test_key_accounts import app_client, csrf

from ivrit_sheli.cloud_store import MemoryCloudStore


@contextmanager
def joined(tmp_path: Path, store: MemoryCloudStore, name: str) -> Iterator[TestClient]:
    with app_client(tmp_path, store) as client:
        answer = client.post("/api/v1/auth/key/register", json={"display_name": name})
        assert answer.status_code == 201
        yield client


def words(client: TestClient) -> list[int]:
    return [item["id"] for item in client.get("/api/v1/registry").json()["items"]]


def earned(client: TestClient) -> int:
    return int(client.get("/api/v1/progress/words").json()["categories"][0]["words"][0]["xp"])


def test_a_word_can_be_removed_and_put_back(tmp_path: Path) -> None:
    with joined(tmp_path, MemoryCloudStore(), "Dana") as client:
        item = client.post(
            "/api/v1/items",
            json={"hebrew_text": "חברה טובה", "translation_en": "good frend"},
            headers=csrf(client),
        ).json()
        assert client.delete(f"/api/v1/items/{item['id']}", headers=csrf(client)).status_code == 200
        assert words(client) == []
        assert client.get("/api/v1/reviews/next").json()["items"] == []
        assert client.get("/api/v1/dashboard").json()["today"]["due_reviews"] == 0
        restored = client.post(f"/api/v1/items/{item['id']}/restore", headers=csrf(client))
        assert restored.status_code == 200
        assert words(client) == [item["id"]]


def test_adding_a_removed_dictionary_word_keeps_its_history(tmp_path: Path) -> None:
    with joined(tmp_path, MemoryCloudStore(), "Dana") as client:
        learned = client.post("/api/v1/dictionary/1/learn", json={}, headers=csrf(client)).json()
        answer = {"is_correct": True, "confidence": 4}
        client.post(f"/api/v1/reviews/{learned['id']}", json=answer, headers=csrf(client))
        before = earned(client)
        client.delete(f"/api/v1/items/{learned['id']}", headers=csrf(client))
        again = client.post("/api/v1/dictionary/1/learn", json={}, headers=csrf(client)).json()
        assert again["id"] == learned["id"]
        assert words(client) == [learned["id"]]
        assert earned(client) == before


def test_nobody_removes_the_words_of_another_learner(tmp_path: Path) -> None:
    store = MemoryCloudStore()
    with joined(tmp_path, store, "Dana") as dana, joined(tmp_path, store, "Noam") as noam:
        learned = dana.post("/api/v1/dictionary/1/learn", json={}, headers=csrf(dana)).json()
        assert noam.delete(f"/api/v1/items/{learned['id']}", headers=csrf(noam)).status_code == 404
        assert dana.delete(f"/api/v1/items/{learned['id']}").status_code == 403
        assert words(dana) == [learned["id"]]
