import React, { useState } from 'react';
import { Box, Typography, Rating, TextField, Button, Alert } from '@mui/material';

function ReviewForm({ onSubmit, loading = false, error = null }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [validationError, setValidationError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (comment.length < 20) {
      setValidationError('Komentarz musi mieć minimum 20 znaków');
      return;
    }

    setValidationError(null);
    onSubmit({ rating, comment });
  };

  const displayError = validationError || error;

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {displayError && <Alert severity="error" sx={{ mb: 2 }}>{displayError}</Alert>}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography>Ocena:</Typography>
        <Rating
          value={rating}
          onChange={(e, newValue) => setRating(newValue)}
          size="large"
        />
      </Box>

      <TextField
        fullWidth
        multiline
        rows={4}
        label="Komentarz (min. 20 znaków)"
        value={comment}
        onChange={e => {
          setComment(e.target.value);
          setValidationError(null);
        }}
        sx={{ mb: 2 }}
        id="reviewComment"
        inputProps={{ 'aria-describedby': 'reviewComment-helper' }}
        helperText={`${comment.length}/20 znaków minimum`}
        FormHelperTextProps={{ id: 'reviewComment-helper' }}
      />

      <Button
        type="submit"
        variant="contained"
        disabled={loading}
        fullWidth
      >
        {loading ? 'Wysyłanie...' : 'Dodaj opinię'}
      </Button>
    </Box>
  );
}

export default ReviewForm;
