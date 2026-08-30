# 🚀 Quick Start Guide - Disaster Risk & Aid Dashboard

## How to Run the Project

### 1. Start Backend (Terminal 1)
```powershell
cd C:\Rashi\Projects\DisMan\RiskandFund
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```
✅ Should print: `Uvicorn running on http://127.0.0.1:8000`

### 2. Start Frontend (Terminal 2)
```powershell
cd C:\Rashi\Projects\DisMan\RiskandFund\react-frontend
npm run dev
```
✅ Should print: `➜ Local: http://localhost:3000/`

### 3. Open in Browser
```
http://localhost:3000/
```

## What's Working Now

✅ **Dashboard** - Live risk map, metrics, recent transactions
✅ **Predictions** - Disaster risk predictions from ML models
✅ **Transactions** - Blockchain ledger of fund disbursals
✅ **Reports** - Audit reports and fund summaries
✅ **Admin Panel** - System administration (stub)
✅ **Real-time Updates** - Server-Sent Events from backend
✅ **No MetaMask Required** - Works without wallet

## Architecture

```
Frontend (React/Vite)
    ↓ HTTP Proxy /api → localhost:8000
Backend (FastAPI/Python)
    ├── Risk Assessment (ML heuristics)
    ├── Smart Fund Allocation (contract logic)
    ├── Blockchain Ledger (local chain.json)
    └── Real-time Events (SSE stream)
```

## API Endpoints (Backend)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/state` | GET | Dashboard data (treasury, watchlist, ledger) |
| `/api/assess` | POST | Risk assessment & fund disbursal |
| `/api/deposit` | POST | Deposit funds to treasury |
| `/api/verify` | GET | Verify blockchain ledger |
| `/api/stream` | GET | Server-Sent Events stream |
| `/api/contract` | GET | Smart contract source code |

## Environment Variables

Copy `.env.example` to `.env` if needed. Key variables:
```
MULTI_DISASTER_MODEL_DIR=./models
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## Testing API Manually

```powershell
# Get dashboard summary
curl http://127.0.0.1:8000/api/state

# Submit a risk assessment
curl -X POST http://127.0.0.1:8000/api/assess `
  -H "Content-Type: application/json" `
  -d '{"region":"Mangaluru","hazard":"flood","rainfall":{"JUN":280,"JUL":420,"AUG":310}}'

# Stream real-time events
curl -N http://127.0.0.1:8000/api/stream
```

## Troubleshooting

**Frontend won't load?**
- Check that backend is running on port 8000 first
- Frontend proxy depends on backend availability

**Port 8000 already in use?**
- Kill existing Python process: `Get-Process python | Stop-Process`
- Or use different port: `python -m uvicorn app:app --port 8001`

**MetaMask error?**
- Ignore it; app works without MetaMask
- Just proceed as "Citizen" role

---

**Project Status**: ✅ Fully Integrated & Running
**Last Updated**: 2026-08-30
