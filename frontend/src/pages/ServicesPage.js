import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import ServiceList from '../components/services/ServiceList';
import api from '../services/api';

function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/services')
      .then(res => {
        setServices(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError('Nie udało się pobrać listy usług');
        setLoading(false);
      });
  }, []);

  return (
    <Box>
      <Typography variant="h3" component="h1" gutterBottom textAlign="center">
        Cennik usług
      </Typography>
      <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
        Ceny orientacyjne - ostateczna wycena po diagnostyce
      </Typography>

      <ServiceList services={services} loading={loading} error={error} />
    </Box>
  );
}

export default ServicesPage;
