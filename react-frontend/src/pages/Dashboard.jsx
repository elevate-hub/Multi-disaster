import React, { useEffect, useMemo, useState } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Alert,
  Stack,
  Container,
} from '@mui/material';
import { getDashboardSummary, getRiskMapRegions, getRecentTransactions, getAlerts, setupEventStream } from '../services/apiService';
import { useData } from '../hooks/useContext';
import RiskMap from '../components/RiskMap';
import AlertBanner from '../components/AlertBanner';
import Navigation from '../components/Navigation';

function MetricCard({ label, value, color = 'primary' }) {
  return (
    <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
      <CardContent>
        <Typography variant="overline" color="text.secondary">{label}</Typography>
        <Typography variant="h4" color={`${color}.main`} sx={{ mt: 1, fontWeight: 700 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { updateSummary, updateAlerts, addAlert, alerts } = useData();
  const [summary, setSummary] = useState(null);
  const [regions, setRegions] = useState([]);
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const [summaryRes, mapRes, txRes, alertsRes] = await Promise.all([
          getDashboardSummary(),
          getRiskMapRegions(),
          getRecentTransactions(),
          getAlerts(),
        ]);

        if (isMounted) {
          setSummary(summaryRes.data || {});
          setRegions(mapRes.data || []);
          setTxns(txRes.data || []);
          updateSummary(summaryRes.data);
          updateAlerts(alertsRes.data || []);
        }
      } catch (err) {
        if (isMounted) setError('Unable to load dashboard data.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    const refreshTimer = window.setInterval(load, 30000);

    // Setup event stream
    const unsubscribe = setupEventStream((event) => {
      if (event.kind === 'disbursal' || event.kind === 'monitor') {
        const region = event.region || event.site?.name || event.risk?.detail?.region || event.location?.region || 'Unknown region';
        const message = event.risk?.advice || event.risk?.detail?.advice || event.decision?.reason || event.category || 'Event received';
        addAlert({
          id: Date.now(),
          region,
          severity: Math.ceil((event.score || 50) / 20),
          score: event.score || event.risk?.risk_score || null,
          category: event.category || event.risk?.risk_category || event.risk?.detail?.risk_category || null,
          message,
          timestamp: new Date().toISOString(),
          type: event.kind,
        });
        setTxns((current) => [{ region, amount: event.amount, status: 'confirmed' }, ...current].slice(0, 10));
      }
    });

    return () => {
      isMounted = false;
      window.clearInterval(refreshTimer);
      if (unsubscribe) unsubscribe();
    };
  }, [updateSummary, updateAlerts, addAlert]);

  const cards = useMemo(() => {
    if (!summary) return [];
    return [
      { label: 'Overall Risk Score', value: `${summary.overallRiskScore ?? 0}/100`, color: 'warning' },
      { label: 'Active Alerts', value: alerts?.length || 0, color: 'error' },
      { label: 'Pending Aid', value: summary.pendingAid ?? 0, color: 'secondary' },
      { label: 'Funds Disbursed', value: `₹${((summary.totalDisbursed ?? 0) / 1000000).toFixed(2)}M`, color: 'success' },
    ];
  }, [summary, alerts]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
      <Navigation />
      <AlertBanner alerts={alerts} />

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {cards.map((card) => (
            <Grid item xs={12} sm={6} md={3} key={card.label}>
              <MetricCard {...card} />
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Live Risk Map</Typography>
                <RiskMap regions={regions} loading={false} />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Recent Transactions</Typography>
                <Stack spacing={2}>
                  {txns && txns.length > 0 ? (
                    txns.slice(0, 5).map((tx, idx) => (
                      <Box key={idx} sx={{ p: 1.5, backgroundColor: '#08111d', borderRadius: 1 }}>
                        <Typography variant="body2" color="text.secondary">{tx.region || 'Unknown region'}</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#4fd1c5' }}>
                          ₹{Number(tx.amount || 0).toLocaleString('en-IN')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">{tx.status || 'Confirmed'}</Typography>
                      </Box>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                      No transactions yet
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
