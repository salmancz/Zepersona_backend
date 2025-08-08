import React, { useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { hideError } from '@/features/error/errorSlice';
import ErrorAlert from '@/features/error/Error';
import { hideSuccess } from '@/features/success/successSlice';
import SuccessAlert from '@/features/success/Success';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { RootState } from '@/store/store';
import { routes } from '@/Routes';

interface MainLayoutProps {
	children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
	const noSidebarRoutes = [
		'/',
		'/login',
		'/register',
		'/not-authorized',
		'/profile/external-hr-details',
		'/profile/personal-details',
	];
	const publicRoutes = ['/persona/'];
	const location = useLocation();
	const userRole = useSelector((state: RootState) => state.auth.role.name);

	const isPublicRoute = (): boolean => {
		const currentPath = location.pathname;
		return publicRoutes.some((route) => {
			return currentPath.startsWith(route);
		});
	};

	const shouldDisplaySidebar = (): boolean => {
		const currentPath = location.pathname;

		// Don't show sidebar for public routes
		if (isPublicRoute()) {
			return false;
		}

		const isNoSidebarRoute = noSidebarRoutes.some((route) => {
			return currentPath === route || currentPath.startsWith(route + '/');
		});
		// Don't show sidebar for no-sidebar routes or if user is a candidate
		return !isNoSidebarRoute && userRole !== 'CANDIDATE';
	};

	const shouldDisplayHeader = (): boolean => {
		const currentPath = location.pathname;

		if (currentPath === '/profile/external-hr-details') {
			return true;
		}

		// Don't show header for public routes
		if (isPublicRoute()) {
			return false;
		}

		const isNoHeaderRoute = noSidebarRoutes.some((route) => {
			return currentPath === route || currentPath.startsWith(route + '/');
		});

		if (isNoHeaderRoute) {
			return false;
		}

		const isMatchedRoute = routes.some((routeObj) => {
			const routePath = routeObj.route;
			if (routePath.includes(':')) {
				const baseRoute = routePath.split('/:')[0];
				return currentPath.startsWith(baseRoute + '/');
			}
			return currentPath === routePath;
		});

		return isMatchedRoute && userRole === 'CANDIDATE';
	};

	const dispatch = useDispatch();
	const { open, message } = useSelector((state: RootState) => state.error);
	const { successOpen, message: successMessage } = useSelector(
		(state: RootState) => state.success,
	);

	const handleClose = useCallback(() => {
		dispatch(hideError());
	}, [dispatch]);

	const successHandleClose = useCallback(() => {
		dispatch(hideSuccess());
	}, [dispatch]);

	useEffect(() => {
		if (successOpen) {
			const timeout = setTimeout(() => {
				successHandleClose();
			}, 10000);
			return () => clearTimeout(timeout);
		}
	}, [successOpen, successHandleClose]);

	useEffect(() => {
		if (open) {
			const timeout = setTimeout(() => {
				handleClose();
			}, 10000);
			return () => clearTimeout(timeout);
		}
	}, [open, handleClose]);

	return (
		<div className='relative'>
			{shouldDisplayHeader() && <Header />}
			{shouldDisplaySidebar() && <Sidebar />}

			<div className={`${shouldDisplaySidebar() ? 'ml-[83px]' : ''}`}>
				<main>{children}</main>
				{open && (
					<div className='fixed top-12 right-4 z-50'>
						<ErrorAlert message={message} onClose={handleClose} />
					</div>
				)}
				{successOpen && (
					<div className='absolute top-12 right-4 z-50'>
						<SuccessAlert
							message={successMessage}
							onClose={successHandleClose}
						/>
					</div>
				)}
			</div>
		</div>
	);
};

export default MainLayout;
