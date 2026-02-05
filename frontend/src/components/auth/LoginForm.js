import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography, Alert, Card, CardContent } from '@mui/material';
import Input from '../common/Input';
import Button from '../common/Button';

function LoginForm({ onSubmit, loading = false, error = null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ email, password });
  };

  return (
    <Card>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom textAlign="center">Logowanie</Typography>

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
          <Input
            label="Hasło"
            name="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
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
            Zaloguj się
          </Button>
        </form>

        <Typography textAlign="center" sx={{ mt: 3 }}>
          Nie masz konta? <Link to="/register">Zarejestruj się</Link>
        </Typography>
      </CardContent>
    </Card>
  );
}

export default LoginForm;
