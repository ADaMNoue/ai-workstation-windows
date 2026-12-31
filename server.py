#!/usr/bin/env python3
"""AI WorkStation for Windows - самостоятельная версия.

Локальный сервер на стандартной библиотеке Python (портативный Python лежит
рядом, в runtime/python). Обслуживает новый веб-интерфейс, хранит темы и
настройки в папке data, а запросы к модели отправляет напрямую в DeepSeek API
или любой OpenAI-совместимый API. OpenCode для работы не требуется.
"""
from __future__ import annotations

import base64
import atexit
import copy
import ctypes
import json
import os
import posixpath
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import traceback
import urllib.error
import urllib.parse
import urllib.request
import uuid
import webbrowser
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

APP_ID = "ai-workstation-windows"
APP_VERSION = "0.0.1b"

BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR / "web"
WORKVPN_DIR = BASE_DIR / "WorkSvpn"
WORKVPN_CONFIG = WORKVPN_DIR / "config" / "settings.json"
WORKVPN_APP_CONFIG = WORKVPN_DIR / "libs" / "proxifyre" / "app-config.json"
WORKVPN_LOG_DIR = WORKVPN_DIR / "logs"
DATA_DIR = Path(os.environ.get("AIW_DATA_DIR") or (BASE_DIR / "data")).expanduser()
CONFIG_PATH = DATA_DIR / "config.json"
STORE_PATH = DATA_DIR / "conversations.json"
FINANCE_PATH = DATA_DIR / "finance.json"
LOG_PATH = DATA_DIR / "server.log"
MAX_BODY = 64 * 1024 * 1024

DEFAULT_CONFIG = {
    "provider": "deepseek",
    "baseUrl": "https://api.deepseek.com",
    "model": "deepseek-flash",
    "apiKey": "",
    "city": "Екатеринбург",
    "systemPrompt": "",
}

DEFAULT_SYSTEM_PROMPT = (
    "Ты — AI WorkStation, полезный ИИ-ассистент. Отвечай на языке пользователя, "
    "по делу и понятно. Если уместно, оформляй ответ в Markdown: списки, "
    "заголовки, таблицы и блоки кода. Не выдумывай факты: если не уверен, честно скажи об этом."
)

MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".json": "application/json; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".woff2": "font/woff2",
}

LOG_LOCK = threading.Lock()
CONFIG_LOCK = threading.RLock()
STORE_LOCK = threading.RLock()
FINANCE_LOCK = threading.RLock()
VPN_LOCK = threading.RLock()
CACHE_LOCK = threading.Lock()
CACHE: dict[str, tuple[float, object]] = {}
_VPN: dict[str, object] = {"core": None, "proxy": None, "log": None, "proxy_disabled": False}
_CPU_STATE_LOCK = threading.Lock()
_CPU_STATE: dict[str, object] = {"prev": None}

if os.name == "nt":
    from ctypes import wintypes

    class _FILETIME(ctypes.Structure):
        _fields_ = [("dwLowDateTime", wintypes.DWORD), ("dwHighDateTime", wintypes.DWORD)]

    class _MEMORYSTATUSEX(ctypes.Structure):
        _fields_ = [
            ("dwLength", wintypes.DWORD),
            ("dwMemoryLoad", wintypes.DWORD),
            ("ullTotalPhys", ctypes.c_ulonglong),
            ("ullAvailPhys", ctypes.c_ulonglong),
            ("ullTotalPageFile", ctypes.c_ulonglong),
            ("ullAvailPageFile", ctypes.c_ulonglong),
            ("ullTotalVirtual", ctypes.c_ulonglong),
            ("ullAvailVirtual", ctypes.c_ulonglong),
            ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
        ]

    class _SYSTEM_POWER_STATUS(ctypes.Structure):
        _fields_ = [
            ("ACLineStatus", ctypes.c_ubyte),
            ("BatteryFlag", ctypes.c_ubyte),
            ("BatteryLifePercent", ctypes.c_ubyte),
            ("SystemStatusFlag", ctypes.c_ubyte),
            ("BatteryLifeTime", ctypes.c_ulong),
            ("BatteryFullLifeTime", ctypes.c_ulong),
        ]


def log_line(message: str) -> None:
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        with LOG_LOCK:
            with open(LOG_PATH, "a", encoding="utf-8") as fh:
                fh.write(f"[{stamp}] {message}\n")
    except Exception:
        pass


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def new_id() -> str:
    return uuid.uuid4().hex[:16]


# --------------------------------------------------------------------------
# Настройки
# --------------------------------------------------------------------------

def load_config() -> dict:
    with CONFIG_LOCK:
        cfg = copy.deepcopy(DEFAULT_CONFIG)
        try:
            if CONFIG_PATH.is_file():
                raw = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    for key in cfg:
                        if isinstance(raw.get(key), str):
                            cfg[key] = raw[key]
        except Exception as exc:
            log_line(f"config read failed: {exc}")
        cfg["provider"] = cfg["provider"] if cfg["provider"] in ("deepseek", "openai") else "deepseek"
        cfg["baseUrl"] = cfg["baseUrl"].strip().rstrip("/")
        cfg["model"] = cfg["model"].strip()
        cfg["city"] = cfg["city"].strip() or "Екатеринбург"
        return cfg


def save_config(cfg: dict) -> None:
    with CONFIG_LOCK:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        tmp = CONFIG_PATH.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, CONFIG_PATH)


def _discover_dsh_key() -> str:
    """Ключ DeepSeek из локального хранилища DeepSeek Harness (если он есть)."""
    candidates = []
    dsh_home = os.environ.get("DSH_HOME")
    if dsh_home:
        candidates.append(Path(dsh_home) / ".credentials.yaml")
    try:
        candidates.append(Path.home() / ".dsh" / ".credentials.yaml")
    except Exception:
        pass
    for path in candidates:
        try:
            if not path.is_file():
                continue
            text = path.read_text(encoding="utf-8", errors="ignore")
            match = re.search(r"DEEPSEEK_API_KEY:\s*['\"]?([^\s'\"]+)", text)
            if match:
                return match.group(1).strip()
        except Exception:
            continue
    return ""


def effective_credentials(cfg: dict | None = None, overrides: dict | None = None) -> tuple[str, str, str, str, str]:
    """Возвращает (provider, baseUrl, model, apiKey, keySource)."""
    cfg = cfg or load_config()
    provider = cfg["provider"]
    base_url = cfg["baseUrl"]
    model = cfg["model"]
    api_key = cfg["apiKey"].strip()
    source = "settings" if api_key else ""

    if overrides:
        if isinstance(overrides.get("provider"), str) and overrides["provider"] in ("deepseek", "openai"):
            provider = overrides["provider"]
        if isinstance(overrides.get("baseUrl"), str) and overrides["baseUrl"].strip():
            base_url = overrides["baseUrl"].strip().rstrip("/")
        if isinstance(overrides.get("model"), str) and overrides["model"].strip():
            model = overrides["model"].strip()
        if isinstance(overrides.get("apiKey"), str) and overrides["apiKey"].strip():
            api_key = overrides["apiKey"].strip()
            source = "settings"

    if not api_key:
        env_key = (os.environ.get("AIW_API_KEY") or os.environ.get("DEEPSEEK_API_KEY") or "").strip()
        if env_key:
            api_key = env_key
            source = "env"
    if not api_key and (provider == "deepseek" or "deepseek.com" in base_url.lower()):
        dsh_key = _discover_dsh_key()
        if dsh_key:
            api_key = dsh_key
            source = "DeepSeek Harness"
    return provider, base_url or DEFAULT_CONFIG["baseUrl"], model or DEFAULT_CONFIG["model"], api_key, source or "none"


def public_config(cfg: dict | None = None) -> dict:
    cfg = cfg or load_config()
    _, base_url, model, api_key, source = effective_credentials(cfg)
    return {
        "provider": cfg["provider"],
        "baseUrl": cfg["baseUrl"],
        "model": cfg["model"],
        "hasKey": bool(api_key),
        "keySource": source,
        "apiKeyTail": api_key[-4:] if api_key else "",
        "city": cfg["city"],
        "systemPrompt": cfg["systemPrompt"],
    }


# --------------------------------------------------------------------------
# Хранилище тем
# --------------------------------------------------------------------------

def _default_store() -> dict:
    ts = now_iso()
    return {
        "version": 1,
        "conversations": [
            {
                "id": "general",
                "title": "ОБЩАЯ",
                "pinned": True,
                "createdAt": ts,
                "updatedAt": ts,
                "messages": [],
            }
        ],
    }


