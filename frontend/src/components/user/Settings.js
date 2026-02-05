import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, FormControl, InputLabel, Select, MenuItem,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField
} from '@mui/material';
import Input from '../common/Input';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

function Settings({ onMessage }) {
  const { logout } = useAuth();
  const [notificationPreference, setNotificationPreference] = useState('email');
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');

  useEffect(() => {
    api.get('/users/me').then(res => {
      setNotificationPreference(res.data.notificationPreference);
    }).catch(() => {});
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      onMessage && onMessage({ type: 'error', text: 'Nowe hasła nie są identyczne' });
      return;
    }
    try {
      await api.put('/users/me/password', {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
      });
      onMessage && onMessage({ type: 'success', text: 'Hasło zostało zmienione' });
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      onMessage && onMessage({ type: 'error', text: err.response?.data?.message || 'Błąd zmiany hasła' });
    }
  };

  const handleNotificationSave = async () => {
    try {
      await api.put('/users/me', { notificationPreference });
      onMessage && onMessage({ type: 'success', text: 'Preferencje zostały zapisane' });
    } catch (err) {
      onMessage && onMessage({ type: 'error', text: 'Błąd zapisu preferencji' });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/users/me', { data: { password: deletePassword } });
      logout();
    } catch (err) {
      onMessage && onMessage({ type: 'error', text: err.response?.data?.message || 'Błąd usuwania konta' });
    }
  };

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Zmiana hasła</Typography>
          <form onSubmit={handlePasswordChange}>
            <Input
              label="Aktualne hasło"
              name="oldPassword"
              type="password"
              value={passwordData.oldPassword}
              onChange={e => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
              margin="normal"
            />
            <Input
              label="Nowe hasło"
              name="newPassword"
              type="password"
              value={passwordData.newPassword}
              onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              margin="normal"
            />
            <Input
              label="Powtórz nowe hasło"
              name="confirmPassword"
              type="password"
              value={passwordData.confirmPassword}
              onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
              margin="normal"
            />
            <Button type="submit" variant="contained" sx={{ mt: 2 }}>
              Zmień hasło
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Preferencje powiadomień</Typography>
          <FormControl fullWidth>
            <InputLabel>Preferencje powiadomień</InputLabel>
            <Select
              value={notificationPreference}
              label="Preferencje powiadomień"
              onChange={e => setNotificationPreference(e.target.value)}
            >
              <MenuItem value="email">Email</MenuItem>
              <MenuItem value="sms">SMS</MenuItem>
              <MenuItem value="both">Email i SMS</MenuItem>
            </Select>
          </FormControl>
          <Button variant="contained" sx={{ mt: 2 }} onClick={handleNotificationSave}>
            Zapisz preferencje
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" color="error" gutterBottom>Usuń konto</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Ta operacja jest nieodwracalna. Wszystkie dane zostaną usunięte.
          </Typography>
          <Button variant="outlined" color="error" onClick={() => setDeleteDialog(true)}>
            Usuń moje konto
          </Button>
        </CardContent>
      </Card>

      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Potwierdzenie usunięcia konta</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>Wpisz hasło aby potwierdzić:</Typography>
          <TextField
            fullWidth
            type="password"
            label="Hasło"
            value={deletePassword}
            onChange={e => setDeletePassword(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Anuluj</Button>
          <Button color="error" onClick={handleDeleteAccount}>Usuń konto</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Settings;
