"""Unit tests for the local ACE-Step module in Cannelia Studio."""
from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from lib import ace_step
from lib.ace_step_api import create_router


class _FakeLLM:
    def chat(self, messages, temperature=0.4):  # noqa: ANN001
        return json.dumps({
            "prompt": "warm acoustic orchestra, soft flute, piano, instrumental",
            "lyrics": "[instrumental]",
            "bpm": 92,
            "key": "F major",
        })


def test_request_normalization_and_tags() -> None:
    req = ace_step.AceStepRequest(
        prompt="cinematic warm orchestra",
        duration_sec=86,
        bpm=92,
        key="F major",
        output_format="WAV",
    ).normalized()
    assert req.lyrics == "[instrumental]"
    assert req.output_format == "wav"
    assert req.full_tags() == "cinematic warm orchestra, 92 bpm, F major"


def test_request_validation_errors() -> None:
    with pytest.raises(ValueError):
        ace_step.AceStepRequest(prompt="   ").normalized()
    with pytest.raises(ValueError):
        ace_step.AceStepRequest(prompt="piano", duration_sec=2).normalized()
    with pytest.raises(ValueError):
        ace_step.AceStepRequest(prompt="piano", output_format="ogg").normalized()
    with pytest.raises(ValueError):
        ace_step.AceStepRequest(prompt="piano", bpm=10).normalized()


def test_job_lifecycle_and_router(tmp_path: Path) -> None:
    app = FastAPI()
    app.include_router(create_router(tmp_path))
    client = TestClient(app)

    r_status = client.get("/api/ace-step/status")
    assert r_status.status_code == 200
    assert "available" in r_status.json()
    assert r_status.json()["llm_available"] is False

    r_gen = client.post(
        "/api/ace-step/generate",
        json={
            "prompt": "gentle piano and strings",
            "duration_sec": 60,
            "bpm": 80,
            "key": "C major",
            "title": "Epílogo",
            "chapter_id": "17",
            "start": False,
        },
    )
    assert r_gen.status_code == 200
    job = r_gen.json()
    job_id = job["id"]
    assert job["status"] == "queued"

    r_list = client.get("/api/ace-step/jobs")
    assert r_list.status_code == 200
    assert len(r_list.json()["jobs"]) == 1

    r_get = client.get(f"/api/ace-step/jobs/{job_id}")
    assert r_get.status_code == 200
    assert r_get.json()["request"]["chapter_id"] == "17"

    r_audio = client.get(f"/api/ace-step/jobs/{job_id}/audio")
    assert r_audio.status_code == 409

    r_del = client.delete(f"/api/ace-step/jobs/{job_id}")
    assert r_del.status_code == 200
    assert r_del.json()["deleted"] is True


def test_suggest_prompt_llm_and_fallback(tmp_path: Path) -> None:
    app_llm = FastAPI()
    app_llm.include_router(create_router(tmp_path, llm=_FakeLLM()))
    c_llm = TestClient(app_llm)
    r1 = c_llm.post("/api/ace-step/suggest-prompt", json={"description": "manhã ensolarada em família", "duration_sec": 75})
    assert r1.status_code == 200
    assert r1.json()["source"] == "llm"
    assert r1.json()["bpm"] == 92

    app_fb = FastAPI()
    app_fb.include_router(create_router(tmp_path, llm=None))
    c_fb = TestClient(app_fb)
    r2 = c_fb.post("/api/ace-step/suggest-prompt", json={"description": "cena de perseguição e ação", "duration_sec": 55})
    assert r2.status_code == 200
    assert r2.json()["source"] == "heuristic"
    assert r2.json()["bpm"] == 132


def test_mix_jobs_into_video_with_ffmpeg(tmp_path: Path) -> None:
    if not shutil.which("ffmpeg"):
        pytest.skip("ffmpeg não disponível.")

    video_in = tmp_path / "sample.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "lavfi", "-i", "color=c=black:s=320x240:r=24:d=2",
            "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
            "-shortest", "-c:v", "libx264", "-c:a", "aac",
            str(video_in),
        ],
        check=True,
    )

    app = FastAPI()
    app.include_router(create_router(tmp_path))
    client = TestClient(app)

    r_gen = client.post(
        "/api/ace-step/generate",
        json={"prompt": "test track", "duration_sec": 10, "start": False},
    )
    job_id = r_gen.json()["id"]
    job_dir = tmp_path / "ace_step" / job_id
    out_wav = job_dir / "output.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=220:duration=2", str(out_wav)],
        check=True,
    )
    status_path = job_dir / "status.json"
    rec = json.loads(status_path.read_text(encoding="utf-8"))
    rec["status"] = "done"
    rec["output_file"] = "output.wav"
    status_path.write_text(json.dumps(rec), encoding="utf-8")

    r_mix = client.post(
        "/api/ace-step/mix",
        json={"video_path": str(video_in), "job_ids": [job_id], "ducking": True, "volume_trilha": 0.25},
    )
    assert r_mix.status_code == 200
    body = r_mix.json()
    assert Path(body["output_path"]).is_file()

    r_dl = client.get(body["download_url"])
    assert r_dl.status_code == 200
    assert len(r_dl.content) > 1000
