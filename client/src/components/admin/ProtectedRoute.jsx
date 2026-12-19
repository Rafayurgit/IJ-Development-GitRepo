import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiRequest } from '../../api/client';

export default function ProtectedRoute({ children }) {
  const [state, setState] = useState('checking');

  useEffect(() => {
    apiRequest('/api/auth/me')
      .then(() => setState('ok'))
      .catch(() => setState('denied'));
  }, []);

  if (state === 'checking') return <div className="shell mono">Checking session...</div>;
  if (state === 'denied') return <Navigate to="/admin/login" replace />;
  return children;
}