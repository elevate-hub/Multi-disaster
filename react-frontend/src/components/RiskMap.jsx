import React, { useEffect } from 'react';
import { Box, Card, CardContent, Typography, Chip, Stack, CircularProgress } from '@mui/material';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const riskColors = {
  1: '#22c55e',
  2: '#84cc16',
  3: '#f59e0b',
  4: '#f97316',
  5: '#ef4444',
};

function MapCenter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 5);
  }, [map, center]);
  return null;
}

export default function RiskMap({ regions, loading = false }) {
  const center = [22.5, 79.0]; // India center

  if (loading) {
    return (
      <Card>
        <CardContent sx={{ height: 440, display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ height: 440, borderRadius: 2, overflow: 'hidden' }}>
          <MapContainer center={center} zoom={5} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
            <MapCenter center={center} />
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            {regions &&
              regions.map((region) => (
                <CircleMarker
                  key={region.id}
                  center={[region.lat, region.lon]}
                  radius={Math.max(12, region.riskScore / 4)}
                  pathOptions={{
                    color: riskColors[region.severity || 1],
                    fillColor: riskColors[region.severity || 1],
                    fillOpacity: 0.6,
                    weight: 2,
                  }}
                >
                  <Tooltip>
                    <strong>{region.name}</strong>
                    <br />
                    Risk: {region.riskScore}/100 | {region.hazard}
                  </Tooltip>
                  <Popup>
                    <Box>
                      <strong>{region.name}</strong>
                      <br />
                      Risk Score: {region.riskScore}/100
                      <br />
                      Severity: {region.severity}/5
                      <br />
                      Hazard: {region.hazard}
                    </Box>
                  </Popup>
                </CircleMarker>
              ))}
          </MapContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
