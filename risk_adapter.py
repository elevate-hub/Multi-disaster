"""Bridge to the existing multi-disaster engines, with climatology fallbacks."""

from __future__ import annotations

import datetime
import math
import os
import sys
from pathlib import Path
from typing import Any, Optional


PARENT = Path(__file__).resolve().parent
if str(PARENT) not in sys.path:
    sys.path.insert(0, str(PARENT))

MODEL_DIR = Path(os.getenv("MULTI_DISASTER_MODEL_DIR", PARENT / "models")).resolve()


def risk_category(prob: float) -> dict:
    score = round(prob * 100, 1)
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


class RiskAdapter:
    """Uses trained models when available; otherwise deterministic heuristics."""

    EQ_REGIONS = [
        "Northeast India",
        "Himalayan Region",
        "Andaman & Nicobar Islands",
        "Gujarat (Kutch)",
        "Western Ghats",
        "Central India",
        "Southern India",
    ]

    WATCHLIST = [
        {"id": "mangaluru", "name": "Mangaluru, Karnataka", "lat": 12.9141, "lon": 74.8560, "hazard": "flood"},
        {"id": "puri", "name": "Puri, Odisha", "lat": 19.8135, "lon": 85.8312, "hazard": "cyclone"},
        {"id": "guwahati", "name": "Guwahati, Assam", "lat": 26.1445, "lon": 91.7362, "hazard": "flood"},
        {"id": "bhuj", "name": "Bhuj, Gujarat", "lat": 23.2420, "lon": 69.6669, "hazard": "earthquake"},
        {"id": "portblair", "name": "Port Blair, A&N", "lat": 11.6234, "lon": 92.7265, "hazard": "earthquake"},
        {"id": "chennai", "name": "Chennai, Tamil Nadu", "lat": 13.0827, "lon": 80.2707, "hazard": "cyclone"},
        {"id": "srinagar", "name": "Srinagar, J&K", "lat": 34.0837, "lon": 74.7973, "hazard": "earthquake"},
        {"id": "patna", "name": "Patna, Bihar", "lat": 25.5941, "lon": 85.1376, "hazard": "flood"},
    ]

    def __init__(self) -> None:
        self.mode = "heuristic"
        self.system = None
        self._try_load_models()

    def _try_load_models(self) -> None:
        try:
            from multi_disaster_risk_system_5 import MultiDisasterRiskSystem
        except ImportError:
            return

        model_dir = Path(os.getenv("MULTI_DISASTER_MODEL_DIR", PARENT / "models")).resolve()
        needed = ["flood_model.joblib", "cyclone_model.joblib", "earthquake_model.joblib"]
        if not all((model_dir / n).exists() for n in needed):
            return
        try:
            system = MultiDisasterRiskSystem(model_dir=model_dir)
            for name in ("flood", "cyclone", "earthquake"):
                system.engines[name].load()
            self.system = system
            self.mode = "ensemble"
        except Exception:
            self.system = None
            self.mode = "heuristic"

    def flood(self, jun: float, jul: float, aug: float) -> dict:
        if self.system is not None:
            try:
                result = self.system.flood_risk({"JUN": jun, "JUL": jul, "AUG": aug})
                result["source"] = "stacking-ensemble"
                return result
            except Exception:
                pass
        total = jun + jul + aug
        mean = total / 3.0
        variability = math.sqrt(((jun - mean) ** 2 + (jul - mean) ** 2 + (aug - mean) ** 2) / 3.0)
        trend = aug - jun
        prob = _sigmoid((total - 780) / 280 + trend / 400 + variability / 500)
        result = risk_category(prob)
        result.update({
            "hazard": "flood",
            "will_occur": prob >= 0.5,
            "probability": round(prob, 4),
            "inputs": {"JUN": jun, "JUL": jul, "AUG": aug, "JJA_TOTAL": round(total, 1)},
            "source": "monsoon-heuristic",
        })
        return result

    def cyclone(self, lat: float, lon: float, month: Optional[int] = None) -> dict:
        month = month or datetime.datetime.now().month
        if self.system is not None:
            try:
                result = self.system.cyclone_risk(lat, lon, month)
                result["source"] = "climatological-ensemble"
                return result
            except Exception:
                pass
        # Bay of Bengal / Arabian Sea peak months
        peak = {5: 0.35, 6: 0.45, 9: 0.4, 10: 0.7, 11: 0.85, 12: 0.5}
        seasonal = peak.get(month, 0.12)
        east_coast = 8 <= lat <= 22 and 80 <= lon <= 95
        west_coast = 8 <= lat <= 24 and 68 <= lon <= 78
        basin = 0.55 if east_coast else (0.35 if west_coast else 0.12)
        combined = min(0.95, seasonal * (0.5 + basin))
        result = risk_category(combined)
        month_name = datetime.date(2024, month, 1).strftime("%B")
        result.update({
            "hazard": "cyclone",
            "month": month,
            "month_name": month_name,
            "occurrence_probability_percent": round(seasonal * 100, 1),
            "severity_probability_if_formed_percent": round(basin * 100, 1),
            "combined_risk_percent": round(combined * 100, 1),
            "will_occur": combined >= 0.5,
            "probability": round(combined, 4),
            "source": "basin-climatology",
        })
        return result

    def earthquake(self, month: Any, region: str) -> dict:
        if self.system is not None:
            try:
                result = self.system.earthquake_risk(month, region)
                result["source"] = "monthly-seismic-engine"
                if "risk_level" in result and "risk_category" not in result:
                    result["risk_category"] = result["risk_level"]
                return result
            except Exception:
                pass
        month_num = month if isinstance(month, int) else datetime.datetime.now().month
        if isinstance(month, str):
            names = ["january", "february", "march", "april", "may", "june",
                     "july", "august", "september", "october", "november", "december"]
            try:
                month_num = names.index(month.lower()) + 1
            except ValueError:
                month_num = datetime.datetime.now().month
        hot = {
            "Northeast India": 0.62,
            "Himalayan Region": 0.71,
            "Andaman & Nicobar Islands": 0.68,
            "Gujarat (Kutch)": 0.48,
            "Western Ghats": 0.22,
            "Central India": 0.28,
            "Southern India": 0.18,
        }
        base = hot.get(region, 0.2)
        # slight seasonal modulation
        seasonal = 1.0 + 0.15 * math.sin(2 * math.pi * month_num / 12)
        prob = min(0.95, base * seasonal)
        result = risk_category(prob)
        result.update({
            "hazard": "earthquake",
            "region": region,
            "month": datetime.date(2000, month_num, 1).strftime("%B"),
            "month_num": month_num,
            "risk_level": result["risk_category"],
            "will_occur": prob >= 0.5,
            "probability": round(prob, 4),
            "source": "seismic-zonation",
        })
        return result

    def combined(self, payload: dict) -> dict:
        report: dict[str, Any] = {}
        scores = []
        if payload.get("rainfall"):
            r = payload["rainfall"]
            report["flood"] = self.flood(r.get("JUN", 0), r.get("JUL", 0), r.get("AUG", 0))
            scores.append(report["flood"]["risk_score"])
        if payload.get("lat") is not None and payload.get("lon") is not None:
            report["cyclone"] = self.cyclone(float(payload["lat"]), float(payload["lon"]), payload.get("month"))
            scores.append(report["cyclone"]["risk_score"])
        if payload.get("eq_region"):
            report["earthquake"] = self.earthquake(payload.get("eq_month") or datetime.datetime.now().month, payload["eq_region"])
            scores.append(report["earthquake"]["risk_score"])
        if scores:
            overall = max(scores)
            cat = risk_category(overall / 100)
            report["overall_regional_risk_index"] = round(overall, 1)
            report["overall_regional_risk_category"] = cat["risk_category"]
        report["engine_mode"] = self.mode
        return report

    def normalize(self, hazard_result: dict, fallback_hazard: str) -> dict:
        cat = hazard_result.get("risk_category") or hazard_result.get("risk_level") or "LOW"
        if cat == "VERY_LOW":
            cat = "LOW"
        return {
            "hazard": hazard_result.get("hazard", fallback_hazard),
            "risk_score": float(hazard_result.get("risk_score") or 0),
            "risk_category": cat,
            "advice": hazard_result.get("advice") or hazard_result.get("recommendation") or "",
            "detail": hazard_result,
        }
