import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, Alert } from '@mui/material';
import Input from '../common/Input';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

function Profile({ onMessage }) {
  const { user, login } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
  });

  useEffect(() => {
    api.get('/users/me').then(res => {
      setFormData({
        firstName: res.data.firstName,
        lastName: res.data.lastName,
        phone: res.data.phone,
      });
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/users/me', formData);
      login({ ...user, ...res.data });
      onMessage && onMessage({ type: 'success', text: 'Profil został zaktualizowany' });
    } catch (err) {
      onMessage && onMessage({ type: 'error', text: err.response?.data?.message || 'Błąd aktualizacji' });
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>Dane osobowe</Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Input
                label="Imię"
                name="firstName"
                value={formData.firstName}
                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Input
                label="Nazwisko"
                name="lastName"
                value={formData.lastName}
                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <Input
                label="Telefon"
                name="phone"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </Grid>
          </Grid>
          <Button type="submit" variant="contained" sx={{ mt: 2 }}>
            Zapisz zmiany
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default Profile;
