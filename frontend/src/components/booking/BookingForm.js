import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Stepper, Step, StepLabel, Card, CardContent, Alert
} from '@mui/material';
import ServiceSelection from './ServiceSelection';
import CarDataForm from './CarDataForm';
import DateTimePicker from './DateTimePicker';
import BookingSummary from './BookingSummary';
import Button from '../common/Button';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const steps = ['Wybór usług', 'Dane pojazdu', 'Termin wizyty', 'Podsumowanie'];

function BookingForm() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [carData, setCarData] = useState({
    carBrand: '', carModel: '', carYear: '', carRegistration: ''
  });
  const [customProblem, setCustomProblem] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [confirmData, setConfirmData] = useState(false);
  const [confirmTerms, setConfirmTerms] = useState(false);

  useEffect(() => {
    api.get('/services').then(res => setServices(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedDate) {
      const duration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0) || 60;
      const dateStr = selectedDate.toISOString().split('T')[0];
      api.get('/bookings/availability', {
        params: { date: dateStr, duration }
      }).then(res => setAvailableSlots(res.data)).catch(() => setAvailableSlots([]));
    }
  }, [selectedDate, selectedServices]);

  const handleServiceToggle = (service) => {
    setSelectedServices(prev =>
      prev.find(s => s.id === service.id)
        ? prev.filter(s => s.id !== service.id)
        : [...prev, service]
    );
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalPriceMin = selectedServices.reduce((sum, s) => sum + Number(s.priceMin), 0);
  const totalPriceMax = selectedServices.reduce((sum, s) => sum + Number(s.priceMax), 0);

  const canProceed = () => {
    switch (activeStep) {
      case 0: return selectedServices.length > 0 || customProblem.trim();
      case 1: return carData.carBrand && carData.carModel && carData.carYear && carData.carRegistration;
      case 2: return selectedDate && selectedTime;
      default: return true;
    }
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      await api.post('/bookings', {
        serviceIds: selectedServices.map(s => s.id),
        bookingDate: dateStr,
        bookingTime: selectedTime,
        ...carData,
        carYear: parseInt(carData.carYear),
        customProblem: customProblem || undefined,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Wystąpił błąd podczas rezerwacji');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h4" color="success.main" gutterBottom>Rezerwacja przyjęta!</Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Potwierdzenie zostało wysłane na Twój adres email.
        </Typography>
        <Button onClick={() => navigate('/my-bookings')}>
          Zobacz moje rezerwacje
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom textAlign="center">Rezerwacja wizyty</Typography>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map(label => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
      </Stepper>

      {error && <Alert severity="error" role="alert" sx={{ mb: 2 }}>{error}</Alert>}

      <Card>
        <CardContent>
          {activeStep === 0 && (
            <ServiceSelection
              services={services}
              selectedServices={selectedServices}
              onServiceToggle={handleServiceToggle}
              customProblem={customProblem}
              onCustomProblemChange={setCustomProblem}
            />
          )}

          {activeStep === 1 && (
            <CarDataForm
              carData={carData}
              onChange={setCarData}
            />
          )}

          {activeStep === 2 && (
            <DateTimePicker
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              availableSlots={availableSlots}
              onDateChange={handleDateChange}
              onTimeChange={setSelectedTime}
            />
          )}

          {activeStep === 3 && (
            <BookingSummary
              selectedServices={selectedServices}
              customProblem={customProblem}
              carData={carData}
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              totalPriceMin={totalPriceMin}
              totalPriceMax={totalPriceMax}
              totalDuration={totalDuration}
              confirmData={confirmData}
              confirmTerms={confirmTerms}
              onConfirmDataChange={setConfirmData}
              onConfirmTermsChange={setConfirmTerms}
              isAuthenticated={isAuthenticated}
            />
          )}
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button
          variant="text"
          disabled={activeStep === 0}
          onClick={() => setActiveStep(prev => prev - 1)}
        >
          Wstecz
        </Button>
        {activeStep < steps.length - 1 ? (
          <Button disabled={!canProceed()} onClick={() => setActiveStep(prev => prev + 1)}>
            Dalej
          </Button>
        ) : (
          <Button onClick={handleSubmit} loading={loading} disabled={!confirmData || !confirmTerms}>
            Zarezerwuj
          </Button>
        )}
      </Box>
    </Box>
  );
}

export default BookingForm;
