# DisasterAid Portal - React Frontend

A comprehensive, production-ready React frontend for AI-powered disaster risk estimation and blockchain-based aid distribution. Built with React 18, Material-UI 5, Vite, ethers.js, and Leaflet.

## 🚀 Features

- **AI-Powered Predictions**: Real-time disaster risk assessment using ML models (Flood, Cyclone, Earthquake)
- **Blockchain Integration**: Ethereum/Polygon smart contracts for transparent aid disbursement
- **Interactive Maps**: Leaflet-based risk visualization with color-coded severity overlays
- **Role-Based Access**: Citizen, Officer, NGO Administrator, System Administrator roles
- **Real-Time Monitoring**: Server-Sent Events (SSE) for live alerts and updates
- **Transaction History**: Blockchain transaction tracking and verification
- **Audit Reports**: PDF report generation for fund allocation and disaster response
- **Smart Contract Admin**: Parameter management with timelock protection
- **Dark Theme**: Modern, accessible Material-UI dark theme

## 📋 Prerequisites

- **Node.js**: v16+ (includes npm)
- **MetaMask**: Browser extension (optional, can use as Citizen without it)
- **Backend**: FastAPI server running on `http://127.0.0.1:8000`
- **Polygon Mumbai**: Testnet RPC access (or configure your own RPC URL)

## 🔧 Installation

### 1. Clone the Repository

```bash
cd path/to/DisMan/RiskandFund/react-frontend
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- **React 18** + React Router
- **Material-UI 5** (MUI) - Complete UI component library
- **Vite 5.4** - Fast build tool and dev server
- **ethers.js v6** - Blockchain library
- **Axios 1.7** - HTTP client
- **Leaflet 1.9** + react-leaflet 4.1 - Interactive maps

### 3. Configure Environment

Copy `.env.example` to `.env.local` and update values:

```bash
cp .env.example .env.local
```

**Key Configuration**:

```env
# API Configuration
VITE_API_BASE_URL=http://127.0.0.1:8000/api

# Smart Contract (Polygon Mumbai)
VITE_CONTRACT_ADDRESS=0x742d35Cc6634C0532925a3b844Bc9e7595f50e9b
VITE_CHAIN_ID=80001
VITE_RPC_URL=https://rpc-mumbai.maticvigil.com

# Optional
VITE_DEBUG_MODE=false
VITE_ENABLE_NOTIFICATIONS=true
```

## 🚀 Development

### Start Development Server

```bash
npm run dev
```

**Output**:
```
  VITE v5.4.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

Visit `http://localhost:5173/` in your browser.

### Architecture

```
src/
├── App.jsx                    # Root component with providers and routing
├── context/
│   ├── AuthContext.jsx       # Wallet connection, user role management
│   └── DataContext.jsx       # Global predictions, transactions, alerts
├── hooks/
│   └── useContext.js         # Custom hooks: useAuth(), useData(), usePolling()
├── services/
│   ├── apiService.js         # Backend API integration
│   └── web3Service.js        # Blockchain (ethers.js) integration
├── components/
│   ├── Navigation.jsx        # AppBar + Sidebar with role-based menu
│   ├── RiskMap.jsx           # Leaflet interactive map
│   ├── PredictionCard.jsx    # Single prediction display
│   ├── TransactionTable.jsx  # Paginated transaction table
│   └── AlertBanner.jsx       # Real-time alert notifications
└── pages/
    ├── LoginPage.jsx         # Wallet connection flow
    ├── Dashboard.jsx         # Main overview with stats and live map
    ├── Predictions.jsx       # ML model predictions grid
    ├── SubmitData.jsx        # Field officer data submission form
    ├── Transactions.jsx      # Blockchain transaction history
    ├── Reports.jsx           # Report generation (NGO/Admin only)
    └── Admin.jsx             # Smart contract parameter management
```

## 🔌 API Integration

All API calls are proxied through Vite dev server to eliminate CORS issues:

**Request Flow**: Browser → Vite Proxy → Backend `http://127.0.0.1:8000`

