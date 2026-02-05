import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography, Alert, Card, CardContent, Grid } from '@mui/material';
import Input from '../common/Input';
import Button from '../common/Button';

function RegisterForm({ onSubmit, loading = false, error = null }) {
  const [formData, setFormData] = useState({
    email: '', password: '', confirmPassword: '',
    firstName: '', lastName: '', phone: ''
  });
  const [validationError, setValidationError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setValidationError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setValidationError('Hasła nie są identyczne');
      return;
    }

    if (formData.password.length < 8) {
      setValidationError('Hasło musi mieć minimum 8 znaków');
      return;
    }

    onSubmit({
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
    });
  };

  const displayError = validationError || error;

  return (
    <Card>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom textAlign="center">Rejestracja</Typography>

        {displayError && <Alert severity="error" role="alert" sx={{ mb: 2 }}>{displayError}</Alert>}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Input
                label="Imię"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Input
                label="Nazwisko"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Input
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Input
                label="Telefon"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Input
                label="Hasło"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                helperText="Minimum 8 znaków"
              />
            </Grid>
            <Grid item xs={12}>
              <Input
                label="Powtórz hasło"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </Grid>
          </Grid>

          <Button
            type="submit"
            fullWidth
            size="large"
            loading={loading}
            sx={{ mt: 3 }}
          >
            Zarejestruj się
          </Button>
        </form>

        <Typography textAlign="center" sx={{ mt: 3 }}>
          Masz już konto? <Link to="/login">Zaloguj się</Link>
        </Typography>
      </CardContent>
    </Card>
  );
}

export default RegisterForm;
