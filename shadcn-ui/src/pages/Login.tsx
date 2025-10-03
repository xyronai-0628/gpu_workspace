import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { LoginForm } from '@/components/auth/LoginForm';
import { OTPVerification } from '@/components/auth/OTPVerification';
import { useAuthContext } from '@/hooks/useAuth';
import { ROUTES } from '@/utils/constants';

type AuthStep = 'login' | 'otp' | 'success';

export default function Login() {
  const [currentStep, setCurrentStep] = useState<AuthStep>('login');
  const [phoneNumber, setPhoneNumber] = useState('');
  const { isAuthenticated } = useAuthContext();

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  const handleOTPSent = (phone: string) => {
    setPhoneNumber(phone);
    setCurrentStep('otp');
  };

  const handleVerificationSuccess = () => {
    setCurrentStep('success');
    // The ProtectedRoute will handle the redirect to dashboard
  };

  const handleBackToLogin = () => {
    setCurrentStep('login');
    setPhoneNumber('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="w-full max-w-md">
        {currentStep === 'login' && (
          <LoginForm onOTPSent={handleOTPSent} />
        )}
        
        {currentStep === 'otp' && (
          <OTPVerification
            phoneNumber={phoneNumber}
            onBack={handleBackToLogin}
            onSuccess={handleVerificationSuccess}
          />
        )}

        {currentStep === 'success' && (
          <Navigate to={ROUTES.DASHBOARD} replace />
        )}
      </div>
    </div>
  );
}