### Backend Endpoints (via `/api/` proxy)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/state` | GET | Dashboard summary (risk score, treasury, alerts) |
| `/api/assess` | POST | Risk assessment (submit field data) |
| `/api/verify` | GET | Ledger verification (transaction history) |
| `/api/stream` | GET (SSE) | Real-time events stream |

### Frontend Service Layer (`src/services/apiService.js`)

```javascript
import { getDashboardSummary, getPredictions, getTransactions } from '../services/apiService';

// Fetch dashboard data
const summary = await getDashboardSummary();

// Get risk predictions
const predictions = await getPredictions();

// Submit field observation
await submitAllData({ region, lat, lon, rainfall: { JUN, JUL, AUG } });
```

## 🔐 Web3 / Blockchain

### Smart Contract Interaction (`src/services/web3Service.js`)

```javascript
import { connectWallet, triggerAid, getUserRole } from '../services/web3Service';

// Connect MetaMask wallet
const account = await connectWallet();

// Get user role from registry contract
const role = await getUserRole(account);

// Trigger aid disbursement
await triggerAid({
  region, disasterType, riskScore, severity, fundAmount, recipient
});

// Listen to aid events
listenToAidEvents((event) => console.log('Aid disbursed:', event));
```

### Chain Configuration

- **Network**: Polygon Mumbai (Testnet)
- **Chain ID**: `80001`
- **Contract Address**: Set in `.env.local` (VITE_CONTRACT_ADDRESS)
- **Registry Address**: Set in `.env.local` (VITE_CONTRACT_REGISTRY_ADDRESS)

## 🎯 Role-Based Access Control

Each role can access different sections:

| Role | Dashboard | Predictions | Submit Data | Transactions | Reports | Admin |
|------|-----------|-------------|------------|--------------|---------|-------|
| **Citizen** | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ |
| **Officer** | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ |
| **NGO Admin** | ✓ | ✗ | ✗ | ✓ | ✓ | ✗ |
| **System Admin** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

## 📁 Build & Deploy

### Production Build

```bash
npm run build
```

**Output**: `dist/` folder with optimized, minified bundle
- HTML: Entry point
- JS: Minified and code-split
- CSS: Inlined for performance

### Preview Production Build

```bash
npm run preview
```

Serves the production build locally for testing.

### Deploy to Production

**Options**:
- **Vercel**: `npm run build && vercel deploy`
- **Netlify**: Connect GitHub repo, auto-deploys on push
- **AWS S3 + CloudFront**: Upload `dist/` folder
- **Docker**: Create Dockerfile with Node base, build and serve

## 🛠️ Development Workflow

### File Structure Best Practices

- **Pages** (`/pages`): Full-page components for routes
- **Components** (`/components`): Reusable UI components
- **Services** (`/services`): API/Web3 layer (no React dependencies)
- **Hooks** (`/hooks`): Custom React hooks for state/side effects
- **Context** (`/context`): Global state management

### Common Tasks

#### Add New Page

1. Create `src/pages/MyPage.jsx`
2. Add route in `App.jsx`:
   ```jsx
   <Route path="/mypage" element={<MyPage />} />
   ```
3. Add menu item in `Navigation.jsx`

#### Add New Component

1. Create `src/components/MyComponent.jsx`
2. Import in pages/components that need it
3. Use it like: `<MyComponent data={data} onEvent={handler} />`

#### Add New API Endpoint

1. Add function to `src/services/apiService.js`:
   ```javascript
   export const myEndpoint = () => client.get('/my-endpoint');
   ```
2. Use in pages/components:
   ```jsx
   const data = await myEndpoint();
   ```

#### Add Web3 Functionality

1. Add function to `src/services/web3Service.js`
2. Call from pages that need blockchain interaction
3. Use in `useEffect` with try/catch error handling

## 📊 State Management

### AuthContext

Manages user authentication and wallet state:

```javascript
const { account, role, isConnected, connect, disconnect } = useAuth();
```

**State**: `account`, `role`, `isConnected`, `loading`, `error`

### DataContext

Manages global application data:

```javascript
const { predictions, transactions, alerts, updatePredictions, addAlert } = useData();
```

