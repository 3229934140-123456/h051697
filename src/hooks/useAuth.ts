import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { UserRole, Landlord, Tenant } from '@/types';

export function useAuth() {
  const navigate = useNavigate();
  const {
    isLoggedIn,
    role,
    user,
    userId,
    login,
    logout,
    switchRole,
    quickLogin,
  } = useAuthStore();

  const requireAuth = (requiredRole?: UserRole) => {
    useEffect(() => {
      if (!isLoggedIn) {
        navigate('/login', { replace: true });
        return;
      }
      if (requiredRole && role !== requiredRole) {
        const fallbackPath = role === 'landlord' ? '/landlord' : '/tenant';
        navigate(fallbackPath, { replace: true });
      }
    }, [isLoggedIn, role, requiredRole, navigate]);
  };

  const redirectIfLoggedIn = () => {
    useEffect(() => {
      if (isLoggedIn) {
        const fallbackPath = role === 'landlord' ? '/landlord' : '/tenant';
        navigate(fallbackPath, { replace: true });
      }
    }, [isLoggedIn, role, navigate]);
  };

  const hasRole = (checkRole: UserRole) => role === checkRole;
  const isLandlord = role === 'landlord';
  const isTenant = role === 'tenant';

  return {
    isLoggedIn,
    role,
    user: user as Landlord | Tenant | null,
    userId,
    login,
    logout,
    switchRole,
    quickLogin,
    requireAuth,
    redirectIfLoggedIn,
    hasRole,
    isLandlord,
    isTenant,
  };
}
