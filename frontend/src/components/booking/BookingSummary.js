import React from 'react';
import { Box, Typography, Grid, FormControlLabel, Checkbox, Alert } from '@mui/material';

function BookingSummary({
  selectedServices,
  customProblem,
  carData,
  selectedDate,
  selectedTime,
  totalPriceMin,
  totalPriceMax,
  totalDuration,
  confirmData,
  confirmTerms,
  onConfirmDataChange,
  onConfirmTermsChange,
  isAuthenticated
}) {
  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>Podsumowanie rezerwacji</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle2">Usługi:</Typography>
          {selectedServices.map(s => <Typography key={s.id}>- {s.name}</Typography>)}
          {customProblem && <Typography>- Własny problem: {customProblem}</Typography>}
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle2">Pojazd:</Typography>
          <Typography>{carData.carBrand} {carData.carModel} ({carData.carYear})</Typography>
          <Typography>Nr rej.: {carData.carRegistration}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle2">Termin:</Typography>
          <Typography>{formatDate(selectedDate)} o {selectedTime}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle2">Szacowany koszt:</Typography>
          <Typography>{totalPriceMin} - {totalPriceMax} PLN</Typography>
          <Typography variant="caption" color="text.secondary">
            Czas: ok. {totalDuration || 60} min
          </Typography>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={confirmData}
              onChange={e => onConfirmDataChange(e.target.checked)}
            />
          }
          label="Potwierdzam poprawność wprowadzonych danych"
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={confirmTerms}
              onChange={e => onConfirmTermsChange(e.target.checked)}
            />
          }
          label="Akceptuję regulamin serwisu"
        />
      </Box>

      {!isAuthenticated && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Aby dokończyć rezerwację, musisz się zalogować.
        </Alert>
      )}
    </Box>
  );
}

export default BookingSummary;
