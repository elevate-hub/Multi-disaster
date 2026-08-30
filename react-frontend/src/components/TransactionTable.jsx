import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TextField,
  Box,
  Stack,
  Chip,
  Typography,
  CircularProgress,
} from '@mui/material';

export default function TransactionTable({ transactions = [], loading = false }) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredTransactions = transactions.filter(
    (tx) =>
      (tx.region && tx.region.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tx.hash && tx.hash.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tx.hazard && tx.hazard.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const paginatedTransactions = filteredTransactions.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', p: 4 }}>
        <Typography color="text.secondary">No transactions found</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search by region, hash, or hazard type..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(0);
          }}
          variant="outlined"
        />
      </Box>

      <TableContainer component={Paper} sx={{ backgroundColor: '#111c2e' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#08111d' }}>
              <TableCell sx={{ fontWeight: 600, color: '#4fd1c5' }}>Transaction Hash</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#4fd1c5' }}>Region</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#4fd1c5' }}>Hazard Type</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, color: '#4fd1c5' }}>
                Amount (₹)
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#4fd1c5' }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, color: '#4fd1c5' }}>
                Confirmations
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#4fd1c5' }}>Timestamp</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTransactions.map((tx, idx) => (
              <TableRow key={idx} sx={{ '&:hover': { backgroundColor: '#1a2744' } }}>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                  {tx.hash?.slice(0, 12)}...{tx.hash?.slice(-10)}
                </TableCell>
                <TableCell>{tx.region || 'N/A'}</TableCell>
                <TableCell>{tx.hazard || 'N/A'}</TableCell>
                <TableCell align="right">
                  <Typography sx={{ fontWeight: 600 }}>
                    {typeof tx.amount === 'number' ? tx.amount.toLocaleString('en-IN') : '0'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={tx.status || 'Unknown'} color={getStatusColor(tx.status)} size="small" />
                </TableCell>
                <TableCell align="right">{tx.confirmations || 0}</TableCell>
                <TableCell sx={{ fontSize: '0.85rem' }}>
                  {tx.timestamp
                    ? new Date(tx.timestamp).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'N/A'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={filteredTransactions.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          backgroundColor: '#111c2e',
          '& .MuiTablePagination-root': {
            color: '#9fb3c8',
          },
        }}
      />
    </Box>
  );
}
