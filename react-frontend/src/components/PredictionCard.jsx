import React from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack, LinearProgress, Grid } from '@mui/material';

export default function PredictionCard({ prediction }) {
  if (!prediction) {
    return null;
  }

  const severityColor = prediction.severity >= 4 ? 'error' : prediction.severity >= 3 ? 'warning' : 'success';
  const severityLabel = ['Low', 'Low-Medium', 'Medium', 'High', 'Critical'][prediction.severity - 1] || 'Unknown';

  return (
    <Card sx={{ height: '100%', transition: 'all 0.3s ease', '&:hover': { boxShadow: 6 } }}>
      <CardContent>
        <Stack spacing={2}>
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {prediction.region || 'Unknown Region'}
              </Typography>
              <Chip label={severityLabel} color={severityColor} size="small" />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {prediction.hazard} | Lat: {prediction.lat?.toFixed(2)}, Lon: {prediction.lon?.toFixed(2)}
            </Typography>
          </Box>

          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Risk Score</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#f59e0b' }}>
                {prediction.riskScore}/100
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={prediction.riskScore}
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: '#1a2744',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  backgroundColor:
                    prediction.riskScore > 70 ? '#ef4444' : prediction.riskScore > 50 ? '#f59e0b' : '#22c55e',
                },
              }}
            />
          </Box>

          <Grid container spacing={1}>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Probability
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {(prediction.probability * 100).toFixed(1)}%
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Est. Damage
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                ₹{(prediction.estimatedDamage / 1000000).toFixed(1)}M
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Population at Risk
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {(prediction.affectedPopulation / 1000).toFixed(0)}K
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Confidence
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {prediction.confidence != null ? `${Math.round(prediction.confidence * 100)}%` : 'Unavailable'}
              </Typography>
            </Grid>
          </Grid>

          {prediction.shap && (
            <Box sx={{ pt: 1, borderTop: '1px solid #1a2744' }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: '#9fb3c8' }}>
                Feature Importance (SHAP)
              </Typography>
              <Box sx={{ mt: 1 }}>
                {Object.entries(prediction.shap).map(([key, value]) => (
                  <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption">{key}</Typography>
                    <Typography variant="caption" sx={{ color: '#4fd1c5' }}>
                      {(value * 100).toFixed(0)}%
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
