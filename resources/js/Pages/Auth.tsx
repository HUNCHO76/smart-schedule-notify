import React, { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { CalendarDays } from 'lucide-react';
import { toast } from 'sonner';
import { translations } from '@/lib/translations';
import { useAuthForm } from '@/hooks/useAuthForm';
import LoginForm from '@/Components/auth/LoginForm';
import RegisterForm from '@/Components/auth/RegisterForm';
import AuthToggleButton from '@/Components/auth/AuthToggleButton';
import AuthBackground from '@/Components/auth/AuthBackground';

/**
 * Auth Page Component
 * Handles user authentication (login/register)
 * Delegates form logic to custom hooks and UI to specialized components
 */
const Auth = () => {
  const t = translations.auth;
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  
  const {
    formData,
    handleFieldChange,
    showPassword,
    handlePasswordToggle,
    resetForm,
    errors,
    validateLogin,
    validateRegister,
  } = useAuthForm();

  const handleLoginSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateLogin()) return;

      setLoading(true);
      try {
        await signIn(formData.email, formData.password);
        toast.success('Welcome back!');
        navigate('/dashboard');
      } catch (err: any) {
        toast.error(err.message || t.errors.authenticationFailed);
      } finally {
        setLoading(false);
      }
    },
    [formData.email, formData.password, navigate, signIn, t.errors.authenticationFailed, validateLogin]
  );

  const handleRegisterSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateRegister()) return;

      setLoading(true);
      try {
        // This submits directly to Laravel POST /register via AuthContext.signUp.
        await signUp(
          formData.email,
          formData.password,
          formData.fullName,
          formData.phoneNumber
        );
        toast.success(t.success.accountCreated);
        navigate('/dashboard');
      } catch (err: any) {
        toast.error(err.message || t.errors.authenticationFailed);
      } finally {
        setLoading(false);
      }
    },
    [
      formData.email,
      formData.fullName,
      formData.password,
      formData.phoneNumber,
      navigate,
      signUp,
      t.errors.authenticationFailed,
      t.success.accountCreated,
      validateRegister,
    ]
  );

  /**
   * Toggle between login and register modes
   */
  const handleToggleMode = useCallback(() => {
    setIsLogin((prev) => !prev);
    resetForm();
  }, [resetForm]);

  return (
    <AuthBackground>
      <Card className="w-full max-w-md border-0 shadow-card-hover backdrop-blur-sm bg-card/95 relative z-10">
        {/* Header */}
        <CardHeader className="text-center pb-4">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg"
            style={{
              background: 'linear-gradient(135deg, hsl(220 65% 38%), hsl(175 42% 46%))',
            }}
          >
            <CalendarDays
              className="h-8 w-8"
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            />
          </div>
          <CardTitle
            className="font-heading text-3xl mb-2"
            style={{
              background: 'linear-gradient(135deg, hsl(220 65% 38%), hsl(175 42% 46%))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {isLogin ? t.title.login : t.title.register}
          </CardTitle>
          <CardDescription
            className="text-base font-medium"
            style={{
              color: 'hsl(175 42% 46%)',
            }}
          >
            {isLogin ? t.description.login : t.description.register}
          </CardDescription>
        </CardHeader>

        {/* Form Content */}
        <CardContent>
          {isLogin ? (
            <LoginForm
              formData={formData}
              errors={errors}
              showPassword={showPassword}
              loading={loading}
              onFieldChange={handleFieldChange}
              onPasswordToggle={handlePasswordToggle}
              onSubmit={handleLoginSubmit}
            />
          ) : (
            <RegisterForm
              formData={formData}
              errors={errors}
              loading={loading}
              onFieldChange={handleFieldChange}
              onSubmit={handleRegisterSubmit}
            />
          )}

          {/* Toggle Mode Button */}
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-center text-sm text-muted-foreground mb-4">
              {isLogin ? t.prompts.noAccount : t.prompts.hasAccount}
            </p>
            <AuthToggleButton
              isLogin={isLogin}
              onClick={handleToggleMode}
              signUpText={t.actions.signUp}
              signInText={t.actions.signInLower}
            />
          </div>
        </CardContent>
      </Card>
    </AuthBackground>
  );
};

export default Auth;
