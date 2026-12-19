import React from 'react';
import { AuthPage } from './AuthPage';
import { UserProfile } from '../types';

interface LoginPageProps {
  onSuccess?: (user: UserProfile) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  return (
    <div className="h-screen h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex flex-col justify-center items-center bg-[#EEE4DA] dark:bg-[#140B0D]">
      <AuthPage
        isModal={false}
        initialMode="signin"
        onSuccess={(user) => {
          if (onSuccess) onSuccess(user);
        }}
      />
    </div>
  );
};

export default LoginPage;
