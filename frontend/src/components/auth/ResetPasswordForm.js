import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography, Alert, Card, CardContent } from '@mui/material';
import Input from '../common/Input';
import Button from '../common/Button';

function ResetPasswordForm({ onSubmit, loading = false, error = null, success = false }) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ email });
  };

  if (success) {
    return (
      <Card>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" color="success.main" gutterBottom>
            Email wysłany!
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Sprawdź swoją skrzynkę pocztową i postępuj zgodnie z instrukcjami.
          </Typography>
          <Link to="/login">Powrót do logowania</Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom textAlign="center">
          Resetowanie hasła
        </Typography>
        <Typography color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
          Podaj adres email powiązany z Twoim kontem
        </Typography>

        {error && <Alert severity="error" role="alert" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <Input
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            margin="normal"
          />
          <Button
            type="submit"
            fullWidth
            size="large"
            loading={loading}
            sx={{ mt: 3 }}
          >
            Wyślij link resetujący
          </Button>
        </form>

        <Typography textAlign="center" sx={{ mt: 3 }}>
          <Link to="/login">Powrót do logowania</Link>
        </Typography>
      </CardContent>
    </Card>
  );
}

export default ResetPasswordForm;
