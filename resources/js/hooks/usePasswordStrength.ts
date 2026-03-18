import { useMemo } from 'react';

export interface PasswordStrengthConfig {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecial: boolean;
}

export interface PasswordStrengthResult {
  strength: number; // 0-4
  text: string;
  color: {
    bg: string;
    text: string;
  };
  requirements: {
    minLength: boolean;
    mixedCase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

const DEFAULT_CONFIG: PasswordStrengthConfig = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecial: false,
};

const STRENGTH_TEXTS = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];

const STRENGTH_COLORS = [
  { bg: 'hsl(0 72% 55%)', text: 'text-destructive' },      // Red
  { bg: 'hsl(38 92% 55%)', text: 'text-accent' },          // Orange
  { bg: 'hsl(38 92% 55%)', text: 'text-warning' },         // Orange
  { bg: 'hsl(152 56% 42%)', text: 'text-success' },        // Green
  { bg: 'hsl(175 42% 46%)', text: 'text-secondary' }       // Teal
];

/**
 * Custom hook to calculate password strength
 * Returns strength level, text, color, and requirement status
 */
export const usePasswordStrength = (
  password: string,
  config: Partial<PasswordStrengthConfig> = {}
): PasswordStrengthResult => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  return useMemo(() => {
    const requirements = {
      minLength: password.length >= finalConfig.minLength,
      mixedCase: !!(password.match(/[a-z]/) && password.match(/[A-Z]/)),
      hasNumber: !!password.match(/[0-9]/),
      hasSpecial: !!password.match(/[^a-zA-Z0-9]/),
    };

    // Calculate strength based on requirements met
    let strength = 0;
    if (requirements.minLength) strength++;
    if (requirements.mixedCase) strength++;
    if (requirements.hasNumber) strength++;
    if (requirements.hasSpecial) strength++;

    // Cap at 4 (Very Strong is index 4)
    const strengthIndex = Math.min(strength - 1, 4);

    return {
      strength: Math.max(0, strengthIndex + 1),
      text: STRENGTH_TEXTS[Math.max(0, strengthIndex)],
      color: STRENGTH_COLORS[Math.max(0, strengthIndex)],
      requirements,
    };
  }, [password, finalConfig]);
};
