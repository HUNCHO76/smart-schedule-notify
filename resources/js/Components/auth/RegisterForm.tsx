import React from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import FormField from './FormField';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';
import { AuthFormState } from '@/hooks/useAuthForm';
import { PasswordStrengthResult, usePasswordStrength } from '@/hooks/usePasswordStrength';
import { translations } from '@/lib/translations';

export interface RegisterFormProps {
  formData: AuthFormState;
  errors: Record<string, string>;
  loading: boolean;
  onFieldChange: (field: keyof AuthFormState, value: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const t = translations.auth;

/**
 * Register form component - extracted for better organization
 */
const RegisterForm = React.memo<RegisterFormProps>(
  ({ formData, errors, loading, onFieldChange, onSubmit }) => {
    const passwordStrength = usePasswordStrength(formData.password);

    return (
      <form onSubmit={onSubmit} className="space-y-5">
        {/* Full Name Field */}
        <FormField
          id="fullName"
          label={t.labels.fullName}
          value={formData.fullName}
          placeholder={t.placeholders.fullName}
          error={errors.fullName}
          onChange={(value) => onFieldChange('fullName', value)}
          required
        />

        {/* Phone Number Field */}
        <FormField
          id="phoneNumber"
          label={t.labels.phoneNumber}
          type="tel"
          value={formData.phoneNumber}
          placeholder={t.placeholders.phoneNumber}
          error={errors.phoneNumber}
          onChange={(value) => onFieldChange('phoneNumber', value)}
          required
        />

        {/* Email Field */}
        <FormField
          id="email"
          label={t.labels.email}
          type="email"
          value={formData.email}
          placeholder={t.placeholders.email}
          error={errors.email}
          onChange={(value) => onFieldChange('email', value)}
          required
        />

        {/* Password Field with Strength Indicator */}
        <div className="space-y-2">
          <FormField
            id="password"
            label={t.labels.password}
            type="password"
            value={formData.password}
            placeholder={t.placeholders.password}
            error={errors.password}
            onChange={(value) => onFieldChange('password', value)}
            required
            minLength={6}
          />

          {/* Password Strength Indicator */}
          {formData.password && (
            <PasswordStrengthIndicator
              strength={passwordStrength}
              password={formData.password}
            />
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full h-11 font-semibold text-base transition-all hover:shadow-lg disabled:opacity-70 text-white"
          style={{
            background: 'linear-gradient(135deg, hsl(220 65% 38%), hsl(175 42% 46%))',
          }}
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.actions.wait || 'Please wait...'}
            </span>
          ) : (
            t.actions.createAccount
          )}
        </Button>
      </form>
    );
  }
);

RegisterForm.displayName = 'RegisterForm';

export default RegisterForm;
