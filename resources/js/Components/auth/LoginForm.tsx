import React from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Label } from '@/Components/ui/label';
import { Input } from '@/Components/ui/input';
import FormField from './FormField';
import { AuthFormState } from '@/hooks/useAuthForm';
import { translations } from '@/lib/translations';

export interface LoginFormProps {
  formData: AuthFormState;
  errors: Record<string, string>;
  showPassword: boolean;
  loading: boolean;
  onFieldChange: (field: keyof AuthFormState, value: any) => void;
  onPasswordToggle: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const t = translations.auth;

/**
 * Login form component - extracted for better organization
 */
const LoginForm = React.memo<LoginFormProps>(
  ({
    formData,
    errors,
    showPassword,
    loading,
    onFieldChange,
    onPasswordToggle,
    onSubmit,
  }) => {
    return (
      <form onSubmit={onSubmit} className="space-y-5">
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

        {/* Password Field */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-sm font-medium">
              {t.labels.password}
            </Label>
            <button
              type="button"
              className="text-xs text-primary hover:underline font-medium"
            >
              {t.labels.forgotPassword || 'Forgot password?'}
            </button>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => onFieldChange('password', e.target.value)}
              placeholder={t.placeholders.password}
              className={`pr-10 transition-colors ${
                errors.password ? 'border-destructive focus:ring-destructive' : ''
              }`}
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={onPasswordToggle}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-destructive flex items-center gap-1">
              ✕ {errors.password}
            </p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="remember"
            checked={formData.rememberMe}
            onChange={(e) => onFieldChange('rememberMe', e.target.checked)}
            className="w-4 h-4 rounded border-2 border-border bg-background cursor-pointer accent-primary"
          />
          <Label htmlFor="remember" className="text-sm font-normal cursor-pointer">
            {t.labels.rememberMe || 'Remember me'}
          </Label>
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
            t.actions.signIn
          )}
        </Button>
      </form>
    );
  }
);

LoginForm.displayName = 'LoginForm';

export default LoginForm;
