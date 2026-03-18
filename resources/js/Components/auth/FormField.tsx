import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

export interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  placeholder: string;
  error?: string;
  onChange: (value: string) => void;
  required?: boolean;
  minLength?: number;
  icon?: React.ReactNode;
}

/**
 * Reusable form field component with validation display
 * Reduces code duplication for email, password, name fields
 */
const FormField = React.memo<FormFieldProps>(
  ({
    id,
    label,
    type = 'text',
    value,
    placeholder,
    error,
    onChange,
    required = false,
    minLength,
    icon,
  }) => {
    const isValid = value && !error;

    return (
      <div className="space-y-2">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <div className="relative">
          <Input
            id={id}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`transition-colors ${
              error ? 'border-destructive focus:ring-destructive' : ''
            } ${icon ? 'pr-10' : ''}`}
            required={required}
            minLength={minLength}
          />
          {isValid && (
            <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-success" />
          )}
          {icon && !isValid && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">{icon}</div>
          )}
        </div>
        {error && (
          <p className="text-sm text-destructive flex items-center gap-1">
            <XCircle className="h-4 w-4" />
            {error}
          </p>
        )}
      </div>
    );
  }
);

FormField.displayName = 'FormField';

export default FormField;
