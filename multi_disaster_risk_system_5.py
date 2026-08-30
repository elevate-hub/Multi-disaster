"""Minimal ML bridge for the disaster risk app."""

from __future__ import annotations

import math
import os
from datetime import date
from pathlib import Path
from typing import Any

try:
    import joblib
except Exception:  # pragma: no cover
    joblib = None

ROOT = Path(__file__).resolve().parent
MODEL_DIR = Path(os.getenv("MULTI_DISASTER_MODEL_DIR", ROOT / "models")).resolve()


def _risk_category(prob: float) -> dict[str, Any]:
    score = round(float(prob) * 100.0, 1)
    if score < 25:
        label, advice = "LOW", "Routine monitoring. No automatic fund release."
    elif score < 50:
        label, advice = "MODERATE", "Stay alert. Funds remain locked until HIGH."
    elif score < 75:
        label, advice = "HIGH", "Automatic relief disbursal authorized by smart contract."
    else:
        label, advice = "SEVERE", "Maximum automatic disbursal. Immediate response protocol."
    return {"risk_score": score, "risk_category": label, "advice": advice}


def _sigmoid(x: float) -> float:
    return 1.0 / (1.0 + math.exp(-x))


class _ModelEngine:
    def __init__(self, hazard: str, model_dir: str | Path | None = None):
        self.hazard = hazard
        self.model_dir = Path(model_dir or MODEL_DIR).resolve()
        self.model_path = self.model_dir / f"{hazard}_model.joblib"
        self.model = None

    def load(self):
        if self.model is not None or joblib is None or not self.model_path.exists():
            return None
        try:
            self.model = joblib.load(self.model_path)
        except Exception:
            self.model = None
        return self.model


class FloodRiskEngine(_ModelEngine):
    def __init__(self, model_dir: str | Path | None = None):
        super().__init__("flood", model_dir)

    def predict(self, rainfall: dict[str, float]) -> dict[str, Any]:
        self.load()
        if self.model is not None:
            try:
                value = float(self.model.predict([[float(rainfall.get("JUN", 0)), float(rainfall.get("JUL", 0)), float(rainfall.get("AUG", 0))]])[0])
                result = _risk_category(value)
                result.update({"hazard": "flood", "will_occur": value >= 0.5, "probability": round(value, 4), "source": "joblib-model"})
                return result
            except Exception:
                pass

        jun = float(rainfall.get("JUN", 0))
        jul = float(rainfall.get("JUL", 0))
        aug = float(rainfall.get("AUG", 0))
        total = jun + jul + aug
        mean = total / 3.0
        variability = math.sqrt(((jun - mean) ** 2 + (jul - mean) ** 2 + (aug - mean) ** 2) / 3.0)
        trend = aug - jun
        prob = _sigmoid((total - 780) / 280 + trend / 400 + variability / 500)
        result = _risk_category(prob)
        result.update({
            "hazard": "flood",
            "will_occur": prob >= 0.5,
            "probability": round(prob, 4),
            "inputs": {"JUN": jun, "JUL": jul, "AUG": aug, "JJA_TOTAL": round(total, 1)},
            "source": "fallback-heuristic",
        })
        return result


class CycloneRiskEngine(_ModelEngine):
    def __init__(self, model_dir: str | Path | None = None):
        super().__init__("cyclone", model_dir)

    def predict(self, lat: float, lon: float, month: int | None = None) -> dict[str, Any]:
        self.load()
        if self.model is not None:
            try:
                value = float(self.model.predict([[float(lat), float(lon), float(month or 8)]])[0])
                result = _risk_category(value)
                result.update({"hazard": "cyclone", "will_occur": value >= 0.5, "probability": round(value, 4), "source": "joblib-model"})
                return result
            except Exception:
                pass

        month = month or 8
        peak = {5: 0.35, 6: 0.45, 9: 0.4, 10: 0.7, 11: 0.85, 12: 0.5}
        seasonal = peak.get(month, 0.12)
        east_coast = 8 <= lat <= 22 and 80 <= lon <= 95
        west_coast = 8 <= lat <= 24 and 68 <= lon <= 78
        basin = 0.55 if east_coast else (0.35 if west_coast else 0.12)
        combined = min(0.95, seasonal * (0.5 + basin))
        result = _risk_category(combined)
        result.update({
            "hazard": "cyclone",
            "month": month,
            "occurrence_probability_percent": round(seasonal * 100, 1),
            "severity_probability_if_formed_percent": round(basin * 100, 1),
            "combined_risk_percent": round(combined * 100, 1),
            "will_occur": combined >= 0.5,
            "probability": round(combined, 4),
            "source": "fallback-heuristic",
        })
        return result


class EarthquakeRiskEngine(_ModelEngine):
    def __init__(self, model_dir: str | Path | None = None):
        super().__init__("earthquake", model_dir)

    def predict(self, month: int | str, region: str) -> dict[str, Any]:
        self.load()
        if self.model is not None:
            try:
                value = float(self.model.predict([[float(month if isinstance(month, (int, float)) else 8), region]])[0])
                result = _risk_category(value)
                result.update({"hazard": "earthquake", "will_occur": value >= 0.5, "probability": round(value, 4), "source": "joblib-model"})
                return result
            except Exception:
                pass

        month_num = month if isinstance(month, int) else 8
        if isinstance(month, str):
            names = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]
            try:
                month_num = names.index(month.lower()) + 1
            except ValueError:
                month_num = 8
        hot = {"Northeast India": 0.62, "Himalayan Region": 0.71, "Andaman & Nicobar Islands": 0.68, "Gujarat (Kutch)": 0.48, "Western Ghats": 0.22, "Central India": 0.28, "Southern India": 0.18}
        base = hot.get(region, 0.2)
        seasonal = 1.0 + 0.15 * math.sin(2 * math.pi * month_num / 12)
        prob = min(0.95, base * seasonal)
        result = _risk_category(prob)
        result.update({
            "hazard": "earthquake",
            "region": region,
            "month_num": month_num,
            "month": date(2000, month_num, 1).strftime("%B"),
            "risk_level": result["risk_category"],
            "will_occur": prob >= 0.5,
            "probability": round(prob, 4),
            "source": "fallback-heuristic",
        })
        return result


class MultiDisasterRiskSystem:
    def __init__(self, model_dir: str | Path | None = None):
        self.model_dir = Path(model_dir or MODEL_DIR).resolve()
        self.engines = {
            "flood": FloodRiskEngine(self.model_dir),
            "cyclone": CycloneRiskEngine(self.model_dir),
            "earthquake": EarthquakeRiskEngine(self.model_dir),
        }

    def flood_risk(self, rainfall: dict[str, float]) -> dict[str, Any]:
        return self.engines["flood"].predict(rainfall)

    def cyclone_risk(self, lat: float, lon: float, month: int | None = None) -> dict[str, Any]:
        return self.engines["cyclone"].predict(lat, lon, month)

    def earthquake_risk(self, month: int | str, region: str) -> dict[str, Any]:
        return self.engines["earthquake"].predict(month, region)
