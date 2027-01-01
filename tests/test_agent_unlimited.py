"""Проверка, что агент AIW не обрывается на 12 раундах (как раньше)."""

import importlib.util
import json
import os
import pathlib
import shutil
import sys
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


ROOT = pathlib.Path(__file__).resolve().parent / ".aiw-agent-limit-test"
DATA = ROOT / "data"
WORKSPACE = ROOT / "workspace"
TOOL_ROUNDS = 14
state = {"requests": 0}


class FakeUpstream(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        self.rfile.read(length)
        index = state["requests"]
        state["requests"] += 1
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()

        if index < TOOL_ROUNDS:
            args = json.dumps({"path": ".", "depth": 1})
            events = [
                {
                    "model": "fake-model",
                    "choices": [{
                        "index": 0,
                        "delta": {
                            "role": "assistant",
                            "tool_calls": [{
                                "index": 0,
                                "id": "call_%d" % (index + 1),
                                "type": "function",
                                "function": {"name": "list_files", "arguments": args},
                            }],
                        },
                        "finish_reason": None,
                    }],
                },
                {
                    "model": "fake-model",
                    "choices": [{"index": 0, "delta": {}, "finish_reason": "tool_calls"}],
                },
            ]
        else:
            events = [
                {
                    "model": "fake-model",
                    "choices": [{
                        "index": 0,
                        "delta": {"role": "assistant", "content": "ГОТОВО"},
                        "finish_reason": None,
                    }],
                },
                {
                    "model": "fake-model",
                    "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}],
                },
            ]
        events.append({
            "model": "fake-model",
            "choices": [],
            "usage": {"prompt_tokens": 10, "completion_tokens": 5, "total_tokens": 15},
        })
        for event in events:
            self.wfile.write(("data: " + json.dumps(event, ensure_ascii=False) + "\n\n").encode("utf-8"))
        self.wfile.write(b"data: [DONE]\n\n")
        self.wfile.flush()


def main():
    if ROOT.exists():
        shutil.rmtree(ROOT)
    DATA.mkdir(parents=True)
    WORKSPACE.mkdir(parents=True)
    os.environ["AIW_DATA_DIR"] = str(DATA)
    os.environ["AIW_CLOUD_AUTO"] = "0"
    os.environ["AIW_MERGE_AUTO"] = "0"
    os.environ["PYTHONDONTWRITEBYTECODE"] = "1"

    upstream = ThreadingHTTPServer(("127.0.0.1", 0), FakeUpstream)
    upstream_port = upstream.server_address[1]
    upstream_thread = threading.Thread(target=upstream.serve_forever, daemon=True)
    upstream_thread.start()

    shared = pathlib.Path(__file__).resolve().parent.parent / "server.py"
    spec = importlib.util.spec_from_file_location("aiw_agent_limit_test", shared)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)

    config = dict(module.DEFAULT_CONFIG)
    config.update({
        "provider": "openai",
        "baseUrl": "http://127.0.0.1:%d/v1" % upstream_port,
        "model": "fake-model",
        "apiKey": "test-key",
        "agentWorkspace": str(WORKSPACE),
        "agentApproval": "auto",
        "agentPreset": "standard",
    })
    (DATA / "config.json").write_text(json.dumps(config, ensure_ascii=False, indent=2), encoding="utf-8")

    aiw = module.AppServer(("127.0.0.1", 0), module.Handler)
    aiw_port = aiw.server_address[1]
    aiw_thread = threading.Thread(target=aiw.serve_forever, daemon=True)
    aiw_thread.start()

    try:
        request = urllib.request.Request(
            "http://127.0.0.1:%d/api/chat" % aiw_port,
            data=json.dumps({
                "conversationId": "general",
                "content": "Проверка отсутствия лимита раундов",
                "agent": True,
            }, ensure_ascii=False).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        events = []
        with urllib.request.urlopen(request, timeout=120) as response:
            for raw_line in response:
                line = raw_line.decode("utf-8", "replace").strip()
                if line:
                    events.append(json.loads(line))

        done = [event for event in events if event.get("type") == "done"]
        deltas = "".join(event.get("text") or "" for event in events if event.get("type") == "delta")
        errors = [event for event in events if event.get("type") == "error"]
        results = [event for event in events if event.get("type") == "tool_result"]
        print("model requests:", state["requests"])
        print("tool results:", len(results))
        print("done:", json.dumps(done[-1] if done else None, ensure_ascii=False))
        print("error events:", [event.get("message") for event in errors])
        print("final text:", deltas)

        assert state["requests"] == TOOL_ROUNDS + 1, "ожидалось %d запросов к модели" % (TOOL_ROUNDS + 1)
        assert len(results) == TOOL_ROUNDS, "ожидалось %d результатов инструментов" % TOOL_ROUNDS
        assert all(item.get("status") == "done" for item in results), "все вызовы list_files должны быть выполнены"
        assert not errors, "не должно быть ошибок агента"
        assert done and done[-1].get("finishReason") == "stop", "ход должен завершиться штатно"
        assert deltas == "ГОТОВО", "должен прийти финальный ответ модели"

        with urllib.request.urlopen(
            "http://127.0.0.1:%d/api/conversations/general" % aiw_port, timeout=10
        ) as response:
            conversation = json.loads(response.read().decode("utf-8"))
        assistant = [item for item in conversation.get("messages", []) if item.get("role") == "assistant"][-1]
        assert assistant.get("content") == "ГОТОВО", "финальный ответ должен сохраниться в истории"
        assert not assistant.get("error"), "в сохранённом ответе не должно быть ошибки"
        assert assistant.get("finishReason") == "stop", "finishReason сохранённого ответа должен быть stop"
        print("saved assistant content:", assistant.get("content"))
        print("ALL AGENT UNLIMITED TESTS PASSED")
        return 0
    finally:
        aiw.shutdown()
        aiw.server_close()
        upstream.shutdown()
        upstream.server_close()
        shutil.rmtree(ROOT, ignore_errors=True)


if __name__ == "__main__":
    try:
        code = main()
    except Exception as exc:
        print("TEST FAILED:", repr(exc))
        code = 1
    raise SystemExit(code)
