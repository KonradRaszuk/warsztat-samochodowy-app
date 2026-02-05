import React from 'react';
import { Box, Typography, Paper, Container } from '@mui/material';

function PrivacyPolicyPage() {
  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 4, mt: 2 }}>
        <Typography variant="h4" gutterBottom>Polityka Prywatności</Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Ostatnia aktualizacja: styczeń 2025
        </Typography>

        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>1. Administrator danych</Typography>
          <Typography paragraph>
            Administratorem danych osobowych jest właściciel warsztatu samochodowego korzystający z niniejszego systemu rezerwacji.
            Dane przetwarzane są zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO).
          </Typography>

          <Typography variant="h6" gutterBottom>2. Zakres zbieranych danych</Typography>
          <Typography paragraph>
            W ramach korzystania z serwisu zbieramy następujące dane osobowe:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li>Imię i nazwisko</li>
            <li>Adres email</li>
            <li>Numer telefonu</li>
            <li>Dane pojazdu (marka, model, rok produkcji, numer rejestracyjny) — wyłącznie w kontekście rezerwacji</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>3. Cel przetwarzania danych</Typography>
          <Typography paragraph>
            Dane osobowe przetwarzane są w celu:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li>Realizacji usług rezerwacji wizyt w warsztacie</li>
            <li>Wysyłania powiadomień email i SMS dotyczących rezerwacji</li>
            <li>Obsługi systemu opinii</li>
            <li>Kontaktu w sprawach związanych z rezerwacjami</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>4. Prawa użytkownika</Typography>
          <Typography paragraph>
            Zgodnie z RODO, każdy użytkownik ma prawo do:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li>Dostępu do swoich danych — możliwość eksportu danych z poziomu profilu</li>
            <li>Sprostowania danych — edycja profilu w ustawieniach konta</li>
            <li>Usunięcia danych — trwałe usunięcie konta z poziomu ustawień</li>
            <li>Wyboru preferowanego kanału komunikacji (email, SMS lub oba)</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>5. Przechowywanie danych</Typography>
          <Typography paragraph>
            Dane przechowywane są na serwerach zlokalizowanych w Unii Europejskiej.
            Hasła użytkowników są hashowane algorytmem bcrypt z 10 rundami saltingu.
            Komunikacja z serwisem odbywa się wyłącznie przez szyfrowane połączenie HTTPS/SSL.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>6. Okres przechowywania</Typography>
          <Typography paragraph>
            Dane osobowe przechowywane są przez okres posiadania konta w serwisie.
            Po usunięciu konta wszystkie dane osobowe są trwale usuwane z bazy danych.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>7. Kontakt</Typography>
          <Typography paragraph>
            W sprawach dotyczących ochrony danych osobowych prosimy o kontakt
            za pośrednictwem adresu email podanego na stronie głównej warsztatu.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}

export default PrivacyPolicyPage;
