import { useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

// project-imports
import Loader from 'components/Loader';
import useAuth from 'hooks/useAuth';

// types
import { GuardProps } from 'types/auth';

// ==============================|| AUTH GUARD ||============================== //

export default function AuthGuard({ children }: GuardProps) {
  const { isLoggedIn, isInitialized } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isInitialized && !isLoggedIn) {
      navigate({
        to: '/login',
        search: {
          from: location.pathname
        },
        replace: true
      });
    }
  }, [isLoggedIn, isInitialized, navigate, location]);

  if (!isInitialized) {
    return <Loader />;
  }

  if (!isLoggedIn) {
    return null;
  }

  return children;
}
