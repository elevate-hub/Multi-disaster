#!/usr/bin/env bash
# run_demo.sh — cross-platform installer for Unix-like systems
set -euo pipefail
cd "$(dirname "$0")/.."

PY=python3
if ! command -v $PY >/dev/null 2>&1; then
  echo "python3 not found. Please install Python 3.10+ (e.g. apt, brew, or from python.org)."
  exit 2
fi

$PY -m venv .venv
. .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

# start server in background
nohup python app.py >/dev/null 2>&1 &
PID=$!
echo "Server started (PID $PID). Waiting for it to respond..."

for i in {1..30}; do
  sleep 1
  if curl -sSf http://127.0.0.1:8000/api/state >/dev/null 2>&1; then
    echo "Server is up"
    break
  fi
done

# run demo assess/deposit/verify
curl -sS -X POST http://127.0.0.1:8000/api/assess -H 'Content-Type: application/json' -d '{"region":"Sim City","hazard":"flood","lat":12.9141,"lon":74.8560,"month":8,"rainfall":{"JUN":420,"JUL":520,"AUG":480},"auto_disburse":true}' | jq .
curl -sS -X POST http://127.0.0.1:8000/api/deposit -H 'Content-Type: application/json' -d '{"amount":1000000}' | jq .
curl -sS http://127.0.0.1:8000/api/verify | jq .

if command -v xdg-open >/dev/null 2>&1; then
  xdg-open http://127.0.0.1:8000
elif command -v open >/dev/null 2>&1; then
  open http://127.0.0.1:8000
else
  echo "Open http://127.0.0.1:8000 in your browser"
fi
