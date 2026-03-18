import { ValidationRules } from '@/hooks/useFormValidation';

/**
 * Email validation rule
 */
export const emailValidation = (value: string): string | null => {
  if (!value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    return 'Please enter a valid email';
  }
  return null;
};

/**
 * Password validation rule - minimum length
 */
export const passwordValidation = (value: string, minLength = 6): string | null => {
  if (value.length < minLength) {
    return `Password must be at least ${minLength} characters`;
  }
  return null;
};

/**
 * Full name validation rule
 */
export const fullNameValidation = (value: string): string | null => {
  if (!value.trim()) {
    return 'Full name is required';
  }
  return null;
};

/**
 * Phone number validation rule
 */
export const phoneValidation = (value: string): string | null => {
  if (!value.trim()) {
    return 'Phone number is required';
  }
  return null;
};

/**
 * Get combined validation rules for login form
 */
export const getLoginValidationRules = (): ValidationRules => ({
  email: emailValidation,
  password: (value) => passwordValidation(value, 6),
});

/**
 * Get combined validation rules for register form
 */
export const getRegisterValidationRules = (): ValidationRules => ({
  email: emailValidation,
  password: (value) => passwordValidation(value, 6),
  fullName: fullNameValidation,
  phoneNumber: phoneValidation,
});
