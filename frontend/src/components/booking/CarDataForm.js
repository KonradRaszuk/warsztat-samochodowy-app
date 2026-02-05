import React from 'react';
import { Box, Typography, Grid, TextField, Autocomplete } from '@mui/material';

const carBrands = [
  'Audi', 'BMW', 'Chevrolet', 'Citroen', 'Dacia', 'Fiat', 'Ford', 'Honda',
  'Hyundai', 'Kia', 'Mazda', 'Mercedes-Benz', 'Nissan', 'Opel', 'Peugeot',
  'Renault', 'Seat', 'Skoda', 'Suzuki', 'Toyota', 'Volkswagen', 'Volvo',
];

function CarDataForm({ carData, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...carData, [field]: value });
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>Dane pojazdu</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Autocomplete
            freeSolo
            options={carBrands}
            value={carData.carBrand}
            onInputChange={(e, value) => handleChange('carBrand', value)}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                label="Marka"
                id="carBrand"
                inputProps={{
                  ...params.inputProps,
                  'aria-describedby': 'carBrand-helper'
                }}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Model"
            value={carData.carModel}
            onChange={e => handleChange('carModel', e.target.value)}
            id="carModel"
            inputProps={{ 'aria-describedby': 'carModel-helper' }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Rok produkcji"
            type="number"
            value={carData.carYear}
            onChange={e => handleChange('carYear', e.target.value)}
            id="carYear"
            inputProps={{ 'aria-describedby': 'carYear-helper' }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Nr rejestracyjny"
            value={carData.carRegistration}
            onChange={e => handleChange('carRegistration', e.target.value)}
            id="carRegistration"
            inputProps={{ 'aria-describedby': 'carRegistration-helper' }}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

export default CarDataForm;
