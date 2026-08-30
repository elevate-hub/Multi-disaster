import React, { useEffect, useState } from 'react';
import { Box, Container, Typography, CircularProgress, Alert, Button, Stack } from '@mui/material';
import { getTransactions } from '../services/apiService';
import { useData } from '../hooks/useContext';
import TransactionTable from '../components/TransactionTable';
import Navigation from '../components/Navigation';

export default function Transactions() {
  const { updateTransactions } = useData();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res = await getTransactions();
      setRows(res.data || []);
      updateTransactions(res.data || []);
    } catch (err) {
      setError('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [updateTransactions]);

  if (loading && rows.length === 0) {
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
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Blockchain Transactions</Typography>
          <Button
            variant="contained"
            onClick={loadTransactions}
            disabled={loading}
          >
            Refresh
          </Button>
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <TransactionTable transactions={rows} loading={false} />
      </Container>
    </Box>
  );
}
