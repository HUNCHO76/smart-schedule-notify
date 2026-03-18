import React from 'react';
import { PasswordStrengthResult } from '@/hooks/usePasswordStrength';

export interface PasswordStrengthIndicatorProps {
  strength: PasswordStrengthResult;
  password: string;
}

/**
 * Component to display password strength indicator and requirements
 * Extracted from main Auth component for reusability and clarity
 */
const PasswordStrengthIndicator = React.memo<PasswordStrengthIndicatorProps>(
  ({ strength, password }) => {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden shadow-sm">
            <div
              className="h-full transition-all rounded-full"
              style={{
                width: `${(strength.strength / 5) * 100}%`,
                backgroundColor: strength.color.bg,
              }}
            />
          </div>
          <span className={`text-xs font-bold ${strength.color.text}`}>
            {strength.text}
          </span>
        </div>

        <ul className="text-xs text-muted-foreground space-y-1">
          <li
            className={
              strength.requirements.minLength ? 'text-success font-semibold' : ''
            }
          >
            {strength.requirements.minLength ? '✓' : '○'} At least 8 characters
          </li>
          <li
            className={
              strength.requirements.mixedCase ? 'text-success font-semibold' : ''
            }
          >
            {strength.requirements.mixedCase ? '✓' : '○'} Mix of uppercase & lowercase
          </li>
          <li
            className={
              strength.requirements.hasNumber ? 'text-success font-semibold' : ''
            }
          >
            {strength.requirements.hasNumber ? '✓' : '○'} Contains a number
          </li>
        </ul>
      </div>
    );
  }
);

PasswordStrengthIndicator.displayName = 'PasswordStrengthIndicator';

export default PasswordStrengthIndicator;
