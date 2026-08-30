import React, { useEffect, useState } from 'react';
import { Alert, Box, IconButton, Collapse, Stack, Typography, Chip } from '@mui/material';

export default function AlertBanner({ alerts = [] }) {
  const [visibleAlerts, setVisibleAlerts] = useState([]);

  useEffect(() => {
    setVisibleAlerts(alerts.slice(0, 3));
  }, [alerts]);

  const handleClose = (id) => {
    setVisibleAlerts((prev) => prev.filter((alert) => alert.id !== id));
  };

  const getSeverityColor = (severity) => {
    if (severity >= 4) return 'error';
    if (severity >= 3) return 'warning';
    return 'info';
  };

  if (!visibleAlerts || visibleAlerts.length === 0) {
    return null;
  }

  return (
    <Box sx={{ position: 'fixed', top: 80, right: 20, zIndex: 1300, maxWidth: 400 }}>
      <Stack spacing={1}>
        {visibleAlerts.map((alert) => (
          <Collapse key={alert.id} in={true}>
            <Alert
              severity={getSeverityColor(alert.severity)}
              sx={{
                mb: 1,
                boxShadow: 2,
                '& .MuiAlert-icon': {
                  mr: 1,
                },
              }}
              action={
                <IconButton size="small" color="inherit" onClick={() => handleClose(alert.id)}>
                  ×
                </IconButton>
              }
            >
              <Stack spacing={0.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <strong>{alert.region || 'Unknown region'}</strong>
                  <Chip
                    size="small"
                    label={`Severity ${alert.severity}/5`}
                    variant="outlined"
                    sx={{ height: 20 }}
                  />
                </Box>
                <Typography variant="caption" sx={{ display: 'block' }}>
                  {alert.message || alert.category || 'Event received'}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                  {new Date(alert.timestamp).toLocaleString('en-IN')}
                </Typography>
              </Stack>
            </Alert>
          </Collapse>
        ))}
      </Stack>
    </Box>
  );
}
