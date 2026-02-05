import React, { createContext, useState, useContext } from 'react';

export const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const [selectedServices, setSelectedServices] = useState([]);
  const [carData, setCarData] = useState({
    carBrand: '', carModel: '', carYear: '', carRegistration: ''
  });
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [customProblem, setCustomProblem] = useState('');
  const [activeStep, setActiveStep] = useState(0);

  const nextStep = () => setActiveStep(prev => prev + 1);
  const prevStep = () => setActiveStep(prev => prev - 1);

  const reset = () => {
    setSelectedServices([]);
    setCarData({ carBrand: '', carModel: '', carYear: '', carRegistration: '' });
    setSelectedDate(null);
    setSelectedTime(null);
    setCustomProblem('');
    setActiveStep(0);
  };

  const value = {
    selectedServices,
    setSelectedServices,
    carData,
    setCarData,
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    customProblem,
    setCustomProblem,
    activeStep,
    setActiveStep,
    nextStep,
    prevStep,
    reset,
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking musi być użyty wewnątrz BookingProvider');
  }
  return context;
}
