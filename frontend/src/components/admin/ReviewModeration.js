import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Rating, IconButton, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert
} from '@mui/material';
import { Delete, Reply } from '@mui/icons-material';
import api from '../../services/api';

function ReviewModeration() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0 });
  const [message, setMessage] = useState(null);
  const [responseDialog, setResponseDialog] = useState({ open: false, reviewId: null });
  const [responseText, setResponseText] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });

  const fetchData = () => {
    api.get('/reviews').then(res => setReviews(res.data)).catch(() => {});
    api.get('/reviews/stats').then(res => setStats(res.data)).catch(() => {});
  };

  useEffect(() => { fetchData(); }, []);

  const handleResponse = async () => {
    try {
      await api.put(`/reviews/${responseDialog.reviewId}/response`, { adminResponse: responseText });
      setResponseDialog({ open: false, reviewId: null });
      setResponseText('');
      fetchData();
      setMessage({ type: 'success', text: 'Odpowiedź została dodana' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Błąd dodawania odpowiedzi' });
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/reviews/${deleteDialog.id}`);
      setDeleteDialog({ open: false, id: null });
      fetchData();
      setMessage({ type: 'success', text: 'Opinia została usunięta' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Błąd usuwania opinii' });
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Moderacja opinii</Typography>

      {message && <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Card sx={{ mb: 4, p: 2, textAlign: 'center' }}>
        <Typography variant="h3" color="primary">{stats.averageRating.toFixed(1)}</Typography>
        <Rating value={stats.averageRating} precision={0.1} readOnly size="large" />
        <Typography color="text.secondary">{stats.totalReviews} opinii</Typography>
      </Card>

      <Grid container spacing={3}>
        {reviews.map(review => (
          <Grid item xs={12} md={6} key={review.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="subtitle1">
                      {review.user?.firstName} {review.user?.lastName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(review.createdAt).toLocaleDateString('pl-PL')}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Rating value={review.rating} readOnly size="small" />
                    <IconButton size="small" onClick={() => {
                      setResponseDialog({ open: true, reviewId: review.id });
                      setResponseText(review.adminResponse || '');
                    }}>
                      <Reply />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteDialog({ open: true, id: review.id })}>
                      <Delete />
                    </IconButton>
                  </Box>
                </Box>

                <Typography variant="body2" sx={{ mt: 2 }}>{review.comment}</Typography>

                {review.adminResponse && (
                  <Box sx={{ mt: 2, pl: 2, borderLeft: 3, borderColor: 'primary.main' }}>
                    <Typography variant="caption" color="primary">Twoja odpowiedź:</Typography>
                    <Typography variant="body2">{review.adminResponse}</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {reviews.length === 0 && (
        <Typography textAlign="center" color="text.secondary" sx={{ py: 4 }}>
          Brak opinii do moderacji
        </Typography>
      )}

      <Dialog open={responseDialog.open} onClose={() => setResponseDialog({ open: false, reviewId: null })} maxWidth="sm" fullWidth>
        <DialogTitle>Odpowiedz na opinię</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth multiline rows={4} label="Twoja odpowiedź"
            value={responseText} onChange={e => setResponseText(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResponseDialog({ open: false, reviewId: null })}>Anuluj</Button>
          <Button variant="contained" onClick={handleResponse}>Zapisz</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Potwierdzenie usunięcia</DialogTitle>
        <DialogContent>
          <Typography>Czy na pewno chcesz usunąć tę opinię?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Anuluj</Button>
          <Button color="error" onClick={handleDelete}>Usuń</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ReviewModeration;