def _load_store_unlocked() -> dict:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not STORE_PATH.is_file():
        return _default_store()
    try:
        data = json.loads(STORE_PATH.read_text(encoding="utf-8"))
        if not isinstance(data, dict) or not isinstance(data.get("conversations"), list):
            raise ValueError("bad store format")
    except Exception as exc:
        log_line(f"store read failed: {exc}; creating backup")
        try:
            backup = STORE_PATH.with_name(f"conversations.corrupt-{int(time.time())}.json")
            os.replace(STORE_PATH, backup)
        except Exception:
            pass
        data = _default_store()
    conversations = []
    for item in data["conversations"]:
        if not isinstance(item, dict) or not isinstance(item.get("id"), str):
            continue
        messages = item.get("messages")
        conversations.append(
            {
                "id": item["id"],
                "title": str(item.get("title") or "Новая тема")[:120],
                "pinned": bool(item.get("pinned")),
                "createdAt": item.get("createdAt") or now_iso(),
                "updatedAt": item.get("updatedAt") or item.get("createdAt") or now_iso(),
                "messages": messages if isinstance(messages, list) else [],
            }
        )
    if not any(c["id"] == "general" for c in conversations):
        conversations.insert(0, _default_store()["conversations"][0])
    data["conversations"] = conversations
    return data


