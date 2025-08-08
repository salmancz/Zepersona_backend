import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
	allowedRoles?: string[];
	children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
	allowedRoles,
	children,
}) => {
	const token = useSelector((state: RootState) => state.auth.token);
	const role = useSelector((state: RootState) => state.auth.role.name);
	const user = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();

	if (!token) {
		return <Navigate to='/login' replace />;
	}

	if (allowedRoles && !allowedRoles.includes(role)) {
		return <Navigate to='/not-authorized' replace />;
	}

	if (
		user &&
		user.role &&
		user.role.code === 'CANDIDATE' &&
		(!user.name || user.name === '' || user.name === null) &&
		location.pathname !== '/profile/personal-details' &&
		location.pathname !== '/profile/setup'
	) {
		return <Navigate to='/profile/setup' replace />;
	}

	if (
		user &&
		user.role &&
		user.role.code === 'EXTERNAL_HR' &&
		(!user.name || user.name === '' || user.name === null) &&
		location.pathname !== '/profile/external-hr-details' &&
		location.pathname !== '/profile/setup'
	) {
		return <Navigate to='/profile/setup' replace />;
	}

	return <>{children}</>;
};

export default ProtectedRoute;
