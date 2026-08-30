import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Stack,
  Divider,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../hooks/useContext';

export default function Navigation() {
  const { account, role, disconnect } = useAuth();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', roles: ['Citizen', 'Disaster Management Officer', 'NGO Administrator', 'System Administrator'] },
    { label: 'Predictions', path: '/predictions', roles: ['Citizen', 'Disaster Management Officer', 'NGO Administrator', 'System Administrator'] },
    { label: 'Submit Data', path: '/submit-data', roles: ['Disaster Management Officer', 'System Administrator'] },
    { label: 'Transactions', path: '/transactions', roles: ['Citizen', 'Disaster Management Officer', 'NGO Administrator', 'System Administrator'] },
    { label: 'Reports', path: '/reports', roles: ['NGO Administrator', 'System Administrator'] },
    { label: 'Admin', path: '/admin', roles: ['System Administrator'] },
  ];

  const visibleItems = menuItems.filter((item) => item.roles.includes(role));

  const handleDisconnect = () => {
    disconnect();
    setDrawerOpen(false);
  };

  return (
    <>
      <AppBar position="sticky" sx={{ background: 'linear-gradient(135deg, #111c2e 0%, #08111d 100%)' }}>
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: 64 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={() => setDrawerOpen(true)}
              sx={{ mr: 2 }}
            >
              ☰
            </IconButton>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#4fd1c5' }}>
              🚨 DisasterAid
            </Typography>
          </Box>

          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" sx={{ color: '#9fb3c8' }}>
                {role}
              </Typography>
              {account && (
                <Typography variant="caption" sx={{ color: '#4fd1c5', fontFamily: 'monospace' }}>
                  {account.slice(0, 8)}...{account.slice(-6)}
                </Typography>
              )}
            </Box>
            <Button
              color="error"
              variant="outlined"
              size="small"
              startIcon={<LogoutIcon />}
              onClick={handleDisconnect}
            >
              Disconnect
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 250, pt: 2 }}>
          <Typography variant="h6" sx={{ px: 2, mb: 2, fontWeight: 700, color: '#4fd1c5' }}>
            Navigation
          </Typography>
          <Divider />

          <List>
            {visibleItems.map((item) => {
              return (
                <ListItem
                  button
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  onClick={() => setDrawerOpen(false)}
                >
                  <ListItemText primary={item.label} />
                </ListItem>
              );
            })}
          </List>

          <Divider sx={{ my: 2 }} />

          <List>
            <ListItem button onClick={handleDisconnect}>
              <ListItemText primary="Disconnect Wallet" />
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
}
