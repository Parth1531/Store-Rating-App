export const validateName = (name) => {
  if (!name || name.trim().length < 20) return 'Name must be at least 20 characters';
  if (name.trim().length > 60) return 'Name must not exceed 60 characters';
  return '';
};

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !regex.test(email)) return 'Please enter a valid email address';
  return '';
};

export const validateAddress = (address) => {
  if (!address || !address.trim()) return 'Address is required';
  if (address.trim().length > 400) return 'Address must not exceed 400 characters';
  return '';
};

export const validatePassword = (password) => {
  if (!password || password.length < 8) return 'Password must be at least 8 characters';
  if (password.length > 16) return 'Password must not exceed 16 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  return '';
};

export const validateForm = (fields) => {
  const errors = {};
  Object.entries(fields).forEach(([key, { value, validator }]) => {
    const error = validator(value);
    if (error) errors[key] = error;
  });
  return errors;
};
