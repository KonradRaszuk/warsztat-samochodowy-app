import React, { useState } from 'react';
import { Box, Typography, Alert } from '@mui/material';
import BookingHistory from '../components/user/BookingHistory';

function MyBookingsPage() {
  const [message, setMessage] = useState(null);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Moje rezerwacje</Typography>

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <BookingHistory onMessage={setMessage} />
    </Box>
  );
}

export default MyBookingsPage;
