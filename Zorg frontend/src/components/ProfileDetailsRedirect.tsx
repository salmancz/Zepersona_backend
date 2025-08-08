import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

const ProfileDetailsRedirect: React.FC = () => {
	const navigate = useNavigate();
	const { role } = useSelector((state: RootState) => state.auth);

	useEffect(() => {
		if (role?.name === 'CANDIDATE') {
			navigate('/profile/personal-details');
		} else if (role?.name === 'EXTERNAL_HR') {
			navigate('/profile/external-hr-details');
		} else {
			// Fallback to dashboard for other roles
			navigate('/dashboard');
		}
	}, [role, navigate]);

	return (
		<div className='flex items-center justify-center min-h-screen'>
			<div className='text-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary-yellow mx-auto mb-4'></div>
				<p className='text-gray-600'>Redirecting to profile setup...</p>
			</div>
		</div>
	);
};

export default ProfileDetailsRedirect;
