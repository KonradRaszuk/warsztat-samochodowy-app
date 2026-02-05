import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Button, Grid, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Rating
} from '@mui/material';
import { CalendarMonth, DirectionsCar } from '@mui/icons-material';
import api from '../../services/api';

const statusLabels = {
  pending: { label: 'Oczekuje', color: 'warning' },
  confirmed: { label: 'Potwierdzona', color: 'success' },
  cancelled: { label: 'Anulowana', color: 'error' },
  completed: { label: 'Zakończona', color: 'info' },
};

function BookingHistory({ onMessage }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialog, setCancelDialog] = useState({ open: false, id: null });
  const [reviewDialog, setReviewDialog] = useState({ open: false, bookingId: null });
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });

  const fetchBookings = () => {
    api.get('/bookings').then(res => {
      setBookings(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async () => {
    try {
      await api.delete(`/bookings/${cancelDialog.id}`);
      setCancelDialog({ open: false, id: null });
      fetchBookings();
      onMessage && onMessage({ type: 'success', text: 'Rezerwacja została anulowana' });
    } catch (err) {
      onMessage && onMessage({ type: 'error', text: err.response?.data?.message || 'Błąd anulowania' });
    }
  };

  const handleReview = async () => {
    if (reviewData.comment.length < 20) {
      onMessage && onMessage({ type: 'error', text: 'Komentarz musi mieć minimum 20 znaków' });
      return;
    }
    try {
      await api.post('/reviews', {
        bookingId: reviewDialog.bookingId,
        rating: reviewData.rating,
        comment: reviewData.comment,
      });
      setReviewDialog({ open: false, bookingId: null });
      setReviewData({ rating: 5, comment: '' });
      fetchBookings();
      onMessage && onMessage({ type: 'success', text: 'Dziękujemy za opinię!' });
    } catch (err) {
      onMessage && onMessage({ type: 'error', text: err.response?.data?.message || 'Błąd dodawania opinii' });
    }
  };

  const canCancel = (booking) => {
    if (booking.status !== 'confirmed' && booking.status !== 'pending') return false;
    const bookingTime = new Date(`${booking.bookingDate}T${booking.bookingTime}`);
    const hoursUntil = (bookingTime - new Date()) / (1000 * 60 * 60);
    return hoursUntil >= 24;
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>;
  }

  if (bookings.length === 0) {
    return (
      <Typography textAlign="center" color="text.secondary" sx={{ py: 4 }}>
        Nie masz jeszcze żadnych rezerwacji
      </Typography>
    );
  }

  return (
    <Box>
      <Grid container spacing={3}>
        {bookings.map(booking => (
          <Grid item xs={12} md={6} key={booking.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarMonth color="primary" />
                    <Typography variant="h6">
                      {new Date(booking.bookingDate).toLocaleDateString('pl-PL')} o {booking.bookingTime.slice(0, 5)}
                    </Typography>
                  </Box>
                  <Chip
                    label={statusLabels[booking.status]?.label}
                    color={statusLabels[booking.status]?.color}
                    size="small"
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <DirectionsCar />
                  <Typography>{booking.carBrand} {booking.carModel} ({booking.carYear})</Typography>
                </Box>
                <Typography variant="subtitle2">Usługi:</Typography>
                <Box sx={{ mb: 2 }}>
                  {booking.bookingServices?.map(bs => (
                    <Chip key={bs.id} label={bs.service?.name} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                  {booking.customProblem && <Typography variant="body2" color="text.secondary">{booking.customProblem}</Typography>}
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {canCancel(booking) && (
                    <Button size="small" color="error" onClick={() => setCancelDialog({ open: true, id: booking.id })}>
                      Anuluj
                    </Button>
                  )}
                  {booking.status === 'completed' && !booking.review && (
                    <Button size="small" color="primary" onClick={() => setReviewDialog({ open: true, bookingId: booking.id })}>
                      Dodaj opinię
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={cancelDialog.open} onClose={() => setCancelDialog({ open: false, id: null })}>
        <DialogTitle>Anulowanie rezerwacji</DialogTitle>
        <DialogContent>
          <Typography>Czy na pewno chcesz anulować tę rezerwację?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog({ open: false, id: null })}>Nie</Button>
          <Button color="error" onClick={handleCancel}>Tak, anuluj</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={reviewDialog.open} onClose={() => setReviewDialog({ open: false, bookingId: null })} maxWidth="sm" fullWidth>
        <DialogTitle>Dodaj opinię</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 2 }}>
            <Typography>Ocena:</Typography>
            <Rating value={reviewData.rating} onChange={(e, v) => setReviewData({ ...reviewData, rating: v })} />
          </Box>
          <TextField
            fullWidth multiline rows={4} label="Komentarz (min. 20 znaków)"
            value={reviewData.comment}
            onChange={e => setReviewData({ ...reviewData, comment: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog({ open: false, bookingId: null })}>Anuluj</Button>
          <Button variant="contained" onClick={handleReview}>Dodaj opinię</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default BookingHistory;
