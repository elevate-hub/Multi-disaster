import React, { useState } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Stack,
  Alert,
  Button,
  TextField,
  Grid,
} from '@mui/material';
import { useAuth } from '../hooks/useContext';
import Navigation from '../components/Navigation';

export default function Admin() {
  const { role } = useAuth();
  const [timeLock, setTimeLock] = useState(0);
  const [parameters, setParameters] = useState({
    riskThreshold: '',
    baseAllocation: '',
    durationCoefficient: '',
  });

  if (role !== 'System Administrator') {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navigation />
        <Container maxWidth="lg" sx={{ py: 3 }}>
          <Alert severity="error">
            Admin access restricted. Only System Administrators can access this panel.
          </Alert>
        </Container>
      </Box>
    );
  }

  const handleParameterChange = (key, value) => {
    setParameters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleUpdateParameters = () => {
    setTimeLock(48);
    alert(
      `Parameters queued for update in 48 hours:\n- Risk Threshold: ${parameters.riskThreshold}\n- Base Allocation: ₹${parameters.baseAllocation.toLocaleString('en-IN')}`
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
      <Navigation />
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
          System Administration
        </Typography>

        <Grid container spacing={3}>
          {/* Contract Parameters */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Smart Contract Parameters
                </Typography>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Risk Threshold (Trigger Aid Disbursal)
                    </Typography>
                    <TextField
                      type="number"
                      value={parameters.riskThreshold}
                      onChange={(e) => handleParameterChange('riskThreshold', parseInt(e.target.value))}
                      fullWidth
                      inputProps={{ min: 1, max: 100 }}
                      endAdornment="/ 100"
                    />
                  </Box>

                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Base Allocation Amount (₹)
                    </Typography>
                    <TextField
                      type="number"
                      value={parameters.baseAllocation}
                      onChange={(e) => handleParameterChange('baseAllocation', parseInt(e.target.value))}
                      fullWidth
                    />
                  </Box>

                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Duration Coefficient
                    </Typography>
                    <TextField
                      type="number"
                      value={parameters.durationCoefficient}
                      onChange={(e) => handleParameterChange('durationCoefficient', parseFloat(e.target.value))}
                      fullWidth
                      inputProps={{ step: '0.1' }}
                    />
                  </Box>

                  <Button
                    variant="contained"
                    onClick={handleUpdateParameters}
                    disabled={timeLock > 0}
                    fullWidth
                    sx={{
                      background: 'linear-gradient(135deg, #7c3aed 0%, #d946ef 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #6b2fb8 0%, #c026d3 100%)',
                      },
                    }}
                  >
                    {timeLock > 0 ? `Timelock in Effect (${timeLock}h)` : 'Queue Parameter Update'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* System Status */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  System Status
                </Typography>

                <Stack spacing={2}>
                  <Box sx={{ p: 2, backgroundColor: '#08111d', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Contract Address
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontFamily: 'monospace', color: '#4fd1c5', display: 'block', mt: 0.5 }}
                    >
                      {import.meta.env.VITE_CONTRACT_ADDRESS || 'Contract address unavailable'}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, backgroundColor: '#08111d', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Network
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#34d399', fontWeight: 600, mt: 0.5 }}>
                      Polygon Mumbai (Testnet)
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, backgroundColor: '#08111d', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Total Registered Users
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                      Unavailable
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, backgroundColor: '#08111d', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Active Alerts
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#f59e0b', fontWeight: 600, mt: 0.5 }}>
                      Unavailable
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Audit Logs */}
          <Grid item xs={12}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Recent Admin Actions
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">
                    No admin actions available
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
