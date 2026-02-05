import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Button, Dialog, DialogTitle, DialogContent, DialogActions, Alert
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';
import ServiceForm from '../services/ServiceForm';
import api from '../../services/api';

function ServiceManagement() {
  const [services, setServices] = useState([]);
  const [dialog, setDialog] = useState({ open: false, service: null });
  const [message, setMessage] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const [loading, setLoading] = useState(false);

  const fetchServices = () => {
    api.get('/services').then(res => setServices(res.data)).catch(() => {});
  };

  useEffect(() => { fetchServices(); }, []);

  const handleSave = async (data) => {
    setLoading(true);
    try {
      if (dialog.service) {
        await api.put(`/services/${dialog.service.id}`, data);
        setMessage({ type: 'success', text: 'Usługa została zaktualizowana' });
      } else {
        await api.post('/services', data);
        setMessage({ type: 'success', text: 'Usługa została dodana' });
      }
      setDialog({ open: false, service: null });
      fetchServices();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Błąd zapisu' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/services/${deleteDialog.id}`);
      setDeleteDialog({ open: false, id: null });
      fetchServices();
      setMessage({ type: 'success', text: 'Usługa została usunięta' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Błąd usuwania' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Zarządzanie usługami</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialog({ open: true, service: null })}>
          Dodaj usługę
        </Button>
      </Box>

      {message && <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <TableContainer component={Card}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nazwa</TableCell>
              <TableCell>Cena (PLN)</TableCell>
              <TableCell>Czas (min)</TableCell>
              <TableCell>Aktywna</TableCell>
              <TableCell>Akcje</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {services.map(service => (
              <TableRow key={service.id}>
                <TableCell>
                  <Typography>{service.name}</Typography>
                  {service.description && (
                    <Typography variant="caption" color="text.secondary">{service.description}</Typography>
                  )}
                </TableCell>
                <TableCell>{service.priceMin} - {service.priceMax}</TableCell>
                <TableCell>{service.durationMinutes}</TableCell>
                <TableCell>{service.isActive ? 'Tak' : 'Nie'}</TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => setDialog({ open: true, service })}><Edit /></IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteDialog({ open: true, id: service.id })}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <ServiceForm
        open={dialog.open}
        onClose={() => setDialog({ open: false, service: null })}
        onSubmit={handleSave}
        service={dialog.service}
        loading={loading}
      />

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Potwierdzenie usunięcia</DialogTitle>
        <DialogContent>
          <Typography>Czy na pewno chcesz usunąć tę usługę?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Anuluj</Button>
          <Button color="error" onClick={handleDelete}>Usuń</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ServiceManagement;
