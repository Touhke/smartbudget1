import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/* Après la connexion, on revient sur la page demandée et non sur l'accueil. */
export default function RedirectToLogin() {
  const { pathname, search } = useLocation();
  return <Navigate to={`/login?returnTo=${encodeURIComponent(pathname + search)}`} replace />;
}