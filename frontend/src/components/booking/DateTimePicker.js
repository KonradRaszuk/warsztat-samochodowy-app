import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const calendarStyles = {
  '& .react-calendar': {
    width: '100%',
    backgroundColor: '#1a1a2e',
    border: 'none',
    borderRadius: '8px',
    color: '#fff',
    padding: '10px',
  },
  '& .react-calendar__navigation': {
    marginBottom: '8px',
  },
  '& .react-calendar__navigation button': {
    color: '#fff',
    fontSize: '1rem',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    minWidth: '44px',
    '&:hover': { backgroundColor: 'rgba(99,102,241,0.3)' },
    '&:disabled': { color: 'rgba(255,255,255,0.2)', backgroundColor: 'transparent' },
  },
  '& .react-calendar__month-view__weekdays': {
    color: 'rgba(255,255,255,0.6)',
    '& abbr': { textDecoration: 'none' },
  },
  '& .react-calendar__tile': {
    color: '#fff',
    backgroundColor: 'transparent',
    borderRadius: '4px',
    '&:hover': { backgroundColor: 'rgba(99,102,241,0.2)' },
  },
  '& .react-calendar__tile--now': {
    backgroundColor: 'rgba(99,102,241,0.3) !important',
  },
  '& .react-calendar__tile--active': {
    backgroundColor: '#6366f1 !important',
    '&:hover': { backgroundColor: '#4f46e5 !important' },
  },
  '& .react-calendar__tile:disabled': {
    color: 'rgba(255,255,255,0.15)',
    backgroundColor: 'transparent',
  },
  '& .react-calendar__month-view__days__day--neighboringMonth': {
    color: 'rgba(255,255,255,0.25)',
  },
};

function DateTimePicker({
  selectedDate,
  selectedTime,
  availableSlots,
  onDateChange,
  onTimeChange,
  minDate,
  maxDate
}) {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>Wybierz termin</Typography>
      <Box sx={{ mb: 3, ...calendarStyles }}>
        <Calendar
          onChange={onDateChange}
          value={selectedDate}
          minDate={minDate || new Date(Date.now() + 86400000)}
          maxDate={maxDate || new Date(Date.now() + 30 * 86400000)}
          locale="pl-PL"
        />
      </Box>
      {selectedDate && (
        <Box>
          <Typography variant="subtitle2" gutterBottom>Dostępne godziny:</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {availableSlots.length > 0 ? availableSlots.map(slot => (
              <Chip
                key={slot}
                label={slot}
                onClick={() => onTimeChange(slot)}
                color={selectedTime === slot ? 'primary' : 'default'}
                variant={selectedTime === slot ? 'filled' : 'outlined'}
              />
            )) : (
              <Typography color="text.secondary">Brak wolnych terminów w tym dniu</Typography>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default DateTimePicker;
