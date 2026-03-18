import { useState, useCallback } from 'react';

export interface ValidationRules {
  [field: string]: (value: string) => string | null;
}

export interface UseFormValidationReturn<T> {
  errors: Record<string, string>;
  setFieldError: (field: string, error: string) => void;
  clearFieldError: (field: string) => void;
  clearAllErrors: () => void;
  validateField: (field: string, value: string, rules: ValidationRules) => boolean;
  validateForm: (values: T, rules: ValidationRules) => boolean;
}

/**
 * Custom hook for form validation management
 * Provides error state and validation methods
 */
export const useFormValidation = <T extends Record<string, any>>(
  initialErrors: Record<string, string> = {}
): UseFormValidationReturn<T> => {
  const [errors, setErrors] = useState<Record<string, string>>(initialErrors);

  const setFieldError = useCallback((field: string, error: string) => {
    setErrors((prev) => ({
      ...prev,
      [field]: error,
    }));
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  }, []);

  const clearAllErrors = useCallback(() => {
    setErrors({});
  }, []);

  const validateField = useCallback(
    (field: string, value: string, rules: ValidationRules): boolean => {
      if (!rules[field]) return true;

      const error = rules[field](value);
      if (error) {
        setFieldError(field, error);
        return false;
      } else {
        clearFieldError(field);
        return true;
      }
    },
    [setFieldError, clearFieldError]
  );

  const validateForm = useCallback(
    (values: T, rules: ValidationRules): boolean => {
      const newErrors: Record<string, string> = {};
      let isValid = true;

      Object.keys(rules).forEach((field) => {
        const error = rules[field](String(values[field] || ''));
        if (error) {
          newErrors[field] = error;
          isValid = false;
        }
      });

      setErrors(newErrors);
      return isValid;
    },
    []
  );

  return {
    errors,
    setFieldError,
    clearFieldError,
    clearAllErrors,
    validateField,
    validateForm,
  };
};
