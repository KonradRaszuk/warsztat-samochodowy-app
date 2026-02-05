import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Button, Grid, Card, CardContent, Rating, Link as MuiLink
} from '@mui/material';
import { CalendarMonth, Build, Star, Speed, Phone, Email } from '@mui/icons-material';
import api from '../services/api';

function HomePage() {
  const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0 });
  const [openingHours, setOpeningHours] = useState([]);

  useEffect(() => {
    api.get('/reviews/stats').then(res => setStats(res.data)).catch(() => {});
    api.get('/workshop/settings').then(res => setOpeningHours(res.data)).catch(() => {});
  }, []);

  const dayNames = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];

  const formatOpeningHours = () => {
    if (!openingHours.length) return null;
    const sortedHours = [...openingHours].sort((a, b) => a.dayOfWeek - b.dayOfWeek);
    return sortedHours.map(day => ({
      name: dayNames[day.dayOfWeek],
      hours: day.isOpen ? `${day.openingTime?.slice(0,5)} - ${day.closingTime?.slice(0,5)}` : 'Zamknięte'
    }));
  };

  const features = [
    { icon: <CalendarMonth sx={{ fontSize: 48 }} />, title: 'Rezerwacja online', desc: 'Zarezerwuj wizytę 24/7 bez dzwonienia' },
    { icon: <Build sx={{ fontSize: 48 }} />, title: 'Szeroki zakres usług', desc: 'Od wymiany oleju po kompleksowe naprawy' },
    { icon: <Star sx={{ fontSize: 48 }} />, title: 'Wysoka jakość', desc: 'Doświadczeni mechanicy i oryginalne części' },
    { icon: <Speed sx={{ fontSize: 48 }} />, title: 'Szybka realizacja', desc: 'Terminowe wykonanie usług' },
  ];

  return (
    <Box>
      <Box sx={{ textAlign: 'center', py: 8, background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', borderRadius: 4, mb: 6 }}>
        <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          Warsztat Samochodowy
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ mb: 4 }}>
          Profesjonalny serwis z rezerwacją online
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Button component={Link} to="/booking" variant="contained" size="large" startIcon={<CalendarMonth />}>
            Zarezerwuj wizytę
          </Button>
          <Button component={Link} to="/services" variant="outlined" size="large">
            Zobacz cennik
          </Button>
        </Box>

        {stats.totalReviews > 0 && (
          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
            <Rating value={stats.averageRating} precision={0.1} readOnly />
            <Typography variant="body1">
              {stats.averageRating.toFixed(1)} ({stats.totalReviews} opinii)
            </Typography>
          </Box>
        )}
      </Box>

      <Typography variant="h4" textAlign="center" gutterBottom sx={{ mb: 4 }}>
        Dlaczego my?
      </Typography>

      <Grid container spacing={3}>
        {features.map((feature, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
              <CardContent>
                <Box sx={{ color: 'primary.main', mb: 2 }}>{feature.icon}</Box>
                <Typography variant="h6" gutterBottom>{feature.title}</Typography>
                <Typography variant="body2" color="text.secondary">{feature.desc}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4} sx={{ mt: 4 }}>
        {formatOpeningHours() && (
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h5" gutterBottom>Godziny otwarcia</Typography>
                {formatOpeningHours().map((day, index) => (
                  <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                    <Typography variant="body2">{day.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{day.hours}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        )}

        <Grid item xs={12} md={formatOpeningHours() ? 6 : 12}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>Kontakt</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Phone sx={{ mr: 2 }} />
                <MuiLink href="tel:+48123456789" color="inherit" underline="hover">
                  +48 123 456 789
                </MuiLink>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Email sx={{ mr: 2 }} />
                <MuiLink href="mailto:kontakt@warsztat.pl" color="inherit" underline="hover">
                  kontakt@warsztat.pl
                </MuiLink>
              </Box>
              <Typography variant="body2" color="text.secondary">
                ul. Mechaników 15, 00-001 Warszawa
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ textAlign: 'center', mt: 8, p: 4, bgcolor: 'background.paper', borderRadius: 4 }}>
        <Typography variant="h5" gutterBottom>Potrzebujesz pomocy z samochodem?</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Skontaktuj się z nami lub zarezerwuj wizytę online
        </Typography>
        <Button component={Link} to="/booking" variant="contained" size="large">
          Umów wizytę
        </Button>
      </Box>
    </Box>
  );
}

export default HomePage;
