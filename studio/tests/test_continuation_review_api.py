"""Read-only semantic continuation review contract tests."""
import json
import sys
import unittest
from pathlib import Path

import httpx
from fastapi import FastAPI

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from lib.continuation_review_api import create_router


class FakeLLM:
    def __init__(self):
        self.messages = None

    async def resolve_model(self, _):
        return "local-test-model"

    async def chat(self, _model, messages, **_kwargs):
        self.messages = messages
        return json.dumps({
            "status": "review",
            "summary": "Section 2 changes the stated location.",
            "findings": [{
                "section": 2,
                "issue": "The location changes without explanation.",
                "evidence": "teal studio / mountain road",
            }],
        })


class ContinuationReviewApiTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.source = {
            "id": "source-1", "mode": "continuum",
            "prompt": "Original prompt", "continuum_prompts": ["A portrait in a teal studio"],
        }
        self.jobs = [self.source]
        self.llm = FakeLLM()
        app = FastAPI()
        app.include_router(create_router(self.llm, lambda: self.jobs))
        self.client = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")

    async def asyncTearDown(self):
        await self.client.aclose()

    async def test_review_is_advisory_and_scoped_to_supplied_text(self):
        response = await self.client.post("/api/continuation/review", json={
            "source_job_id": "source-1",
            "intent": "Keep the portrait in the studio.",
            "context": "Same fictional person.",
            "language": "tr",
            "prompts": ["Same portrait", "Cut to a mountain road"],
        })
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "review")
        self.assertFalse(data["render_queued"])
        self.assertEqual(data["scope"], "prompt_text_only")
        self.assertEqual(data["findings"][0]["section"], 2)
        submitted = json.loads(self.llm.messages[1]["content"])
        self.assertEqual(submitted["source_prompt_text"], ["A portrait in a teal studio"])
        self.assertEqual(submitted["explicit_user_intent"], "Keep the portrait in the studio.")
        self.assertEqual(submitted["response_language"], "tr")
        self.assertEqual(self.source["continuum_prompts"], ["A portrait in a teal studio"])

    async def test_missing_source_and_blank_prompt_are_rejected(self):
        missing = await self.client.post("/api/continuation/review", json={
            "source_job_id": "missing", "prompts": ["Continue"],
        })
        blank = await self.client.post("/api/continuation/review", json={
            "prompts": ["   "],
        })
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(blank.status_code, 422)

    async def test_active_render_queue_prevents_loading_the_llm(self):
        self.jobs.append({"id": "render-1", "status": "running"})
        response = await self.client.post("/api/continuation/review", json={
            "prompts": ["Continue the portrait"],
        })
        self.assertEqual(response.status_code, 409)
        self.assertIsNone(self.llm.messages)


if __name__ == "__main__":
    unittest.main()
