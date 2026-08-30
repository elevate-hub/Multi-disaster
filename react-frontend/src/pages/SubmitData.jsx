import React, { useState } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  TextField,
  Button,
  Stack,
  Typography,
  Alert,
  Grid,
  CircularProgress,
} from '@mui/material';
import { submitAllData, submitFloodData } from '../services/apiService';
import { useAuth } from '../hooks/useContext';
import Navigation from '../components/Navigation';

export default function SubmitData() {
  const { role } = useAuth();
  const [formData, setFormData] = useState({
    region: '',
    latitude: '',
    longitude: '',
    month: '',
    rainfall_jun: '',
    rainfall_jul: '',
    rainfall_aug: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [result, setResult] = useState(null);

  if (role !== 'Disaster Management Officer' && role !== 'System Administrator') {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navigation />
        <Container maxWidth="lg" sx={{ py: 3 }}>
          <Alert severity="error">
            You don't have permission to submit data. Only Disaster Management Officers can submit observations.
          </Alert>
        </Container>
      </Box>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        region: formData.region,
        lat: parseFloat(formData.latitude),
        lon: parseFloat(formData.longitude),
        month: parseInt(formData.month),
        rainfall: {
          JUN: parseFloat(formData.rainfall_jun),
          JUL: parseFloat(formData.rainfall_jul),
          AUG: parseFloat(formData.rainfall_aug),
        },
      };

      const res = await submitAllData(payload);
      setSuccess('Data submitted successfully!');
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'Failed to submit data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
      <Navigation />
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
          Submit Field Observations
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Observation Data
                </Typography>

                <form onSubmit={handleSubmit}>
                  <Stack spacing={2}>
                    <TextField
                      label="Region Name"
                      name="region"
                      value={formData.region}
                      onChange={handleChange}
                      fullWidth
                      variant="outlined"
                    />

                    <TextField
                      label="Latitude"
                      name="latitude"
                      value={formData.latitude}
                      onChange={handleChange}
                      fullWidth
                      type="number"
                      inputProps={{ step: '0.0001' }}
                    />

                    <TextField
                      label="Longitude"
                      name="longitude"
                      value={formData.longitude}
                      onChange={handleChange}
                      fullWidth
                      type="number"
                      inputProps={{ step: '0.0001' }}
                    />

                    <TextField
                      label="Month (1-12)"
                      name="month"
                      value={formData.month}
                      onChange={handleChange}
                      fullWidth
                      type="number"
                      inputProps={{ min: '1', max: '12' }}
                    />

                    <Typography variant="subtitle2" sx={{ mt: 2, fontWeight: 600 }}>
                      Rainfall Data (mm)
                    </Typography>

                    <TextField
                      label="June Rainfall"
                      name="rainfall_jun"
                      value={formData.rainfall_jun}
                      onChange={handleChange}
                      fullWidth
                      type="number"
                    />

                    <TextField
                      label="July Rainfall"
                      name="rainfall_jul"
                      value={formData.rainfall_jul}
                      onChange={handleChange}
                      fullWidth
                      type="number"
                    />

                    <TextField
                      label="August Rainfall"
                      name="rainfall_aug"
                      value={formData.rainfall_aug}
                      onChange={handleChange}
                      fullWidth
                      type="number"
                    />

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={loading}
                      sx={{
                        mt: 2,
                        background: 'linear-gradient(135deg, #4fd1c5 0%, #7c3aed 100%)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #34c7b9 0%, #6b2fb8 100%)',
                        },
                      }}
                    >
                      {loading ? 'Submitting...' : 'Submit Observation'}
                    </Button>
                  </Stack>
                </form>
              </CardContent>
            </Card>
          </Grid>

          {result && (
            <Grid item xs={12} md={6}>
              <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Assessment Result
                  </Typography>
                  <Stack spacing={2}>
                    {result.report && (
                      <>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Overall Risk Score
                          </Typography>
                          <Typography variant="h6" sx={{ color: '#f59e0b', fontWeight: 600 }}>
                            {result.report.overall_regional_risk_index}/100
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Risk Category
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {result.report.overall_regional_risk_category}
                          </Typography>
                        </Box>
                      </>
                    )}
                    {result.allocation && (
                      <Box sx={{ pt: 2, borderTop: '1px solid #1a2744' }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Allocation Decision
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#34d399' }}>
                          {result.allocation.decision?.status || 'Pending'}
                        </Typography>
                        {result.allocation.decision?.amount && (
                          <Typography variant="body2">
                            Amount: ₹{result.allocation.decision.amount.toLocaleString('en-IN')}
                          </Typography>
                        )}
                      </Box>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
}
