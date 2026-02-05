import React, { useState } from 'react';
import { Box, Typography, Tabs, Tab, Alert } from '@mui/material';
import Profile from '../components/user/Profile';
import BookingHistory from '../components/user/BookingHistory';
import Settings from '../components/user/Settings';

function ProfilePage() {
  const [tab, setTab] = useState(0);
  const [message, setMessage] = useState({ type: null, text: '' });

  const handleMessage = (msg) => {
    setMessage(msg);
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom>Mój profil</Typography>

      {message.text && (
        <Alert
          severity={message.type}
          sx={{ mb: 2 }}
          onClose={() => setMessage({ type: null, text: '' })}
        >
          {message.text}
        </Alert>
      )}

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Moje dane" />
        <Tab label="Historia rezerwacji" />
        <Tab label="Ustawienia" />
      </Tabs>

      {tab === 0 && <Profile onMessage={handleMessage} />}
      {tab === 1 && <BookingHistory onMessage={handleMessage} />}
      {tab === 2 && <Settings onMessage={handleMessage} />}
    </Box>
  );
}

export default ProfilePage;
