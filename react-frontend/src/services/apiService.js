import axios from 'axios';

const API_BASE_URL = '/api'; // Vite proxy handles routing to backend

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getEventRegion = (event) =>
  event?.region || event?.site?.name || event?.risk?.detail?.region || event?.location?.region || 'Unknown region';

const getEventMessage = (event) =>
  event?.risk?.advice || event?.risk?.detail?.advice || event?.decision?.reason || event?.category || 'Event received';

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error?.response?.data?.message || error.message || 'Request failed';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

// ====== PREDICTIONS ======

export const getPredictions = async () => {
  try {
    const res = await apiClient.get('/state');
    const watchlist = res.data?.watchlist || [];
    
    // Transform watchlist to predictions format
    return {
      data: watchlist.map((site, idx) => ({
        id: site.id || idx,
        region: site.name || 'Unknown',
        lat: site.lat || 0,
        lon: site.lon || 0,
        hazard: site.hazard || 'multi',
        riskScore: Number(site.risk_score ?? 0),
        severity: Number(site.severity ?? 0),
        probability: Number(site.probability ?? 0),
        estimatedDamage: Number(site.estimated_damage ?? 0),
        affectedPopulation: Number(site.affected_population ?? 0),
        shap: site.shap || null,
      })),
    };
  } catch (error) {
    console.error('Error fetching predictions:', error);
    return { data: [] };
  }
};

export const submitFloodData = async (data) => {
  try {
    const response = await apiClient.post('/assess', {
      ...data,
      hazard: 'flood',
      auto_disburse: false,
    });
    return response;
  } catch (error) {
    console.error('Error submitting flood data:', error);
    throw error;
  }
};

export const submitCycloneData = async (data) => {
  try {
    const response = await apiClient.post('/assess', {
      ...data,
      hazard: 'cyclone',
      auto_disburse: false,
    });
    return response;
  } catch (error) {
    console.error('Error submitting cyclone data:', error);
    throw error;
  }
};

export const submitEarthquakeData = async (data) => {
  try {
    const response = await apiClient.post('/assess', {
      ...data,
      hazard: 'earthquake',
      auto_disburse: false,
    });
    return response;
  } catch (error) {
    console.error('Error submitting earthquake data:', error);
    throw error;
  }
};

export const submitAllData = async (data) => {
  try {
    const response = await apiClient.post('/assess', {
      ...data,
      hazard: 'multi',
      auto_disburse: false,
    });
    return response;
  } catch (error) {
    console.error('Error submitting prediction data:', error);
    throw error;
  }
};

// ====== TRANSACTIONS ======

export const getTransactions = async () => {
  try {
    const res = await apiClient.get('/state');
    const ledger = res.data?.ledger || [];
    
    return {
      data: ledger.map((block, idx) => ({
        id: idx,
        hash: block.hash || block.tx_hash || '',
        region: block.region || block.tx?.region || 'N/A',
        hazard: block.hazard || block.tx?.hazard || block.tx?.type,
        amount: block.amount ?? block.tx?.amount ?? 0,
        status: block.tx?.type === 'ASSESS' ? 'assessed' : 'confirmed',
        confirmations: Number(block.confirmations || 0),
        timestamp: block.timestamp ? new Date(block.timestamp * 1000).toISOString() : null,
      })),
    };
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return { data: [] };
  }
};

// ====== DASHBOARD ======

export const getDashboardSummary = async () => {
  try {
    const res = await apiClient.get('/state');
    const data = res.data || {};
    
    return {
      data: {
        overallRiskScore: Math.max(...(data.events || []).map((event) => Number(event.risk?.risk_score || 0)), 0),
        activeAlerts: (data.events || []).filter(e => e.kind === 'monitor').length || 0,
        pendingAid: 0,
        totalDisbursed: data.treasury?.total_disbursed || 0,
        treasury: data.treasury || {},
        watchlist: data.watchlist || [],
        ledger: data.ledger || [],
      },
    };
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    return { data: {} };
  }
};

export const getRiskMapRegions = async () => {
  try {
    const res = await apiClient.get('/state');
    const watchlist = res.data?.watchlist || [];
    
    return {
      data: watchlist.map((site, idx) => ({
        id: site.id || idx,
        name: site.name || 'Unknown',
        lat: site.lat || 0,
        lon: site.lon || 0,
        riskScore: Number(site.risk_score ?? 0),
        severity: Number(site.severity ?? 0),
        hazard: site.hazard || 'multi',
      })),
    };
  } catch (error) {
    console.error('Error fetching risk map regions:', error);
    return { data: [] };
  }
};

export const getRecentTransactions = async () => {
  try {
    const res = await apiClient.get('/state');
    const ledger = res.data?.ledger || [];
    
    return {
      data: ledger.slice(-10).map((block, idx) => ({
        id: idx,
        region: block.region || block.tx?.region || 'N/A',
        hazard: block.hazard || block.tx?.hazard || block.tx?.type,
        amount: block.amount ?? block.tx?.amount ?? 0,
        status: block.tx?.type === 'ASSESS' ? 'assessed' : 'confirmed',
        timestamp: new Date().toISOString(),
      })),
    };
  } catch (error) {
    console.error('Error fetching recent transactions:', error);
    return { data: [] };
  }
};

// ====== ALERTS ======

export const getAlerts = async () => {
  try {
    const res = await apiClient.get('/state');
    const events = res.data?.events || [];
    
    return {
      data: events
        .filter(e => e.kind === 'monitor' || e.kind === 'disbursal')
        .slice(0, 10)
        .map((evt, idx) => ({
          id: idx,
          region: getEventRegion(evt),
          severity: evt.score ? Math.ceil(evt.score / 20) : 2,
          score: evt.score ?? evt.risk?.risk_score ?? null,
          category: evt.category || evt.risk?.risk_category || evt.risk?.detail?.risk_category || null,
          message: getEventMessage(evt),
          timestamp: new Date(evt.ts * 1000).toISOString(),
          type: evt.kind,
        })),
    };
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return { data: [] };
  }
};

// ====== REPORTS ======

export const generateReport = async (filters = {}) => {
  try {
    const response = await apiClient.post('/reports/generate', filters);
    return response;
  } catch (error) {
    console.error('Error generating report:', error);
    throw error;
  }
};

export const getReports = async () => {
  return { data: [] };
};

// ====== STREAM ======

export const setupEventStream = (callback) => {
  try {
    const eventSource = new EventSource('/api/stream');
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        callback(data);
      } catch (e) {
        console.error('Error parsing event:', e);
      }
    };

    eventSource.onerror = () => {
      console.warn('Event stream connection error');
      eventSource.close();
    };

    return () => eventSource.close();
  } catch (error) {
    console.error('Event stream setup failed:', error);
    return null;
  }
};

export { apiClient };
