import React from 'react';
import { Grid, Typography, CircularProgress, Box, Alert } from '@mui/material';
import ReviewCard from './ReviewCard';

function ReviewList({ reviews, loading = false, error = null }) {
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

  if (reviews.length === 0) {
    return (
      <Alert severity="info">
        Brak opinii. Bądź pierwszy i podziel się swoją opinią!
      </Alert>
    );
  }

  return (
    <Grid container spacing={3}>
      {reviews.map((review) => (
        <Grid item xs={12} md={6} key={review.id}>
          <ReviewCard review={review} />
        </Grid>
      ))}
    </Grid>
  );
}

export default ReviewList;
