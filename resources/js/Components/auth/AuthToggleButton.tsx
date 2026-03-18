import React, { useCallback } from 'react';

export interface AuthToggleButtonProps {
  isLogin: boolean;
  onClick: () => void;
  signUpText: string;
  signInText: string;
}

/**
 * Toggle button component for switching between login and register modes
 * Extracted for better organization and reusability
 */
const AuthToggleButton = React.memo<AuthToggleButtonProps>(
  ({ isLogin, onClick, signUpText, signInText }) => {
    const [isHovered, setIsHovered] = React.useState(false);

    const handleMouseEnter = useCallback(() => {
      setIsHovered(true);
    }, []);

    const handleMouseLeave = useCallback(() => {
      setIsHovered(false);
    }, []);

    return (
      <button
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="w-full py-2 px-4 rounded-lg font-semibold transition-all hover:shadow-md"
        style={{
          border: '2px solid',
          borderColor: 'hsl(175 42% 46%)',
          color: isHovered ? '#ffffff' : 'hsl(175 42% 46%)',
          backgroundColor: isHovered
            ? 'linear-gradient(135deg, hsl(220 65% 38%), hsl(175 42% 46%))'
            : 'transparent',
          background: isHovered
            ? 'linear-gradient(135deg, hsl(220 65% 38%), hsl(175 42% 46%))'
            : 'transparent',
        }}
      >
        {isLogin ? signUpText : signInText}
      </button>
    );
  }
);

AuthToggleButton.displayName = 'AuthToggleButton';

export default AuthToggleButton;
