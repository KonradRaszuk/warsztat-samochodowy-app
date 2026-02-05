import React from 'react';
import { Grid, Typography, CircularProgress, Box, Alert } from '@mui/material';
import ServiceCard from './ServiceCard';

function ServiceList({ services, loading = false, error = null, onBookService }) {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (services.length === 0) {
    return (
      <Typography textAlign="center" color="text.secondary" sx={{ py: 4 }}>
        Brak dostępnych usług
      </Typography>
    );
  }

  return (
    <Grid container spacing={3}>
      {services.map((service) => (
        <Grid item xs={12} sm={6} md={4} key={service.id}>
          <ServiceCard service={service} onBook={onBookService} />
        </Grid>
      ))}
    </Grid>
  );
}

export default ServiceList;
