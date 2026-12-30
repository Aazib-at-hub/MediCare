import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePharmacy } from '../../context/PharmacyContext';
import { AdminLayout } from '../layout/AdminLayout';

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { authUser } = usePharmacy();
  const location = useLocation();

  if (!authUser) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <AdminLayout>{children}</AdminLayout>;
}
