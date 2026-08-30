import React, { useEffect, useState } from 'react';
import { Box, Container, Typography, Grid, CircularProgress, Alert, Button, Stack } from '@mui/material';
import { getPredictions } from '../services/apiService';
import { useData } from '../hooks/useContext';
import PredictionCard from '../components/PredictionCard';
import Navigation from '../components/Navigation';

export default function Predictions() {
  const { updatePredictions } = useData();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPredictions = async () => {
    setLoading(true);
    try {
      const res = await getPredictions();
      setData(res.data || []);
      updatePredictions(res.data || []);
    } catch (err) {
      setError('Failed to load predictions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPredictions();
  }, [updatePredictions]);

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
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Disaster Predictions</Typography>
          <Button
            variant="contained"
            onClick={loadPredictions}
            disabled={loading}
          >
            Refresh
          </Button>
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Grid container spacing={2}>
          {data && data.length > 0 ? (
            data.map((prediction, idx) => (
              <Grid item xs={12} md={6} lg={4} key={idx}>
                <PredictionCard prediction={prediction} />
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', p: 4 }}>
                <Typography color="text.secondary">No predictions available</Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
}