**State**: `predictions`, `transactions`, `alerts`, `summary`
**Methods**: `updatePredictions()`, `updateTransactions()`, `updateAlerts()`, `addAlert()`

## 🔄 Real-Time Updates

### Polling Strategy

The Dashboard uses the `usePolling` hook to refresh data every 30 seconds:

```javascript
const { loading, error } = usePolling(
  () => Promise.all([getPredictions(), getTransactions()]),
  30000, // 30 seconds
  true   // enabled
);
```

### Server-Sent Events (SSE)

Real-time alerts via `/api/stream`:

```javascript
const unsubscribe = setupEventStream((event) => {
  if (event.kind === 'alert') {
    addAlert({ region: event.region, severity: event.score / 20, ... });
  }
});

// Cleanup on unmount
return () => unsubscribe();
```

## 🎨 Theming

Material-UI dark theme configured in `App.jsx`:

```javascript
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#4fd1c5' },      // Teal accent
    secondary: { main: '#7c3aed' },    // Purple accent
    background: { 
      default: '#08111d',               // Dark blue
      paper: '#111c2e' 
    },
    text: { 
      primary: '#e6edf8',
      secondary: '#9fb3c8' 
    },
    error: { main: '#ef4444' },        // Red
    warning: { main: '#f59e0b' },      // Amber
    success: { main: '#34d399' },      // Green
  },
});
```

## 🧪 Testing

### Manual Testing

1. **Without MetaMask**: Start frontend, should show "Connect Wallet" button
2. **With MetaMask**: Click connect, approve connection in popup, role should load
3. **API Integration**: Check browser DevTools Network tab, calls to `/api/` should proxy correctly
4. **Map Rendering**: Dashboard should show interactive map with colored region circles
5. **Real-time Updates**: Open multiple tabs, check if alerts sync across tabs

### Browser DevTools

- **Network**: Monitor API calls and their latency
- **Console**: Check for JavaScript errors
- **Storage**: View localStorage/sessionStorage for debugging
- **Performance**: Analyze bundle size and load time

## 📦 Dependencies

Key packages and versions:

```json
{
  "react": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "@mui/material": "^5.16.0",
  "vite": "^5.4.0",
  "ethers": "^6.10.0",
  "axios": "^1.7.0",
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.1.0"
}
```

### Why These Tools?

- **React + Vite**: Fast development, optimized production builds
- **Material-UI**: Complete, accessible component library with theming
- **ethers.js**: Modern Ethereum library, better than Web3.js for dApps
- **Leaflet**: Lightweight, performant mapping library
- **Axios**: Promise-based HTTP client, better than fetch for this use case

## 🐛 Troubleshooting

### Port 5173 Already in Use

```bash
# Kill process on port 5173 (Linux/Mac)
lsof -i :5173 | grep LISTEN | awk '{print $2}' | xargs kill -9

# PowerShell (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Backend Connection Failed (CORS)

Check that:
1. Backend is running on `http://127.0.0.1:8000`
2. `.env.local` has correct `VITE_API_BASE_URL`
3. Vite proxy is configured in `vite.config.js`
4. Network tab shows `/api/` requests proxied correctly

### MetaMask Not Detected

1. Install MetaMask extension
2. Refresh browser
3. Check if `window.ethereum` exists in DevTools console

### Blank Page / Infinite Loading

1. Check browser console for errors
2. Verify `.env.local` configuration
3. Ensure backend is running
4. Try hard refresh (Ctrl+Shift+R)

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Material-UI Components](https://mui.com/material-ui/api/)
- [ethers.js Documentation](https://docs.ethers.org/v6/)
- [Leaflet Documentation](https://leafletjs.com/)
- [Vite Guide](https://vitejs.dev/guide/)

## 📝 License

This project is part of the DisasterAid initiative for disaster risk management and blockchain-based aid distribution.

## 👥 Support

For issues or questions:
1. Check existing issues in the repository
2. Review troubleshooting section above
3. Contact the development team
4. Check backend API documentation

---

**Status**: ✅ Production Ready
**Last Updated**: 2024-12-20
**Version**: 1.0.0
