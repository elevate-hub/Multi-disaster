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
  Grid,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../hooks/useContext';
import Navigation from '../components/Navigation';

export default function Reports() {
  const { role } = useAuth();
  const [loading, setLoading] = useState(false);
  const [reports] = useState([]);

  if (role !== 'NGO Administrator' && role !== 'System Administrator') {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navigation />
        <Container maxWidth="lg" sx={{ py: 3 }}>
          <Alert severity="error">
            You don't have permission to view reports. Only NGO Administrators can access this section.
          </Alert>
        </Container>
      </Box>
    );
  }

  const handleDownload = (report) => {
    alert(`Downloading ${report.title}... (PDF generation would happen here)`);
  };

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Report generated successfully! Check the Reports section.');
    }, 2000);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
      <Navigation />
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
          Aid Distribution Reports
        </Typography>

        <Grid container spacing={3}>
          {/* Generate New Report */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Generate New Report
                </Typography>
                <Stack spacing={2}>
                  <Typography variant="body2" color="text.secondary">
                    Create a comprehensive report on aid distribution, fund allocation, and disaster response metrics.
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={handleGenerate}
                    disabled={loading}
                    fullWidth
                    sx={{
                      background: 'linear-gradient(135deg, #4fd1c5 0%, #7c3aed 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #34c7b9 0%, #6b2fb8 100%)',
                      },
                    }}
                  >
                    {loading ? 'Generating...' : 'Generate PDF Report'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Report Stats */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Summary Statistics
                </Typography>
                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total Reports Generated
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#4fd1c5', fontWeight: 600 }}>
                      {reports.length}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total Funds Reported
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#34d399', fontWeight: 600 }}>
                      ₹0
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Report List */}
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Recent Reports
            </Typography>
            <Stack spacing={2}>
              {reports.length > 0 ? reports.map((report) => (
                <Card
                  key={report.id}
                  sx={{
                    background: 'linear-gradient(135deg, #1a2744 0%, #111c2e 100%)',
                    transition: 'all 0.3s ease',
                    '&:hover': { boxShadow: 4 },
                  }}
                >
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {report.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {report.regions}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                          Generated: {new Date(report.date).toLocaleDateString('en-IN')}
                        </Typography>
                      </Box>
                      <Stack alignItems="flex-end" spacing={1}>
                        <Typography variant="body2" sx={{ color: '#34d399', fontWeight: 600 }}>
                          ₹{(report.amount / 1000000).toFixed(2)}M
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleDownload(report)}
                        >
                          Download
                        </Button>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              )) : (
                <Typography color="text.secondary">No reports available</Typography>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
