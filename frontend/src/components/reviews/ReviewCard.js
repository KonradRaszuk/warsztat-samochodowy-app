import React from 'react';
import { Card, CardContent, Box, Typography, Avatar, Rating } from '@mui/material';
import { Person } from '@mui/icons-material';

function ReviewCard({ review }) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
            <Person />
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">
              {review.user?.firstName} {review.user?.lastName?.charAt(0)}.
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {new Date(review.createdAt).toLocaleDateString('pl-PL')}
            </Typography>
          </Box>
          <Rating value={review.rating} readOnly size="small" />
        </Box>

        <Typography variant="body2">{review.comment}</Typography>

        {review.adminResponse && (
          <Box sx={{ mt: 2, pl: 2, borderLeft: 3, borderColor: 'primary.main' }}>
            <Typography variant="caption" color="primary">Odpowiedź warsztatu:</Typography>
            <Typography variant="body2">{review.adminResponse}</Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export default ReviewCard;
