import { useState, useCallback } from 'react';
import { useFormValidation } from './useFormValidation';
import {
  getLoginValidationRules as getLoginRules,
  getRegisterValidationRules as getRegisterRules,
} from '@/utils/validationRules';

export interface AuthFormState {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  rememberMe: boolean;
}

const INITIAL_STATE: AuthFormState = {
  email: '',
  password: '',
  fullName: '',
  phoneNumber: '',
  rememberMe: false,
};

/**
 * Custom hook for managing auth form state and validation
 * Combines form state management with validation logic
 */
export const useAuthForm = () => {
  const [formData, setFormData] = useState<AuthFormState>(INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);
  const { errors, setFieldError, clearFieldError, clearAllErrors, validateForm } =
    useFormValidation<AuthFormState>({});

  const handleFieldChange = useCallback((field: keyof AuthFormState, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error on field change
    if (errors[field]) {
      clearFieldError(field);
    }
  }, [errors, clearFieldError]);

  const handlePasswordToggle = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const resetForm = useCallback(() => {
    setFormData(INITIAL_STATE);
    clearAllErrors();
    setShowPassword(false);
  }, [clearAllErrors]);

  const validateLogin = useCallback(() => {
    return validateForm(
      { ...formData, fullName: '', phoneNumber: '' },
      getLoginRules()
    );
  }, [formData, validateForm]);

  const validateRegister = useCallback(() => {
    return validateForm(formData, getRegisterRules());
  }, [formData, validateForm]);

  return {
    formData,
    setFormData,
    handleFieldChange,
    showPassword,
    handlePasswordToggle,
    resetForm,
    errors,
    setFieldError,
    clearFieldError,
    validateLogin,
    validateRegister,
  };
};
