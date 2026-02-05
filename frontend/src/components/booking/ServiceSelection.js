import React from 'react';
import { Box, Typography, Grid, FormControlLabel, Checkbox, TextField } from '@mui/material';

function ServiceSelection({
  services,
  selectedServices,
  onServiceToggle,
  customProblem,
  onCustomProblemChange
}) {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>Wybierz usługi</Typography>
      <Grid container spacing={2}>
        {services.map(service => (
          <Grid item xs={12} sm={6} key={service.id}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedServices.some(s => s.id === service.id)}
                  onChange={() => onServiceToggle(service)}
                />
              }
              label={
                <Box>
                  <Typography>{service.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {service.priceMin}-{service.priceMax} PLN | {service.durationMinutes} min
                  </Typography>
                </Box>
              }
            />
          </Grid>
        ))}
      </Grid>
      <TextField
        fullWidth
        multiline
        rows={3}
        label="Opisz własny problem (opcjonalnie)"
        value={customProblem}
        onChange={e => onCustomProblemChange(e.target.value)}
        sx={{ mt: 3 }}
        id="customProblem"
        inputProps={{ 'aria-describedby': 'customProblem-helper' }}
        FormHelperTextProps={{ id: 'customProblem-helper' }}
      />
    </Box>
  );
}

export default ServiceSelection;
