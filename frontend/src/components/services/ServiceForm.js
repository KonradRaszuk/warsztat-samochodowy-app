import React, { useState, useEffect } from 'react';
import { Grid, FormControlLabel, Switch } from '@mui/material';
import Input from '../common/Input';
import Button from '../common/Button';
import Modal from '../common/Modal';

function ServiceForm({ open, onClose, onSubmit, service = null, loading = false }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priceMin: '',
    priceMax: '',
    durationMinutes: '',
    isActive: true
  });

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name,
        description: service.description || '',
        priceMin: service.priceMin,
        priceMax: service.priceMax,
        durationMinutes: service.durationMinutes,
        isActive: service.isActive,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        priceMin: '',
        priceMax: '',
        durationMinutes: '',
        isActive: true
      });
    }
  }, [service, open]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = () => {
    onSubmit({
      ...formData,
      priceMin: parseFloat(formData.priceMin),
      priceMax: parseFloat(formData.priceMax),
      durationMinutes: parseInt(formData.durationMinutes),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={service ? 'Edytuj usługę' : 'Dodaj usługę'}
      actions={
        <>
          <Button variant="text" onClick={onClose}>Anuluj</Button>
          <Button onClick={handleSubmit} loading={loading}>Zapisz</Button>
        </>
      }
    >
      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Input
            label="Nazwa"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </Grid>
        <Grid item xs={12}>
          <Input
            label="Opis"
            name="description"
            value={formData.description}
            onChange={handleChange}
            multiline
            rows={2}
          />
        </Grid>
        <Grid item xs={6}>
          <Input
            label="Cena minimalna"
            name="priceMin"
            type="number"
            value={formData.priceMin}
            onChange={handleChange}
            required
          />
        </Grid>
        <Grid item xs={6}>
          <Input
            label="Cena maksymalna"
            name="priceMax"
            type="number"
            value={formData.priceMax}
            onChange={handleChange}
            required
          />
        </Grid>
        <Grid item xs={6}>
          <Input
            label="Czas trwania (min)"
            name="durationMinutes"
            type="number"
            value={formData.durationMinutes}
            onChange={handleChange}
            required
          />
        </Grid>
        <Grid item xs={6}>
          <FormControlLabel
            control={
              <Switch
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
            }
            label="Aktywna"
          />
        </Grid>
      </Grid>
    </Modal>
  );
}

export default ServiceForm;
