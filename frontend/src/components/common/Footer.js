import React from 'react';
import { Box, Container, Typography, Link, Grid } from '@mui/material';
import { Phone, Email, LocationOn } from '@mui/icons-material';

function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: 'background.paper', py: 4, mt: 'auto' }}>
      <Container>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" color="primary" gutterBottom>
              Warsztat Samochodowy
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Profesjonalny serwis samochodowy z wieloletnim doświadczeniem.
              Zarezerwuj wizytę online i ciesz się wygodą.
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>Kontakt</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Phone sx={{ mr: 1, fontSize: 20 }} />
              <Link href="tel:+48123456789" color="inherit" underline="hover">
                <Typography variant="body2" component="span">+48 123 456 789</Typography>
              </Link>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Email sx={{ mr: 1, fontSize: 20 }} />
              <Link href="mailto:kontakt@warsztat.pl" color="inherit" underline="hover">
                <Typography variant="body2" component="span">kontakt@warsztat.pl</Typography>
              </Link>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <LocationOn sx={{ mr: 1, fontSize: 20 }} />
              <Typography variant="body2">ul. Mechaników 15, 00-001 Warszawa</Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>Godziny otwarcia</Typography>
            <Typography variant="body2">Poniedziałek - Piątek: 8:00 - 17:00</Typography>
            <Typography variant="body2">Sobota: 9:00 - 14:00</Typography>
            <Typography variant="body2">Niedziela: Zamknięte</Typography>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, pt: 2, borderTop: 1, borderColor: 'divider', textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Warsztat Samochodowy. Wszelkie prawa zastrzeżone.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

export default Footer;
