import React from 'react';

export interface AuthBackgroundProps {
  children: React.ReactNode;
}

/**
 * Background wrapper component for Auth page
 * Encapsulates gradient background and animated elements
 */
const AuthBackground = React.memo<AuthBackgroundProps>(({ children }) => {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, hsl(220 25% 10%) 0%, hsl(220 65% 38%) 50%, hsl(175 42% 46%) 100%)',
      }}
    >
      {/* Animated background elements */}
      <div
        className="absolute top-0 left-0 w-96 h-96 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            'radial-gradient(circle, hsla(220 65% 38% / 0.3) 0%, hsla(220 65% 38% / 0.1) 70%, transparent 100%)',
        }}
      />
      <div
        className="absolute bottom-0 right-0 w-96 h-96 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"
        style={{
          background:
            'radial-gradient(circle, hsla(175 42% 46% / 0.3) 0%, hsla(175 42% 46% / 0.1) 70%, transparent 100%)',
        }}
      />

      {children}
    </div>
  );
});

AuthBackground.displayName = 'AuthBackground';

export default AuthBackground;
