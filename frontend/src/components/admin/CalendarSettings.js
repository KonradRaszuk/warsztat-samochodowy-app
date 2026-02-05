import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, TextField, Switch, FormControlLabel,
  Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Alert
} from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import api from '../../services/api';

const dayNames = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];

function CalendarSettings() {
  const [settings, setSettings] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [message, setMessage] = useState(null);
  const [blockDialog, setBlockDialog] = useState({ open: false });
  const [blockForm, setBlockForm] = useState({ dateFrom: '', dateTo: '', reason: '' });

  useEffect(() => {
    api.get('/workshop/settings').then(res => setSettings(res.data)).catch(() => {});
    api.get('/workshop/blocked-dates').then(res => setBlockedDates(res.data)).catch(() => {});
  }, []);

  const handleSettingChange = (dayOfWeek, field, value) => {
    setSettings(prev => prev.map(s =>
      s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s
    ));
  };

  const handleSaveSettings = async () => {
    try {
      await api.put('/workshop/settings', { settings });
      setMessage({ type: 'success', text: 'Ustawienia zostały zapisane' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Błąd zapisu ustawień' });
    }
  };

  const handleAddBlockedDate = async () => {
    try {
      await api.post('/workshop/blocked-dates', blockForm);
      const res = await api.get('/workshop/blocked-dates');
      setBlockedDates(res.data);
      setBlockDialog({ open: false });
      setBlockForm({ dateFrom: '', dateTo: '', reason: '' });
      setMessage({ type: 'success', text: 'Blokada została dodana' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Błąd dodawania blokady' });
    }
  };

  const handleDeleteBlockedDate = async (id) => {
    try {
      await api.delete(`/workshop/blocked-dates/${id}`);
      setBlockedDates(prev => prev.filter(b => b.id !== id));
      setMessage({ type: 'success', text: 'Blokada została usunięta' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Błąd usuwania blokady' });
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Ustawienia warsztatu</Typography>

      {message && <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Godziny pracy</Typography>

          <Grid container spacing={2}>
            {settings.sort((a, b) => a.dayOfWeek - b.dayOfWeek).map(setting => (
              <Grid item xs={12} key={setting.dayOfWeek}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography sx={{ width: 100 }}>{dayNames[setting.dayOfWeek]}</Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={setting.isOpen}
                        onChange={e => handleSettingChange(setting.dayOfWeek, 'isOpen', e.target.checked)}
                      />
                    }
                    label="Otwarte"
                  />
                  {setting.isOpen && (
                    <>
                      <TextField
                        size="small" type="time" label="Od"
                        value={setting.openingTime || ''}
                        onChange={e => handleSettingChange(setting.dayOfWeek, 'openingTime', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                      <TextField
                        size="small" type="time" label="Do"
                        value={setting.closingTime || ''}
                        onChange={e => handleSettingChange(setting.dayOfWeek, 'closingTime', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                      <TextField
                        size="small" type="number" label="Stanowiska" sx={{ width: 100 }}
                        value={setting.maxConcurrentBookings}
                        onChange={e => handleSettingChange(setting.dayOfWeek, 'maxConcurrentBookings', parseInt(e.target.value))}
                      />
                    </>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>

          <Button variant="contained" sx={{ mt: 3 }} onClick={handleSaveSettings}>
            Zapisz ustawienia
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Zablokowane daty</Typography>
            <Button startIcon={<Add />} onClick={() => setBlockDialog({ open: true })}>
              Dodaj blokadę
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Od</TableCell>
                  <TableCell>Do</TableCell>
                  <TableCell>Powód</TableCell>
                  <TableCell>Akcje</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {blockedDates.map(blocked => (
                  <TableRow key={blocked.id}>
                    <TableCell>{new Date(blocked.dateFrom).toLocaleDateString('pl-PL')}</TableCell>
                    <TableCell>{new Date(blocked.dateTo).toLocaleDateString('pl-PL')}</TableCell>
                    <TableCell>{blocked.reason || '-'}</TableCell>
                    <TableCell>
                      <IconButton size="small" color="error" onClick={() => handleDeleteBlockedDate(blocked.id)}>
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {blockedDates.length === 0 && (
            <Typography textAlign="center" color="text.secondary" sx={{ py: 2 }}>
              Brak zablokowanych dat
            </Typography>
          )}
        </CardContent>
      </Card>

      <Dialog open={blockDialog.open} onClose={() => setBlockDialog({ open: false })}>
        <DialogTitle>Dodaj blokadę dat</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField fullWidth type="date" label="Data od" InputLabelProps={{ shrink: true }}
                value={blockForm.dateFrom} onChange={e => setBlockForm({...blockForm, dateFrom: e.target.value})} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="date" label="Data do" InputLabelProps={{ shrink: true }}
                value={blockForm.dateTo} onChange={e => setBlockForm({...blockForm, dateTo: e.target.value})} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Powód (opcjonalnie)"
                value={blockForm.reason} onChange={e => setBlockForm({...blockForm, reason: e.target.value})} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBlockDialog({ open: false })}>Anuluj</Button>
          <Button variant="contained" onClick={handleAddBlockedDate}>Dodaj</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CalendarSettings;
