import React, { useEffect, useState } from 'react';
import { Box, Button, Card, CardContent, Stack, Typography, Alert, CircularProgress, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useContext';
import { connectWallet } from '../services/web3Service';

export default function LoginPage() {
  const navigate = useNavigate();
  const { connect, continueAsCitizen, role, loading, error: authError } = useAuth();
  const [error, setError] = useState(authError || '');

  const handleConnect = async () => {
    setError('');
    try {
      const result = await connectWallet();
      await connect(async () => result);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to connect wallet');
    }
  };

  useEffect(() => {
    if (role) {
      navigate('/dashboard');
    }
  }, [role, navigate]);

  const handleContinueAsCitizen = () => {
    continueAsCitizen();
    navigate('/dashboard');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(135deg, #08111d 0%, #111c2e 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Card sx={{ background: 'linear-gradient(135deg, #111c2e 0%, #1a2744 100%)' }}>
          <CardContent sx={{ p: 4 }}>
            <Stack spacing={3} alignItems="center">
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4fd1c5 0%, #7c3aed 100%)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                  🚨
                </Typography>
              </Box>

              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  DisasterAid Portal
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  AI-powered disaster risk estimation & blockchain-based aid distribution
                </Typography>
              </Box>

              {error && <Alert severity="error">{error}</Alert>}

              <Typography color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                Connect a wallet for blockchain features, or continue without one with Citizen access.
              </Typography>

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleConnect}
                disabled={loading}
                sx={{
                  py: 1.5,
                  background: 'linear-gradient(135deg, #4fd1c5 0%, #7c3aed 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #34c7b9 0%, #6b2fb8 100%)',
                  },
                }}
              >
                {loading ? 'Connecting...' : 'Connect MetaMask Wallet'}
              </Button>

              <Button variant="text" fullWidth onClick={handleContinueAsCitizen} disabled={loading}>
                Continue Without MetaMask
              </Button>

              <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', pt: 2 }}>
                💡 Tip: If you don't have MetaMask, you can still use the system as a Citizen with limited access.
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
