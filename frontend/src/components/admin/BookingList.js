import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton, TextField, MenuItem, Select, FormControl, InputLabel,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Alert, Grid
} from '@mui/material';
import { Check, Close, Visibility } from '@mui/icons-material';
import api from '../../services/api';

const statusLabels = {
  pending: { label: 'Oczekuje', color: 'warning' },
  confirmed: { label: 'Potwierdzona', color: 'success' },
  cancelled: { label: 'Anulowana', color: 'error' },
  completed: { label: 'Zakończona', color: 'info' },
};

function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [filters, setFilters] = useState({ status: '', dateFrom: '', dateTo: '' });
  const [detailsDialog, setDetailsDialog] = useState({ open: false, booking: null });
  const [message, setMessage] = useState(null);

  const fetchBookings = () => {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.dateFrom) params.dateFrom = filters.dateFrom;
    if (filters.dateTo) params.dateTo = filters.dateTo;

    api.get('/bookings', { params }).then(res => setBookings(res.data)).catch(() => {});
  };

  useEffect(() => { fetchBookings(); }, [filters]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      fetchBookings();
      setMessage({ type: 'success', text: 'Status został zmieniony' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Błąd zmiany statusu' });
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Zarządzanie rezerwacjami</Typography>

      {message && <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Card sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select value={filters.status} label="Status" onChange={e => setFilters({...filters, status: e.target.value})}>
                <MenuItem value="">Wszystkie</MenuItem>
                <MenuItem value="pending">Oczekujące</MenuItem>
                <MenuItem value="confirmed">Potwierdzone</MenuItem>
                <MenuItem value="cancelled">Anulowane</MenuItem>
                <MenuItem value="completed">Zakończone</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" type="date" label="Data od" InputLabelProps={{ shrink: true }}
              value={filters.dateFrom} onChange={e => setFilters({...filters, dateFrom: e.target.value})} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" type="date" label="Data do" InputLabelProps={{ shrink: true }}
              value={filters.dateTo} onChange={e => setFilters({...filters, dateTo: e.target.value})} />
          </Grid>
        </Grid>
      </Card>

      <TableContainer component={Card}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Data</TableCell>
              <TableCell>Godzina</TableCell>
              <TableCell>Klient</TableCell>
              <TableCell>Pojazd</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Akcje</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookings.map(booking => (
              <TableRow key={booking.id}>
                <TableCell>{new Date(booking.bookingDate).toLocaleDateString('pl-PL')}</TableCell>
                <TableCell>{booking.bookingTime?.slice(0, 5)}</TableCell>
                <TableCell>{booking.user?.firstName} {booking.user?.lastName}</TableCell>
                <TableCell>{booking.carBrand} {booking.carModel}</TableCell>
                <TableCell>
                  <Chip label={statusLabels[booking.status]?.label} color={statusLabels[booking.status]?.color} size="small" />
                </TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => setDetailsDialog({ open: true, booking })}>
                    <Visibility />
                  </IconButton>
                  {booking.status === 'pending' && (
                    <>
                      <IconButton size="small" color="success" onClick={() => handleStatusChange(booking.id, 'confirmed')}>
                        <Check />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => handleStatusChange(booking.id, 'cancelled')}>
                        <Close />
                      </IconButton>
                    </>
                  )}
                  {booking.status === 'confirmed' && (
                    <IconButton size="small" color="info" onClick={() => handleStatusChange(booking.id, 'completed')}>
                      <Check />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {bookings.length === 0 && (
        <Typography textAlign="center" color="text.secondary" sx={{ py: 4 }}>
          Brak rezerwacji spełniających kryteria
        </Typography>
      )}

      <Dialog open={detailsDialog.open} onClose={() => setDetailsDialog({ open: false, booking: null })} maxWidth="sm" fullWidth>
        <DialogTitle>Szczegóły rezerwacji</DialogTitle>
        <DialogContent>
          {detailsDialog.booking && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Klient:</Typography>
                <Typography>{detailsDialog.booking.user?.firstName} {detailsDialog.booking.user?.lastName}</Typography>
                <Typography variant="body2" color="text.secondary">{detailsDialog.booking.user?.email}</Typography>
                <Typography variant="body2" color="text.secondary">{detailsDialog.booking.user?.phone}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Pojazd:</Typography>
                <Typography>{detailsDialog.booking.carBrand} {detailsDialog.booking.carModel}</Typography>
                <Typography variant="body2">Rok: {detailsDialog.booking.carYear}</Typography>
                <Typography variant="body2">Nr rej: {detailsDialog.booking.carRegistration}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Usługi:</Typography>
                {detailsDialog.booking.bookingServices?.map(bs => (
                  <Chip key={bs.id} label={bs.service?.name} size="small" sx={{ mr: 0.5 }} />
                ))}
              </Grid>
              {detailsDialog.booking.customProblem && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2">Opis problemu:</Typography>
                  <Typography variant="body2">{detailsDialog.booking.customProblem}</Typography>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialog({ open: false, booking: null })}>Zamknij</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default BookingList;