def _save_store_unlocked(store: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp = STORE_PATH.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(store, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, STORE_PATH)


def load_store() -> dict:
    with STORE_LOCK:
        return _load_store_unlocked()


def save_store(store: dict) -> None:
    with STORE_LOCK:
        _save_store_unlocked(store)


def _summary(convo: dict) -> dict:
    preview = ""
    for msg in reversed(convo.get("messages", [])):
        content = (msg.get("content") or "").strip()
        if content:
            preview = re.sub(r"\s+", " ", content)[:110]
            break
        if msg.get("images"):
            preview = "Изображение"
            break
        if msg.get("error"):
            preview = "Ошибка: " + str(msg["error"])[:80]
            break
    return {
        "id": convo["id"],
        "title": convo["title"],
        "pinned": bool(convo.get("pinned")),
        "createdAt": convo.get("createdAt"),
        "updatedAt": convo.get("updatedAt"),
        "preview": preview,
        "messageCount": len(convo.get("messages", [])),
    }


def sorted_summaries(store: dict) -> list[dict]:
    items = [_summary(c) for c in store["conversations"]]
    items.sort(key=lambda c: c.get("updatedAt") or "", reverse=True)
    items.sort(key=lambda c: not c["pinned"])
    return items


def make_title(text: str) -> str:
    clean = re.sub(r"\s+", " ", (text or "").strip())
    if not clean:
        return "Изображение"
    return clean[:48] + ("…" if len(clean) > 48 else "")


# --------------------------------------------------------------------------
# Внешние API
# --------------------------------------------------------------------------

def upstream_json(
    url: str,
    headers: dict | None = None,
    method: str = "GET",
    payload: object | None = None,
    timeout: float = 25,
) -> tuple[int, object | None, str]:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
    req_headers = dict(headers or {})
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            try:
                return resp.status, json.loads(raw), raw
            except Exception:
                return resp.status, None, raw
    except urllib.error.HTTPError as exc:
        try:
            raw = exc.read().decode("utf-8", errors="replace")
        except Exception:
            raw = ""
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = None
        return exc.code, parsed, raw
    except Exception as exc:
        return 0, None, str(exc)


def describe_upstream_error(status: int, payload: object | None, raw: str, url: str = "") -> str:
    msg = ""
    if isinstance(payload, dict):
        err = payload.get("error")
        if isinstance(err, dict):
            msg = str(err.get("message") or err.get("code") or "")
        elif isinstance(err, str):
            msg = err
        msg = msg or str(payload.get("message") or "")
    if msg:
        msg = re.sub(r"\s*\(request_id:[^)]*\)\s*$", "", msg).strip()
    if not msg:
        msg = (raw or "").strip()[:300]
    if status in (401, 403):
        return "Ошибка авторизации: неверный API-ключ или нет доступа к модели."
    if status == 402:
        return "Недостаточно средств на балансе API-провайдера."
    if status == 429:
        return "Слишком много запросов или закончилась квота. Попробуйте чуть позже."
    if status == 404:
        base = f" Адрес: {url}." if url else ""
        return f"Ресурс не найден (404). Проверьте базовый URL API.{base}"
    if status == 0:
        return f"Не удалось подключиться к API: {msg or 'сеть недоступна'}."
    if status >= 500:
        return f"Сервер API временно недоступен ({status}). Попробуйте позже."
    return f"Ошибка API ({status}): {msg}" if msg else f"Ошибка API ({status})."


def cached(key: str, ttl: float, producer):
    now = time.time()
    with CACHE_LOCK:
        hit = CACHE.get(key)
        if hit and hit[0] > now:
            return hit[1]
    value = producer()
    with CACHE_LOCK:
        CACHE[key] = (now + ttl, value)
    return value


def fetch_models(provider: str, base_url: str, api_key: str):
    url = base_url.rstrip("/") + "/models"
    status, payload, raw = upstream_json(url, {"Authorization": "Bearer " + api_key, "Accept": "application/json"}, timeout=20)
    if status != 200 or not isinstance(payload, dict):
        return None, describe_upstream_error(status, payload, raw, url)
    models = []
    for item in payload.get("data") or []:
        if not isinstance(item, dict) or not item.get("id"):
            continue
        models.append(
            {
                "id": str(item.get("id")),
                "name": str(item.get("name") or item.get("id")),
                "contextWindow": item.get("context_window") or item.get("context_length"),
            }
        )
    return models, None


def fetch_balance(base_url: str, api_key: str):
    root = base_url.rstrip("/")
    if root.endswith("/v1"):
        root = root[:-3]
    url = root + "/user/balance"
    status, payload, raw = upstream_json(url, {"Authorization": "Bearer " + api_key, "Accept": "application/json"}, timeout=20)
    if status != 200 or not isinstance(payload, dict):
        return None, describe_upstream_error(status, payload, raw, url)
    infos = payload.get("balance_infos")
    if not isinstance(infos, list):
        infos = []
    return {"isAvailable": bool(payload.get("is_available")), "balanceInfos": infos, "fetchedAt": now_iso()}, None


# --------------------------------------------------------------------------
# Курс CNY -> RUB и история баланса для расчёта расходов
# --------------------------------------------------------------------------

def _iso_to_ts(value) -> float | None:
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00")).timestamp()
    except Exception:
        return None


def _load_finance_unlocked() -> dict:
    result = {"version": 1, "snapshots": [], "lastRate": None}
    try:
        if not FINANCE_PATH.is_file():
            return result
        data = json.loads(FINANCE_PATH.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return result
        snapshots = []
        for item in data.get("snapshots") or []:
            if not isinstance(item, dict):
                continue
            ts = item.get("t")
            try:
                cny = round(float(item.get("cny")), 4)
            except Exception:
                continue
            if not ts or _iso_to_ts(ts) is None:
                continue
            snapshots.append({"t": str(ts), "cny": cny})
        snapshots.sort(key=lambda s: _iso_to_ts(s["t"]) or 0)
        last_rate = data.get("lastRate")
        if isinstance(last_rate, dict):
            try:
                if float(last_rate.get("rate")) > 0:
                    result["lastRate"] = last_rate
            except Exception:
                pass
        result["snapshots"] = snapshots[-50000:]
    except Exception as exc:
        log_line(f"finance read failed: {exc}")
    return result


def _save_finance_unlocked(finance: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp = FINANCE_PATH.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(finance, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, FINANCE_PATH)


def fetch_rate_cbr() -> dict:
    url = "https://www.cbr.ru/scripts/XML_daily.asp"
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AIWorkStation/0.0.1b"},
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        raw = response.read()
    root = ET.fromstring(raw)
    date_value = root.attrib.get("Date", "")
    for valute in root.findall("Valute"):
        if (valute.findtext("CharCode") or "").strip().upper() != "CNY":
            continue
        nominal = float((valute.findtext("Nominal") or "1").replace(",", ".").strip())
        value = float((valute.findtext("Value") or "").replace(",", ".").strip())
        if nominal > 0 and value > 0:
            return {
                "rate": round(value / nominal, 6),
                "source": "ЦБ РФ",
                "sourceCode": "cbr",
                "date": date_value,
                "fetchedAt": now_iso(),
            }
    raise RuntimeError("CNY не найден в курсах ЦБ РФ")


def fetch_rate_er_api() -> dict:
    url = "https://open.er-api.com/v6/latest/CNY"
    status, payload, raw = upstream_json(url, {"User-Agent": "AIWorkStation/0.0.1b", "Accept": "application/json"}, timeout=20)
    if status != 200 or not isinstance(payload, dict):
        raise RuntimeError(describe_upstream_error(status, payload, raw, url))
    rate = (payload.get("rates") or {}).get("RUB")
    rate_value = float(rate)
    if rate_value <= 0:
        raise RuntimeError("Некорректный курс RUB")
    return {
        "rate": round(rate_value, 6),
        "source": "open.er-api.com",
        "sourceCode": "er-api",
        "date": str(payload.get("time_last_update_utc") or ""),
        "fetchedAt": now_iso(),
    }


def get_cny_rub_rate(force: bool = False) -> dict | None:
    with FINANCE_LOCK:
        finance = _load_finance_unlocked()
        last_rate = finance.get("lastRate")
    if not force and isinstance(last_rate, dict):
        fetched_ts = _iso_to_ts(last_rate.get("fetchedAt"))
        try:
            if fetched_ts and time.time() - fetched_ts < 24 * 3600 and float(last_rate.get("rate")) > 0:
                return last_rate
        except Exception:
            pass
    for fetcher in (fetch_rate_cbr, fetch_rate_er_api):
        try:
            info = fetcher()
            with FINANCE_LOCK:
                finance = _load_finance_unlocked()
                finance["lastRate"] = info
                _save_finance_unlocked(finance)
            return info
        except Exception as exc:
            log_line(f"rate source {getattr(fetcher, '__name__', '?')} failed: {exc}")
    if isinstance(last_rate, dict):
        try:
            if float(last_rate.get("rate")) > 0:
                return last_rate
        except Exception:
            pass
    return None


def record_balance_snapshot(cny_balance: float) -> dict:
    with FINANCE_LOCK:
        finance = _load_finance_unlocked()
        snapshots = finance["snapshots"]
        now_ts = time.time()
        stamp = datetime.fromtimestamp(now_ts, timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
        cny = round(float(cny_balance), 4)
        if snapshots and abs(snapshots[-1]["cny"] - cny) < 0.00005:
            last_ts = _iso_to_ts(snapshots[-1]["t"]) or 0
            if now_ts - last_ts < 120:
                snapshots[-1]["t"] = stamp
            else:
                snapshots.append({"t": stamp, "cny": cny})
        else:
            snapshots.append({"t": stamp, "cny": cny})
        finance["snapshots"] = snapshots[-50000:]
        _save_finance_unlocked(finance)
        return finance


def spending_for_period(snapshots: list[dict], now_ts: float, seconds: float, rate: float | None) -> dict:
    start = now_ts - seconds
    parsed = []
    for item in snapshots:
        ts = _iso_to_ts(item.get("t"))
        if ts is None:
            continue
        try:
            cny = float(item.get("cny"))
        except Exception:
            continue
        parsed.append((ts, cny))
    parsed.sort(key=lambda pair: pair[0])
    before = [pair for pair in parsed if pair[0] <= start]
    within = [pair for pair in parsed if start < pair[0] <= now_ts + 5]
    if before:
        series = [before[-1]] + within
    else:
        series = within
    spent_cny = 0.0
    for (_, prev_cny), (_, cur_cny) in zip(series, series[1:]):
        drop = prev_cny - cur_cny
        if drop > 0:
            spent_cny += drop
    spent_cny = round(spent_cny, 4)
    return {
        "cny": spent_cny,
        "rub": round(spent_cny * rate, 2) if rate else None,
        "periodSeconds": int(seconds),
    }


def build_finance_payload(balance_data: dict, cny_balance: float | None, rate_info: dict | None, finance: dict | None) -> None:
    snapshots = finance["snapshots"] if finance else []
    now_ts = time.time()
    rate = None
    if rate_info and rate_info.get("rate"):
        try:
            rate = float(rate_info["rate"])
        except Exception:
            rate = None
    balance_data["balanceCny"] = round(float(cny_balance), 2) if cny_balance is not None else None
    balance_data["rate"] = rate
    balance_data["balanceRub"] = round(cny_balance * rate, 2) if (cny_balance is not None and rate) else None
    if rate_info:
        balance_data["rateSource"] = rate_info.get("source")
        balance_data["rateDate"] = rate_info.get("date")
        balance_data["rateFetchedAt"] = rate_info.get("fetchedAt")
    else:
        balance_data["rateSource"] = None
        balance_data["rateDate"] = None
        balance_data["rateFetchedAt"] = None
    balance_data["spending"] = {
        "day": spending_for_period(snapshots, now_ts, 24 * 3600, rate),
        "week": spending_for_period(snapshots, now_ts, 7 * 24 * 3600, rate),
        "month": spending_for_period(snapshots, now_ts, 30 * 24 * 3600, rate),
    }
    balance_data["trackedSince"] = snapshots[0]["t"] if snapshots else None
    balance_data["snapshotsCount"] = len(snapshots)


def fetch_weather(city: str):
    city = (city or "").strip()[:80] or "Екатеринбург"
    lat, lon, label = 56.85733, 60.61529, "Екатеринбург"
    if city.casefold() not in ("екатеринбург", "yekaterinburg", "ekaterinburg"):
        geo_url = "https://geocoding-api.open-meteo.com/v1/search?" + urllib.parse.urlencode(
            {"name": city, "count": 1, "language": "ru", "format": "json"}
        )
        status, payload, raw = upstream_json(geo_url, {"User-Agent": "AIWorkStation/1.0"}, timeout=15)
        if status == 200 and isinstance(payload, dict):
            results = payload.get("results") or []
            if results:
                first = results[0]
                lat = first.get("latitude", lat)
                lon = first.get("longitude", lon)
                label = str(first.get("name") or city)
        else:
            raise RuntimeError("Сервис геокодирования недоступен")
    forecast_url = "https://api.open-meteo.com/v1/forecast?" + urllib.parse.urlencode(
        {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,apparent_temperature,weather_code,wind_speed_10m",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min",
            "timezone": "auto",
            "forecast_days": 5,
        }
    )
    status, payload, raw = upstream_json(forecast_url, {"User-Agent": "AIWorkStation/1.0"}, timeout=15)
    if status != 200 or not isinstance(payload, dict):
        raise RuntimeError("Сервис погоды недоступен")
    return {"city": label, "current": payload.get("current") or {}, "daily": payload.get("daily") or {}}


def fetch_candles(symbol: str, interval: str):
    symbol = "".join(ch for ch in (symbol or "LUNCUSDT").upper() if ch.isalnum())[:20] or "LUNCUSDT"
    if interval not in ("1m", "5m", "15m", "1h", "4h", "1d", "1w"):
        interval = "1h"
    url = "https://api.binance.com/api/v3/klines?" + urllib.parse.urlencode(
        {"symbol": symbol, "interval": interval, "limit": 72}
    )
    status, payload, raw = upstream_json(url, {"User-Agent": "AIWorkStation/1.0"}, timeout=15)
    if status != 200 or not isinstance(payload, list):
        message = "Сервис Binance недоступен"
        if isinstance(payload, dict) and payload.get("msg"):
            message = str(payload["msg"])
        raise RuntimeError(message)
    candles = []
    for row in payload:
        if isinstance(row, list) and len(row) >= 6:
            candles.append([int(row[0]), float(row[1]), float(row[2]), float(row[3]), float(row[4]), float(row[5])])
    return {"symbol": symbol, "interval": interval, "candles": candles}


# --------------------------------------------------------------------------
# WorkSvpn — встроенный VPN на основе ByeDPI (ciadpi) и ProxiFyre
# --------------------------------------------------------------------------

DEFAULT_WORKVPN_ARGS = (
    "-o1 -a1 -At,r,s -f-1 -a1 -At,r,s -d1:11+sm -a1 -At,r,s "
    "-n ya.ru -Qr -f1 -d1:11+sm -s1:11+sm -a1"
)
WORKVPN_PORT = 1080


def sync_workvpn_config() -> dict:
    """Синхронизирует пути в конфиге WorkSvpn с текущей папкой приложения."""
    cfg: dict = {}
    try:
        if WORKVPN_CONFIG.is_file():
            raw = json.loads(WORKVPN_CONFIG.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                cfg = raw
    except Exception as exc:
        log_line(f"WorkSvpn config read failed: {exc}")
    changed = False
    if not isinstance(cfg.get("ByeDpiArguments"), str) or not cfg.get("ByeDpiArguments", "").strip():
        cfg["ByeDpiArguments"] = DEFAULT_WORKVPN_ARGS
        changed = True
    raw_args = str(cfg.get("ByeDpiArguments") or "")
    tokens = [token for token in raw_args.split() if token != "-S"]
    clean_args = " ".join(tokens)
    if clean_args != raw_args:
        cfg["ByeDpiArguments"] = clean_args
        changed = True
    core_path = WORKVPN_DIR / "libs" / "byedpi" / "ciadpi.exe"
    proxy_path = WORKVPN_DIR / "libs" / "proxifyre" / "ProxiFyre.exe"
    for key, target in (("ByeDpiPath", core_path), ("ProxiFyrePath", proxy_path)):
        value = str(target)
        if cfg.get(key) != value:
            cfg[key] = value
            changed = True
    if changed or not WORKVPN_CONFIG.is_file():
        try:
            WORKVPN_CONFIG.parent.mkdir(parents=True, exist_ok=True)
            tmp = WORKVPN_CONFIG.with_suffix(".json.tmp")
            tmp.write_text(json.dumps(cfg, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            os.replace(tmp, WORKVPN_CONFIG)
        except Exception as exc:
            log_line(f"WorkSvpn config write failed: {exc}")
    return cfg


def vpn_public_config() -> dict:
    """Настройки WorkSvpn, доступные для просмотра и изменения из меню настроек."""
    with VPN_LOCK:
        cfg = sync_workvpn_config()
        apps: list[str] = []
        try:
            raw = json.loads(WORKVPN_APP_CONFIG.read_text(encoding="utf-8")) if WORKVPN_APP_CONFIG.is_file() else {}
            proxies = raw.get("proxies") if isinstance(raw, dict) else None
            if isinstance(proxies, list) and proxies and isinstance(proxies[0], dict):
                names = proxies[0].get("appNames")
                if isinstance(names, list):
                    apps = [name for name in names if isinstance(name, str) and name.strip()]
        except Exception as exc:
            log_line(f"WorkSvpn app config read failed: {exc}")
        return {
            "ok": True,
            "engine": "WorkSvpn",
            "apps": apps,
            "byeDpiArguments": str(cfg.get("ByeDpiArguments") or DEFAULT_WORKVPN_ARGS),
            "port": WORKVPN_PORT,
            "proxyDisabled": bool(cfg.get("DisableProxiFyre", False)),
        }


def update_workvpn_settings(payload: dict) -> dict:
    """Сохраняет список приложений VPN и аргументы ByeDPI; при необходимости перезапускает VPN."""
    if not isinstance(payload, dict):
        raise ValueError("Некорректные настройки WorkSvpn")
    with VPN_LOCK:
        cfg = sync_workvpn_config()
        vpn_changed = False
        restart_error = ""
        if isinstance(payload.get("byeDpiArguments"), str):
            raw_args = payload["byeDpiArguments"].strip()
            if len(raw_args) > 1500:
                raise ValueError("Слишком длинные аргументы ByeDPI (максимум 1500 символов).")
            tokens = [token for token in raw_args.split() if token and token != "-S"]
            clean_args = " ".join(tokens) or DEFAULT_WORKVPN_ARGS
            if clean_args != cfg.get("ByeDpiArguments"):
                cfg["ByeDpiArguments"] = clean_args
                WORKVPN_CONFIG.parent.mkdir(parents=True, exist_ok=True)
                tmp = WORKVPN_CONFIG.with_suffix(".json.tmp")
                tmp.write_text(json.dumps(cfg, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
                os.replace(tmp, WORKVPN_CONFIG)
                vpn_changed = True
        if isinstance(payload.get("apps"), list):
            clean_apps: list[str] = []
            seen: set[str] = set()
            for item in payload["apps"]:
                if not isinstance(item, str):
                    continue
                value = item.strip()[:400]
                if not value or value in seen or any(ord(ch) < 32 for ch in value):
                    continue
                seen.add(value)
                clean_apps.append(value)
                if len(clean_apps) >= 40:
                    break
            try:
                raw_cfg = json.loads(WORKVPN_APP_CONFIG.read_text(encoding="utf-8")) if WORKVPN_APP_CONFIG.is_file() else {}
            except Exception:
                raw_cfg = {}
            if not isinstance(raw_cfg, dict):
                raw_cfg = {}
            proxies = raw_cfg.get("proxies")
            if not isinstance(proxies, list):
                proxies = []
            first = proxies[0] if proxies and isinstance(proxies[0], dict) else {}
            old_names = first.get("appNames") if isinstance(first.get("appNames"), list) else []
            old_apps = [name for name in old_names if isinstance(name, str)]
            if old_apps != clean_apps:
                first["appNames"] = clean_apps
                first.setdefault("socks5ProxyEndpoint", "127.0.0.1:1080")
                first.setdefault("supportedProtocols", ["TCP", "UDP"])
                if proxies:
                    proxies[0] = first
                else:
                    proxies = [first]
                raw_cfg["proxies"] = proxies
                raw_cfg.setdefault("logLevel", "error")
                raw_cfg.setdefault("excludes", ["ciadpi"])
                WORKVPN_APP_CONFIG.parent.mkdir(parents=True, exist_ok=True)
                tmp = WORKVPN_APP_CONFIG.with_suffix(".json.tmp")
                tmp.write_text(json.dumps(raw_cfg, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
                os.replace(tmp, WORKVPN_APP_CONFIG)
                vpn_changed = True
        if vpn_changed and vpn_status().get("running"):
            _stop_vpn_unlocked()
            started = start_vpn()
            if not started.get("ok"):
                restart_error = str(started.get("error") or "Не удалось перезапустить WorkSvpn.")
        result = vpn_public_config()
        if restart_error:
            result["restartError"] = restart_error
        return result


def _port_open(port: int, timeout: float = 0.3) -> bool:
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=timeout):
            return True
    except OSError:
        return False


def _vpn_tail(max_chars: int = 700) -> str:
    try:
        log_path = WORKVPN_LOG_DIR / "worksvpn-engine.log"
        if not log_path.is_file():
            return ""
        text = log_path.read_text(encoding="utf-8", errors="replace")
        return text[-max_chars:].strip()
    except Exception:
        return ""


def _spawn_engine(exe: Path, args_list: list[str] | None, cwd: Path, log_fp):
    kwargs = {
        "cwd": str(cwd),
        "stdin": subprocess.DEVNULL,
        "stdout": log_fp,
        "stderr": subprocess.STDOUT,
    }
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    if flags:
        kwargs["creationflags"] = flags
    return subprocess.Popen([str(exe)] + (args_list or []), **kwargs)


def vpn_status() -> dict:
    with VPN_LOCK:
        core = _VPN.get("core")
        proxy = _VPN.get("proxy")
        proxy_disabled = bool(_VPN.get("proxy_disabled"))
        core_alive = bool(core is not None and core.poll() is None)
        proxy_alive = bool(proxy is not None and proxy.poll() is None)
        running = core_alive and (proxy_alive or proxy_disabled)
        return {
            "ok": True,
            "engine": "WorkSvpn",
            "running": running,
            "coreRunning": core_alive,
            "proxifyreRunning": proxy_alive,
            "proxyDisabled": proxy_disabled,
            "port": WORKVPN_PORT,
            "portOpen": _port_open(WORKVPN_PORT, 0.2),
        }


def _stop_vpn_unlocked() -> None:
    procs = [_VPN.get("proxy"), _VPN.get("core")]
    for proc in procs:
        if proc is not None and proc.poll() is None:
            try:
                proc.terminate()
            except Exception:
                pass
    deadline = time.time() + 2.0
    for proc in procs:
        if proc is None:
            continue
        try:
            remaining = max(0.0, deadline - time.time())
            proc.wait(timeout=remaining)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass
            try:
                proc.wait(timeout=1)
            except Exception:
                pass
    log_fp = _VPN.get("log")
    if log_fp is not None:
        try:
            log_fp.close()
        except Exception:
            pass
    _VPN.update({"core": None, "proxy": None, "log": None, "proxy_disabled": False})


def stop_vpn() -> dict:
    with VPN_LOCK:
        _stop_vpn_unlocked()
        return vpn_status()


def start_vpn() -> dict:
    with VPN_LOCK:
        status = vpn_status()
        if status.get("running"):
            return status
        _stop_vpn_unlocked()
        if _port_open(WORKVPN_PORT, 0.25):
            return {
                "ok": False,
                "engine": "WorkSvpn",
                "running": False,
                "error": f"Порт {WORKVPN_PORT} уже занят другим процессом. Возможно, VPN уже запущен отдельно.",
            }
        cfg = sync_workvpn_config()
        core_path = WORKVPN_DIR / "libs" / "byedpi" / "ciadpi.exe"
        proxy_path = WORKVPN_DIR / "libs" / "proxifyre" / "ProxiFyre.exe"
        if not core_path.is_file():
            return {"ok": False, "engine": "WorkSvpn", "running": False, "error": "Не найден встроенный компонент WorkSvpn (ciadpi.exe)."}
        proxy_disabled = bool(cfg.get("DisableProxiFyre", False))
        if not proxy_disabled and not proxy_path.is_file():
            return {"ok": False, "engine": "WorkSvpn", "running": False, "error": "Не найден встроенный компонент WorkSvpn (ProxiFyre.exe)."}
        try:
            WORKVPN_LOG_DIR.mkdir(parents=True, exist_ok=True)
            log_path = WORKVPN_LOG_DIR / "worksvpn-engine.log"
            log_fp = open(log_path, "ab", buffering=0)
            log_fp.write(("\n=== WorkSvpn start " + now_iso() + " ===\n").encode("utf-8"))
        except Exception as exc:
            return {"ok": False, "engine": "WorkSvpn", "running": False, "error": f"Не удалось открыть журнал WorkSvpn: {exc}"}
        args_list = [token for token in str(cfg.get("ByeDpiArguments") or DEFAULT_WORKVPN_ARGS).split() if token and token != "-S"]
        core = None
        proxy = None
        try:
            core = _spawn_engine(core_path, args_list, core_path.parent, log_fp)
            time.sleep(0.8)
            if core.poll() is not None:
                tail = _vpn_tail()
                _stop_vpn_unlocked()
                return {"ok": False, "engine": "WorkSvpn", "running": False, "error": "Ядро WorkSvpn завершилось при запуске." + (("\n" + tail) if tail else "")}
            if not proxy_disabled:
                proxy = _spawn_engine(proxy_path, [], proxy_path.parent, log_fp)
                time.sleep(1.1)
                if proxy.poll() is not None:
                    tail = _vpn_tail()
                    for proc in (proxy, core):
                        if proc is not None and proc.poll() is None:
                            try:
                                proc.terminate()
                            except Exception:
                                pass
                    try:
                        log_fp.close()
                    except Exception:
                        pass
                    return {"ok": False, "engine": "WorkSvpn", "running": False, "error": "ProxiFyre завершился при запуске." + (("\n" + tail) if tail else "")}
            _VPN.update({"core": core, "proxy": proxy, "log": log_fp, "proxy_disabled": proxy_disabled})
            result = vpn_status()
            if not result.get("running"):
                result["ok"] = False
                result["error"] = "WorkSvpn не смог перейти в активное состояние."
            else:
                result["ok"] = True
            return result
        except Exception as exc:
            for proc in (proxy, core):
                if proc is not None and proc.poll() is None:
                    try:
                        proc.terminate()
                    except Exception:
                        pass
            try:
                log_fp.close()
            except Exception:
                pass
            log_line("WorkSvpn start failed: " + traceback.format_exc())
            return {"ok": False, "engine": "WorkSvpn", "running": False, "error": f"Не удалось запустить WorkSvpn: {exc}"}


atexit.register(stop_vpn)


# --------------------------------------------------------------------------
# Свои виджеты: системные показатели Windows и открытие ярлыков
# --------------------------------------------------------------------------

def _filetime_to_int(value) -> int:
    return (int(value.dwHighDateTime) << 32) + int(value.dwLowDateTime)


def _read_system_times() -> tuple[int, int, int]:
    idle = _FILETIME()
    kernel = _FILETIME()
    user = _FILETIME()
    if not ctypes.windll.kernel32.GetSystemTimes(ctypes.byref(idle), ctypes.byref(kernel), ctypes.byref(user)):
        raise OSError("GetSystemTimes failed")
    return _filetime_to_int(idle), _filetime_to_int(kernel), _filetime_to_int(user)


def system_metrics() -> dict:
    """Показатели Windows для пользовательских виджетов (без сторонних библиотек)."""
    result = {
        "ok": True,
        "cpuPercent": 0.0,
        "memory": {"total": 0, "available": 0, "usedPercent": 0.0},
        "disk": {"drive": "C:", "total": 0, "free": 0, "usedPercent": 0.0},
        "battery": {"present": False, "percent": None, "ac": True},
    }
    if os.name != "nt":
        try:
            usage = shutil.disk_usage(os.path.abspath(os.sep))
            result["disk"] = {
                "drive": os.path.abspath(os.sep),
                "total": int(usage.total),
                "free": int(usage.free),
                "usedPercent": round((usage.total - usage.free) * 100.0 / usage.total, 1) if usage.total else 0.0,
            }
        except Exception:
            pass
        return result
    try:
        with _CPU_STATE_LOCK:
            current = _read_system_times()
            previous = _CPU_STATE.get("prev")
            if previous is None:
                time.sleep(0.12)
                later = _read_system_times()
                earlier = current
            else:
                earlier = previous
                later = current
            _CPU_STATE["prev"] = later
            idle_delta = later[0] - earlier[0]
            total_delta = (later[1] - earlier[1]) + (later[2] - earlier[2])
            cpu = 0.0 if total_delta <= 0 else max(0.0, min(100.0, (1.0 - idle_delta / float(total_delta)) * 100.0))
        result["cpuPercent"] = round(cpu, 1)
    except Exception as exc:
        log_line(f"system metrics cpu failed: {exc}")
    try:
        memory = _MEMORYSTATUSEX()
        memory.dwLength = ctypes.sizeof(memory)
        if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(memory)):
            total = int(memory.ullTotalPhys)
            available = int(memory.ullAvailPhys)
            result["memory"] = {
                "total": total,
                "available": available,
                "usedPercent": round((total - available) * 100.0 / total, 1) if total else 0.0,
            }
    except Exception as exc:
        log_line(f"system metrics memory failed: {exc}")
    try:
        drive = os.environ.get("SystemDrive", "C:")
        if not drive.endswith("\\"):
            drive += "\\"
        usage = shutil.disk_usage(drive)
        result["disk"] = {
            "drive": drive.rstrip("\\"),
            "total": int(usage.total),
            "free": int(usage.free),
            "usedPercent": round((usage.total - usage.free) * 100.0 / usage.total, 1) if usage.total else 0.0,
        }
    except Exception as exc:
        log_line(f"system metrics disk failed: {exc}")
    try:
        power = _SYSTEM_POWER_STATUS()
        if ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(power)):
            percent = int(power.BatteryLifePercent)
            battery_flag = int(power.BatteryFlag)
            present = battery_flag != 128 and percent != 255
            result["battery"] = {
                "present": present,
                "percent": percent if present else None,
                "ac": int(power.ACLineStatus) == 1,
            }
    except Exception as exc:
        log_line(f"system metrics battery failed: {exc}")
    return result


def open_widget_target(target) -> dict:
    if not isinstance(target, str):
        raise ValueError("Некорректная цель виджета.")
    target = target.strip()
    if not target:
        raise ValueError("Не указан файл, папка или ссылка.")
    if len(target) > 1000:
        raise ValueError("Слишком длинный путь или ссылка.")
    if re.match(r"^(https?://|mailto:)", target, re.IGNORECASE):
        if not webbrowser.open(target):
            raise RuntimeError("Не удалось открыть ссылку в браузере по умолчанию.")
        return {"ok": True, "kind": "url"}
    path = os.path.expandvars(os.path.expanduser(target))
    if not os.path.exists(path):
        raise ValueError(f"Не найдено: {path}")
    if not hasattr(os, "startfile"):
        raise RuntimeError("Открытие файлов и программ поддерживается только в Windows.")
    try:
        os.startfile(path)  # type: ignore[attr-defined]
    except OSError as exc:
        raise RuntimeError(f"Не удалось открыть «{path}»: {exc}")
    return {"ok": True, "kind": "path"}


# --------------------------------------------------------------------------
# HTTP-сервер
# --------------------------------------------------------------------------

class AppServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request, client_address):
        exc = sys.exc_info()[1]
        if isinstance(exc, (ConnectionResetError, ConnectionAbortedError, BrokenPipeError, TimeoutError)):
            return
        log_line("server error: " + traceback.format_exc())


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "AIWorkStation/1.0"

    def log_message(self, fmt, *args):  # noqa: N802
        if os.environ.get("AIW_DEBUG"):
            log_line("http: " + (fmt % args))

    # ---- низкоуровневые помощники ----

    def _allowed_host(self) -> bool:
        host = (self.headers.get("Host") or "").strip().lower()
        if host:
            name = host.rsplit(":", 1)[0] if ":" in host and not host.endswith("]") else host
            if name not in ("127.0.0.1", "localhost", "[::1]"):
                return False
        origin = self.headers.get("Origin")
        if origin:
            try:
                parsed = urllib.parse.urlsplit(origin)
                if parsed.hostname not in ("127.0.0.1", "localhost"):
                    return False
            except Exception:
                return False
        return True

    def _send(self, status: int, body: bytes | str = b"", content_type: str = "application/json; charset=utf-8", close: bool = False):
        if isinstance(body, str):
            body = body.encode("utf-8")
        try:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            if close:
                self.send_header("Connection", "close")
                self.close_connection = True
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            self.close_connection = True

    def _json(self, status: int, payload: object):
        self._send(status, json.dumps(payload, ensure_ascii=False), "application/json; charset=utf-8")

    def _read_body(self) -> bytes:
        try:
            length = int(self.headers.get("Content-Length", "0") or 0)
        except ValueError:
            length = 0
        if length <= 0:
            return b""
        if length > MAX_BODY:
            raise ValueError("too large")
        return self.rfile.read(length)

    def _read_json(self) -> dict:
        raw = self._read_body()
        if not raw:
            return {}
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            raise ValueError("Некорректный JSON в запросе") from exc
        if not isinstance(data, dict):
            raise ValueError("Ожидался JSON-объект")
        return data

    def _static(self, path: str):
        if path in ("/", ""):
            name = "index.html"
        else:
            clean = urllib.parse.unquote(path).lstrip("/")
            clean = posixpath.normpath(clean)
            if clean.startswith("..") or "/../" in clean:
                return self._send(404, "Not found", "text/plain; charset=utf-8")
            name = clean
        full = (WEB_DIR / name).resolve()
        try:
            full.relative_to(WEB_DIR.resolve())
        except Exception:
            return self._send(404, "Not found", "text/plain; charset=utf-8")
        if not full.is_file():
            return self._send(404, "Not found", "text/plain; charset=utf-8")
        try:
            data = full.read_bytes()
        except Exception:
            return self._send(500, "Cannot read file", "text/plain; charset=utf-8")
        ctype = MIME.get(full.suffix.lower(), "application/octet-stream")
        self._send(200, data, ctype)

    # ---- GET ----

    def do_GET(self):  # noqa: N802
        if not self._allowed_host():
            return self._json(403, {"error": "Forbidden"})
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        try:
            if path == "/ping":
                return self._send(200, "ok", "text/plain; charset=utf-8")
            if path == "/api/health":
                return self._json(200, {"ok": True, "app": APP_ID, "version": APP_VERSION, "port": self.server.server_port})
            if path == "/api/config":
                return self._json(200, public_config())
            if path == "/api/models":
                return self._get_models({})
            if path == "/api/balance":
                params = urllib.parse.parse_qs(parsed.query)
                force = (params.get("force") or ["0"])[0].lower() in ("1", "true", "yes")
                return self._get_balance(force=force)
            if path == "/api/vpn/status":
                return self._json(200, vpn_status())
            if path == "/api/vpn/config":
                return self._json(200, vpn_public_config())
            if path == "/api/system":
                return self._json(200, system_metrics())
            if path == "/api/conversations":
                store = load_store()
                return self._json(200, {"conversations": sorted_summaries(store)})
            if path.startswith("/api/conversations/"):
                cid = urllib.parse.unquote(path.split("/api/conversations/", 1)[1]).strip("/")
                store = load_store()
                convo = next((c for c in store["conversations"] if c["id"] == cid), None)
                if not convo:
                    return self._json(404, {"error": "Тема не найдена"})
                return self._json(200, convo)
            if path == "/api/weather":
                params = urllib.parse.parse_qs(parsed.query)
                city = (params.get("city") or [""])[0].strip() or load_config()["city"]
                key = "weather-" + city.casefold()
                data = cached(key, 900, lambda: fetch_weather(city))
                return self._json(200, data)
            if path == "/api/candles":
                params = urllib.parse.parse_qs(parsed.query)
                symbol = (params.get("symbol") or ["LUNCUSDT"])[0]
                interval = (params.get("interval") or ["1h"])[0]
                clean_symbol = "".join(ch for ch in symbol.upper() if ch.isalnum())[:20] or "LUNCUSDT"
                clean_interval = interval if interval in ("1m", "5m", "15m", "1h", "4h", "1d", "1w") else "1h"
                ttl = 15 if clean_interval in ("1m", "5m", "15m", "1h") else 60
                data = cached(f"candles-{clean_symbol}-{clean_interval}", ttl, lambda: fetch_candles(clean_symbol, clean_interval))
                return self._json(200, data)
            if path.startswith("/api/"):
                return self._json(404, {"error": "Неизвестный метод API"})
            return self._static(path)
        except ValueError as exc:
            return self._json(400, {"error": str(exc)})
        except RuntimeError as exc:
            return self._json(502, {"error": str(exc)})
        except Exception as exc:
            log_line("GET error: " + traceback.format_exc())
            return self._json(500, {"error": f"Внутренняя ошибка сервера: {exc}"})

    # ---- API реализации ----

    def _get_models(self, overrides: dict):
        provider, base_url, _, api_key, _ = effective_credentials(overrides=overrides)
        if not api_key:
            return self._json(400, {"error": "API-ключ не задан. Откройте Настройки и укажите ключ."})
        cache_key = f"models-{provider}-{base_url}-{api_key[-6:]}"
        now = time.time()
        with CACHE_LOCK:
            hit = CACHE.get(cache_key)
            cached_models = hit[1] if hit and hit[0] > now else None
        if cached_models is None:
            models, error = fetch_models(provider, base_url, api_key)
            if error:
                return self._json(502, {"error": error})
            cached_models = models
            with CACHE_LOCK:
                CACHE[cache_key] = (time.time() + 120, cached_models)
        return self._json(200, {"models": cached_models if isinstance(cached_models, list) else []})

    def _get_balance(self, force: bool = False):
        cfg = load_config()
        provider, base_url, _, api_key, _ = effective_credentials(cfg)
        if not api_key:
            return self._json(400, {"error": "API-ключ не задан"})
        if "deepseek.com" not in base_url.lower():
            return self._json(400, {"error": "Баланс доступен только для DeepSeek API"})
        cache_key = f"balance-{base_url}-{api_key[-6:]}"
        now = time.time()
        if not force:
            with CACHE_LOCK:
                hit = CACHE.get(cache_key)
                cached_balance = hit[1] if hit and hit[0] > now else None
            if cached_balance is not None:
                return self._json(200, cached_balance)
        data, error = fetch_balance(base_url, api_key)
        if error:
            status = 401 if "авторизац" in str(error).lower() else 502
            return self._json(status, {"error": error})
        cny_balance = None
        for info in data.get("balanceInfos") or []:
            if isinstance(info, dict) and info.get("currency") == "CNY":
                try:
                    cny_balance = float(info.get("total_balance"))
                    break
                except Exception:
                    pass
        if cny_balance is None:
            for info in data.get("balanceInfos") or []:
                if isinstance(info, dict):
                    try:
                        cny_balance = float(info.get("total_balance"))
                        break
                    except Exception:
                        pass
        finance = record_balance_snapshot(cny_balance) if cny_balance is not None else None
        rate_info = get_cny_rub_rate()
        build_finance_payload(data, cny_balance, rate_info, finance)
        with CACHE_LOCK:
            CACHE[cache_key] = (time.time() + 15, data)
        return self._json(200, data)

    # ---- POST ----

    def do_POST(self):  # noqa: N802
        if not self._allowed_host():
            return self._json(403, {"error": "Forbidden"})
        path = urllib.parse.urlsplit(self.path).path
        try:
            if path == "/api/config":
                return self._post_config()
            if path == "/api/test":
                return self._post_test()
            if path == "/api/models":
                data = self._read_json()
                return self._get_models(data)
            if path == "/api/conversations":
                return self._post_conversation()
            if path == "/api/chat":
                return self._post_chat()
            if path == "/api/shutdown":
                try:
                    self._read_body()
                except Exception:
                    pass
                try:
                    stop_vpn()
                except Exception:
                    pass
                self._json(200, {"ok": True})
                threading.Thread(target=self._shutdown_later, daemon=True).start()
                return
            if path == "/api/vpn/start":
                try:
                    self._read_body()
                except Exception:
                    pass
                return self._json(200, start_vpn())
            if path == "/api/vpn/stop":
                try:
                    self._read_body()
                except Exception:
                    pass
                return self._json(200, stop_vpn())
            if path == "/api/vpn/config":
                data = self._read_json()
                return self._json(200, update_workvpn_settings(data))
            if path == "/api/widgets/open":
                data = self._read_json()
                return self._json(200, open_widget_target(data.get("target")))
            return self._json(404, {"error": "Неизвестный метод API"})
        except ValueError as exc:
            return self._json(400, {"error": str(exc)})
        except RuntimeError as exc:
            return self._json(502, {"error": str(exc)})
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except Exception as exc:
            log_line("POST error: " + traceback.format_exc())
            try:
                return self._json(500, {"error": f"Внутренняя ошибка сервера: {exc}"})
            except Exception:
                self.close_connection = True

    def _shutdown_later(self):
        time.sleep(0.35)
        try:
            self.server.shutdown()
        except Exception:
            pass

    def _post_config(self):
        data = self._read_json()
        cfg = load_config()
        if isinstance(data.get("provider"), str) and data["provider"] in ("deepseek", "openai"):
            cfg["provider"] = data["provider"]
        if isinstance(data.get("baseUrl"), str):
            base_url = data["baseUrl"].strip().rstrip("/")
            if base_url:
                parsed = urllib.parse.urlsplit(base_url)
                if parsed.scheme not in ("http", "https") or not parsed.netloc:
                    raise ValueError("Базовый URL должен начинаться с http:// или https://")
                cfg["baseUrl"] = base_url
        if isinstance(data.get("model"), str) and data["model"].strip():
            cfg["model"] = data["model"].strip()[:160]
        if isinstance(data.get("city"), str):
            cfg["city"] = data["city"].strip()[:80] or "Екатеринбург"
        if isinstance(data.get("systemPrompt"), str):
            cfg["systemPrompt"] = data["systemPrompt"].strip()[:6000]
        if data.get("clearKey") is True:
            cfg["apiKey"] = ""
        elif isinstance(data.get("apiKey"), str) and data["apiKey"].strip():
            cfg["apiKey"] = data["apiKey"].strip()
        save_config(cfg)
        with CACHE_LOCK:
            CACHE.clear()
        return self._json(200, public_config(cfg))

    def _post_test(self):
        data = self._read_json()
        provider, base_url, model, api_key, source = effective_credentials(overrides=data)
        if not api_key:
            return self._json(200, {"ok": False, "error": "API-ключ не задан."})
        models, error = fetch_models(provider, base_url, api_key)
        if error:
            return self._json(200, {"ok": False, "error": error})
        ids = [m["id"] for m in models]
        model_ok = (not ids) or (model in ids) or ("/" in model and model.split("/", 1)[-1] in ids)
        return self._json(
            200,
            {
                "ok": True,
                "modelsCount": len(ids),
                "models": ids[:20],
                "model": model,
                "modelAvailable": model_ok,
                "keySource": source,
                "message": f"Подключение успешно. Доступно моделей: {len(ids)}."
                + ("" if model_ok else f" Модель {model} не найдена в списке — выберите из списка."),
            },
        )

    def _post_conversation(self):
        data = self._read_json()
        with STORE_LOCK:
            store = _load_store_unlocked()
            existing_draft = next(
                (
                    c
                    for c in store["conversations"]
                    if c["id"] != "general" and not c["messages"] and c["title"] == "Новая тема"
                ),
                None,
            )
            if existing_draft:
                convo = existing_draft
            else:
                ts = now_iso()
                title = str(data.get("title") or "Новая тема").strip()[:80] or "Новая тема"
                convo = {
                    "id": new_id(),
                    "title": title,
                    "pinned": False,
                    "createdAt": ts,
                    "updatedAt": ts,
                    "messages": [],
                }
                store["conversations"].append(convo)
                _save_store_unlocked(store)
            return self._json(201, convo)

    # ---- чат ----

    def _post_chat(self):
        data = self._read_json()
        convo_id = str(data.get("conversationId") or "general")
        content = str(data.get("content") or "")
        images = data.get("images") if isinstance(data.get("images"), list) else []
        clean_images = []
        for img in images[:4]:
            if not isinstance(img, dict):
                continue
            data_url = str(img.get("dataUrl") or "")
            if not data_url.startswith("data:image/"):
                continue
            if len(data_url) > 12 * 1024 * 1024:
                raise ValueError("Изображение слишком большое (максимум около 9 МБ).")
            clean_images.append(
                {
                    "name": str(img.get("name") or "image")[:120],
                    "mime": str(img.get("mime") or "image/png")[:60],
                    "dataUrl": data_url,
                }
            )
        if not content.strip() and not clean_images:
            raise ValueError("Введите сообщение или прикрепите изображение.")

        cfg = load_config()
        provider, base_url, model, api_key, _ = effective_credentials(cfg)

        ts = now_iso()
        user_msg = {
            "id": new_id(),
            "role": "user",
            "content": content,
            "createdAt": ts,
        }
        if clean_images:
            user_msg["images"] = clean_images

        with STORE_LOCK:
            store = _load_store_unlocked()
            convo = next((c for c in store["conversations"] if c["id"] == convo_id), None)
            if not convo:
                if convo_id == "general":
                    convo = _default_store()["conversations"][0]
                    store["conversations"].insert(0, convo)
                else:
                    return self._json(404, {"error": "Тема не найдена"})
            was_empty = not convo["messages"]
            convo["messages"].append(user_msg)
            if convo["id"] != "general" and (was_empty or convo["title"] in ("Новая тема", "Новый чат", "")):
                convo["title"] = make_title(content)
            convo["updatedAt"] = now_iso()
            convo_title = convo["title"]
            history = copy.deepcopy(convo["messages"])
            _save_store_unlocked(store)

        if not api_key:
            error_text = "API-ключ не задан. Откройте Настройки и укажите ключ DeepSeek (или OpenAI-совместимого API)."
            self._store_assistant_error(convo_id, error_text, model)
            return self._json(400, {"error": error_text, "conversationId": convo_id})

        system_prompt = cfg.get("systemPrompt") or DEFAULT_SYSTEM_PROMPT
        api_messages = [{"role": "system", "content": system_prompt}]
        for msg in history:
            role = msg.get("role")
            if role not in ("user", "assistant"):
                continue
            text = msg.get("content") or ""
            msg_images = msg.get("images") if isinstance(msg.get("images"), list) else []
            if role == "user" and msg_images:
                parts = []
                if text.strip():
                    parts.append({"type": "text", "text": text})
                for img in msg_images:
                    parts.append({"type": "image_url", "image_url": {"url": img.get("dataUrl", "")}})
                api_messages.append({"role": "user", "content": parts})
            elif role == "assistant":
                if text.strip():
                    api_messages.append({"role": "assistant", "content": text})
            else:
                api_messages.append({"role": "user", "content": text})

        payload = {
            "model": model,
            "messages": api_messages,
            "stream": True,
            "stream_options": {"include_usage": True},
        }
        endpoint = base_url.rstrip("/") + "/chat/completions"
        request_headers = {
            "Authorization": "Bearer " + api_key,
            "Content-Type": "application/json",
            "Accept": "text/event-stream",
            "User-Agent": "AIWorkStation-Windows/1.0",
        }
        upstream_req = urllib.request.Request(
            endpoint,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers=request_headers,
            method="POST",
        )
        try:
            upstream_resp = urllib.request.urlopen(upstream_req, timeout=180)
        except urllib.error.HTTPError as exc:
            try:
                raw = exc.read().decode("utf-8", errors="replace")
            except Exception:
                raw = ""
            try:
                parsed = json.loads(raw)
            except Exception:
                parsed = None
            error_text = describe_upstream_error(exc.code, parsed, raw, endpoint)
            self._store_assistant_error(convo_id, error_text, model)
            return self._json(502, {"error": error_text, "conversationId": convo_id})
        except Exception as exc:
            error_text = f"Не удалось подключиться к API ({base_url}): {exc}"
            self._store_assistant_error(convo_id, error_text, model)
            return self._json(502, {"error": error_text, "conversationId": convo_id})

        message_id = new_id()
        answer_parts: list[str] = []
        reasoning_parts: list[str] = []
        usage = None
        finish_reason = None
        model_used = model
        stream_error = None
        client_gone = False

        try:
            self.send_response(200)
            self.send_header("Content-Type", "application/x-ndjson; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Accel-Buffering", "no")
            self.send_header("Connection", "close")
            self.close_connection = True
            self.end_headers()
        except Exception:
            try:
                upstream_resp.close()
            except Exception:
                pass
            self.close_connection = True
            return

        def emit(event: dict) -> bool:
            nonlocal client_gone
            if client_gone:
                return False
            try:
                self.wfile.write((json.dumps(event, ensure_ascii=False) + "\n").encode("utf-8"))
                self.wfile.flush()
                return True
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
                client_gone = True
                return False

        try:
            ctype = (upstream_resp.headers.get("Content-Type") or "").lower()
            if "application/json" in ctype and "event-stream" not in ctype:
                raw_all = upstream_resp.read().decode("utf-8", errors="replace")
                parsed = json.loads(raw_all)
                choice = (parsed.get("choices") or [{}])[0]
                message = choice.get("message") or {}
                content = message.get("content") or ""
                reasoning = message.get("reasoning_content") or message.get("reasoning") or ""
                if reasoning:
                    reasoning_parts.append(str(reasoning))
                    emit({"type": "reasoning", "text": str(reasoning)})
                if content:
                    answer_parts.append(str(content))
                    emit({"type": "delta", "text": str(content)})
                usage = parsed.get("usage")
                finish_reason = choice.get("finish_reason") or "stop"
                model_used = parsed.get("model") or model
            else:
                for raw_line in upstream_resp:
                    line = raw_line.decode("utf-8", errors="replace").strip()
                    if not line or line.startswith(":"):
                        continue
                    if not line.startswith("data:"):
                        continue
                    data_part = line[5:].strip()
                    if data_part == "[DONE]":
                        break
                    try:
                        event = json.loads(data_part)
                    except Exception:
                        continue
                    if not isinstance(event, dict):
                        continue
                    if event.get("error"):
                        err_obj = event["error"]
                        if isinstance(err_obj, dict):
                            stream_error = str(err_obj.get("message") or err_obj.get("code") or err_obj)
                        else:
                            stream_error = str(err_obj)
                        break
                    if event.get("model"):
                        model_used = str(event.get("model"))
                    if isinstance(event.get("usage"), dict):
                        usage = event["usage"]
                    choices = event.get("choices") or []
                    if not choices:
                        continue
                    choice = choices[0] or {}
                    if choice.get("finish_reason"):
                        finish_reason = choice.get("finish_reason")
                    delta = choice.get("delta") or {}
                    if not isinstance(delta, dict):
                        delta = {}
                    reasoning_piece = delta.get("reasoning_content")
                    if reasoning_piece is None:
                        reasoning_piece = delta.get("reasoning")
                    if isinstance(reasoning_piece, list):
                        reasoning_piece = "".join(
                            str(part.get("text", "")) for part in reasoning_piece if isinstance(part, dict)
                        )
                    if reasoning_piece:
                        reasoning_parts.append(str(reasoning_piece))
                        if not emit({"type": "reasoning", "text": str(reasoning_piece)}):
                            break
                    content_piece = delta.get("content")
                    if isinstance(content_piece, list):
                        content_piece = "".join(
                            str(part.get("text", "")) for part in content_piece if isinstance(part, dict)
                        )
                    if content_piece:
                        answer_parts.append(str(content_piece))
                        if not emit({"type": "delta", "text": str(content_piece)}):
                            break
        except Exception as exc:
            stream_error = f"Обрыв потока ответа: {exc}"
        finally:
            try:
                upstream_resp.close()
            except Exception:
                pass

        answer_text = "".join(answer_parts)
        reasoning_text = "".join(reasoning_parts)
        if client_gone and not finish_reason:
            finish_reason = "cancelled"
        assistant_msg = {
            "id": message_id,
            "role": "assistant",
            "content": answer_text,
            "createdAt": now_iso(),
            "model": model_used,
        }
        if reasoning_text:
            assistant_msg["reasoning"] = reasoning_text
        if usage:
            assistant_msg["usage"] = usage
        if finish_reason:
            assistant_msg["finishReason"] = finish_reason
        if stream_error:
            assistant_msg["error"] = stream_error

        with STORE_LOCK:
            store = _load_store_unlocked()
            convo = next((c for c in store["conversations"] if c["id"] == convo_id), None)
            if convo is not None:
                convo["messages"].append(assistant_msg)
                convo["updatedAt"] = now_iso()
                _save_store_unlocked(store)

        if not client_gone:
            if stream_error:
                emit({"type": "error", "message": stream_error})
            emit(
                {
                    "type": "done",
                    "conversationId": convo_id,
                    "messageId": message_id,
                    "title": convo_title,
                    "model": model_used,
                    "usage": usage,
                    "finishReason": finish_reason or "stop",
                }
            )

    def _store_assistant_error(self, convo_id: str, error_text: str, model: str) -> None:
        with STORE_LOCK:
            store = _load_store_unlocked()
            convo = next((c for c in store["conversations"] if c["id"] == convo_id), None)
            if convo is None:
                return
            convo["messages"].append(
                {
                    "id": new_id(),
                    "role": "assistant",
                    "content": "",
                    "error": error_text,
                    "createdAt": now_iso(),
                    "model": model,
                }
            )
            convo["updatedAt"] = now_iso()
            _save_store_unlocked(store)

    # ---- PATCH / DELETE ----

    def do_PATCH(self):  # noqa: N802
        if not self._allowed_host():
            return self._json(403, {"error": "Forbidden"})
        path = urllib.parse.urlsplit(self.path).path
        try:
            prefix = "/api/conversations/"
            if not path.startswith(prefix):
                return self._json(404, {"error": "Неизвестный метод API"})
            cid = urllib.parse.unquote(path[len(prefix):]).strip("/")
            data = self._read_json()
            with STORE_LOCK:
                store = _load_store_unlocked()
                convo = next((c for c in store["conversations"] if c["id"] == cid), None)
                if not convo:
                    return self._json(404, {"error": "Тема не найдена"})
                if isinstance(data.get("title"), str):
                    title = data["title"].strip()[:80]
                    if title:
                        convo["title"] = title
                if isinstance(data.get("pinned"), bool):
                    convo["pinned"] = data["pinned"]
                convo["updatedAt"] = now_iso()
                _save_store_unlocked(store)
                return self._json(200, convo)
        except ValueError as exc:
            return self._json(400, {"error": str(exc)})
        except Exception as exc:
            log_line("PATCH error: " + traceback.format_exc())
            return self._json(500, {"error": f"Внутренняя ошибка сервера: {exc}"})

    def do_DELETE(self):  # noqa: N802
        if not self._allowed_host():
            return self._json(403, {"error": "Forbidden"})
        path = urllib.parse.urlsplit(self.path).path
        try:
            prefix = "/api/conversations/"
            if not path.startswith(prefix):
                return self._json(404, {"error": "Неизвестный метод API"})
            cid = urllib.parse.unquote(path[len(prefix):]).strip("/")
            if cid == "general":
                return self._json(400, {"error": "Общую тему нельзя удалить"})
            with STORE_LOCK:
                store = _load_store_unlocked()
                before = len(store["conversations"])
                store["conversations"] = [c for c in store["conversations"] if c["id"] != cid]
                if len(store["conversations"]) == before:
                    return self._json(404, {"error": "Тема не найдена"})
                _save_store_unlocked(store)
            return self._json(200, {"ok": True})
        except Exception as exc:
            log_line("DELETE error: " + traceback.format_exc())
            return self._json(500, {"error": f"Внутренняя ошибка сервера: {exc}"})

    def do_HEAD(self):  # noqa: N802
        return self.do_GET()


# --------------------------------------------------------------------------
# Запуск
# --------------------------------------------------------------------------

def open_browser(port: int) -> None:
    url = f"http://127.0.0.1:{port}/"
    try:
        webbrowser.open(url, new=1, autoraise=True)
    except Exception:
        try:
            if os.name == "nt":
                os.startfile(url)  # type: ignore[attr-defined]
        except Exception:
            pass


def show_error_box(title: str, text: str) -> None:
    try:
        if os.name == "nt":
            import ctypes

            ctypes.windll.user32.MessageBoxW(None, text, title, 0x10)
    except Exception:
        pass


def _candidate_ports() -> list[int]:
    env_port = (os.environ.get("AIW_PORT") or "").strip()
    if env_port:
        try:
            return [int(env_port)]
        except ValueError:
            pass
    return list(range(8741, 8761))


def find_existing(ports: list[int]) -> int | None:
    for port in ports:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=0.35) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
                if isinstance(data, dict) and data.get("app") == APP_ID:
                    return port
        except Exception:
            continue
    return None


def main() -> int:
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
    except Exception:
        pass
    try:
        sync_workvpn_config()
    except Exception as exc:
        log_line(f"WorkSvpn config sync failed: {exc}")
    ports = _candidate_ports()
    args = sys.argv[1:]
    want_open = "--open" in args or "--open-browser" in args

    existing = find_existing(ports)
    if existing:
        log_line(f"already running on {existing}")
        if want_open or not args:
            open_browser(existing)
        return 0

    server = None
    port = None
    last_error = None
    for candidate in ports:
        try:
            server = AppServer(("127.0.0.1", candidate), Handler)
            port = candidate
            break
        except OSError as exc:
            last_error = exc
            continue
    if server is None or port is None:
        text = (
            "Не удалось запустить локальный сервер AI WorkStation.\n"
            f"Проверены порты {ports[0]}–{ports[-1]}. Последняя ошибка: {last_error}"
        )
        log_line(text)
        show_error_box("AI WorkStation", text)
        return 1
    log_line(f"started on http://127.0.0.1:{port}/ (v{APP_VERSION})")
    if want_open:
        threading.Timer(0.45, lambda: open_browser(port)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        try:
            server.server_close()
        except Exception:
            pass
    return 0


def _prepare_pythonw_streams() -> None:
    """Под pythonw стандартные потоки равны None; направляем их в файл журнала."""
    if sys.stdout is not None and sys.stderr is not None:
        return
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        stream = open(LOG_PATH, "a", encoding="utf-8", buffering=1)
        if sys.stdout is None:
            sys.stdout = stream
        if sys.stderr is None:
            sys.stderr = stream
    except Exception:
        pass


if __name__ == "__main__":
    _prepare_pythonw_streams()
    try:
        code = main()
    except Exception:
        log_line("fatal: " + traceback.format_exc())
        show_error_box("AI WorkStation", "Критическая ошибка запуска.\nПодробности в файле data\\server.log.")
        code = 1
    sys.exit(code)
