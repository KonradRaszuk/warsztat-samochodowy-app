import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, Rating } from '@mui/material';
import ReviewList from '../components/reviews/ReviewList';
import api from '../services/api';

function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reviews'),
      api.get('/reviews/stats')
    ]).then(([reviewsRes, statsRes]) => {
      setReviews(reviewsRes.data);
      setStats(statsRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <Box>
      <Typography variant="h3" component="h1" gutterBottom textAlign="center">
        Opinie klientów
      </Typography>

      <Card sx={{ mb: 4, p: 3, textAlign: 'center' }}>
        <Typography variant="h2" color="primary">{stats.averageRating.toFixed(1)}</Typography>
        <Rating value={stats.averageRating} precision={0.1} readOnly size="large" />
        <Typography color="text.secondary">{stats.totalReviews} opinii</Typography>
      </Card>

      <ReviewList reviews={reviews} loading={loading} />
    </Box>
  );
}

export default ReviewsPage;
