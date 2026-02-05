import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardActions, Typography, Box, Chip, Button } from '@mui/material';
import { AccessTime, AttachMoney } from '@mui/icons-material';

function ServiceCard({ service, onBook }) {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" gutterBottom>{service.name}</Typography>
        {service.description && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {service.description}
          </Typography>
        )}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            icon={<AttachMoney />}
            label={`${service.priceMin} - ${service.priceMax} PLN`}
            color="primary"
            variant="outlined"
          />
          <Chip
            icon={<AccessTime />}
            label={`${service.durationMinutes} min`}
            variant="outlined"
          />
        </Box>
      </CardContent>
      <CardActions>
        <Button
          component={Link}
          to="/booking"
          size="small"
          color="primary"
          onClick={() => onBook && onBook(service)}
        >
          Zarezerwuj
        </Button>
      </CardActions>
    </Card>
  );
}

export default ServiceCard;
