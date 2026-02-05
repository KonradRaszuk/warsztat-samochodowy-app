import React from 'react';
import { TextField } from '@mui/material';

function Input({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  helperText,
  required = false,
  fullWidth = true,
  multiline = false,
  rows = 1,
  disabled = false,
  placeholder,
  autoComplete,
  id,
  ...props
}) {
  const inputId = id || name;
  const helperId = `${inputId}-helper`;

  return (
    <TextField
      id={inputId}
      name={name}
      label={label}
      type={type}
      value={value}
      onChange={onChange}
      error={!!error}
      helperText={error || helperText}
      required={required}
      fullWidth={fullWidth}
      multiline={multiline}
      rows={rows}
      disabled={disabled}
      placeholder={placeholder}
      autoComplete={autoComplete}
      inputProps={{ 'aria-describedby': helperId }}
      FormHelperTextProps={{ id: helperId }}
      {...props}
    />
  );
}

export default Input;
