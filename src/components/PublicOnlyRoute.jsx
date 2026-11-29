import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../redux/selectors';

/** Keeps authenticated users out of the login and register screens. */
export default function PublicOnlyRoute({ children }) {
  const currentUser = useSelector(selectCurrentUser);

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  return children || <Outlet />;
}
