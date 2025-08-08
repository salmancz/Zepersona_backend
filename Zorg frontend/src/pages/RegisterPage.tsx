import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { GoogleLogin } from '@react-oauth/google';
import { RootState } from '../store/store';
import { useNavigate } from 'react-router-dom';
import SignupImage from '../assets/Images/LoginImage.png'; // Replace with your signup image if needed
import Button from '../components/elements/Button';
import { useSignupMutation, useGoogleLogInMutation } from '../api/authApiSlice';

const SignupPage: React.FC = () => {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [roleCode, setRoleCode] = useState<'CANDIDATE' | 'EXTERNAL_HR'>(
		'CANDIDATE',
	);
	const [error, setError] = useState('');
	const [signup, { isSuccess }] = useSignupMutation();
	const [googleLoginMutation, { isSuccess: isGoogleLoginSuccess }] =
		useGoogleLogInMutation();
	const token = useSelector((state: RootState) => state.auth.token);
	const navigate = useNavigate();

	const handleSignup = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!email || !password || !confirmPassword) {
			setError('Please fill in all fields');
			return;
		}

		if (!/\S+@\S+\.\S+/.test(email)) {
			setError('Please enter a valid email address');
			return;
		}

		if (password.length < 8) {
			setError('Password must be at least 8 characters long');
			return;
		}

		if (password !== confirmPassword) {
			setError('Passwords do not match');
			return;
		}

		setError('');

		signup({ email, password, roleCode });
	};

	useEffect(() => {
		if (isSuccess || token || isGoogleLoginSuccess) {
			navigate('/dashboard');
		}
	}, [isSuccess, isGoogleLoginSuccess, token, navigate]);

	return (
		<div className='flex min-h-screen bg-brand-light overflow-y-auto'>
			<div className='flex w-full items-center justify-center'>
				{/* Signup image hidden on mobile */}
				<div className='hidden lg:flex w-[55%] h-full px-8 items-center justify-center bg-[#F7F7F7]'>
					<img
						src={SignupImage}
						alt='Signup Visual'
						className='w-full object-cover object-center rounded-l-card'
					/>
				</div>

				<div className='w-full lg:w-[45%] bg-white p-8 lg:p-12 rounded-r-card h-auto lg:h-full flex items-center justify-start lg:justify-center'>
					<div className='w-full max-w-[450px]'>
						<h1 className='text-heading mb-4 text-left font-bold text-brand-black'>
							Create Your Account
						</h1>
						<p className='text-paragraph mb-6 text-left text-[#00000080]'>
							Choose your role and enter your details to get started
						</p>

						{/* Role selector cards */}
						<div className='flex flex-row gap-3 mb-5'>
							<div
								className={`flex-1 p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 flex flex-col items-center ${
									roleCode === 'CANDIDATE'
										? 'border-primary-yellow bg-primary-yellow bg-opacity-5 shadow-sm'
										: 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
								}`}
								onClick={() => setRoleCode('CANDIDATE')}
							>
								<div
									className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${
										roleCode === 'CANDIDATE'
											? 'bg-primary-yellow text-white'
											: 'bg-gray-100 text-gray-500'
									}`}
								>
									<svg
										xmlns='http://www.w3.org/2000/svg'
										className='h-5 w-5'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'
									>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
										/>
									</svg>
								</div>
								<h3 className='font-medium text-sm text-center'>Candidate</h3>
							</div>

							<div
								className={`flex-1 p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 flex flex-col items-center ${
									roleCode === 'EXTERNAL_HR'
										? 'border-primary-yellow bg-primary-yellow bg-opacity-5 shadow-sm'
										: 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
								}`}
								onClick={() => setRoleCode('EXTERNAL_HR')}
							>
								<div
									className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${
										roleCode === 'EXTERNAL_HR'
											? 'bg-primary-yellow text-white'
											: 'bg-gray-100 text-gray-500'
									}`}
								>
									<svg
										xmlns='http://www.w3.org/2000/svg'
										className='h-5 w-5'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'
									>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
										/>
									</svg>
								</div>
								<h3 className='font-medium text-sm text-center'>Recruiter</h3>
							</div>
						</div>

						<form onSubmit={handleSignup} className='space-y-6'>
							<div>
								<label
									htmlFor='email'
									className='text-paragraph mb-2 block font-medium text-brand-black'
								>
									Email <span className='text-primary-yellow font-bold'>*</span>
								</label>
								<input
									type='email'
									id='email'
									placeholder='mail@example.com'
									className='w-full input-field border-[#000] border-1 placeholder:text-[#00000069]'
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
							</div>
							<div>
								<label
									htmlFor='password'
									className='text-paragraph mb-2 block font-medium text-brand-black'
								>
									Password{' '}
									<span className='text-primary-yellow font-bold'>*</span>
								</label>
								<input
									type='password'
									id='password'
									placeholder='Min. 8 characters'
									className='w-full input-field border-[#000] border-1 placeholder:text-[#00000069]'
									value={password}
									onChange={(e) => setPassword(e.target.value)}
								/>
							</div>
							<div>
								<label
									htmlFor='confirmPassword'
									className='text-paragraph mb-2 block font-medium text-brand-black'
								>
									Confirm Password{' '}
									<span className='text-primary-yellow font-bold'>*</span>
								</label>
								<input
									type='password'
									id='confirmPassword'
									placeholder='Re-enter your password'
									className='w-full input-field border-[#000] border-1 placeholder:text-[#00000069]'
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
								/>
							</div>
							{error && <p className='text-red-500 text-sm'>{error}</p>}
							<Button
								text={`Sign Up as ${
									roleCode === 'CANDIDATE' ? 'Candidate' : 'Recruiter'
								}`}
								variant='primary'
								size='medium'
								fullWidth
								type='submit'
							/>
						</form>

						<div className='flex items-center my-5'>
							<div className='flex-grow border-t border-[#00000033]'></div>
							<span className='mx-2 text-gray-500 text-[14px]'>
								or continue with
							</span>
							<div className='flex-grow border-t border-[#00000033]'></div>
						</div>

						<div className='mb-2 text-center text-sm text-gray-600'>
							Sign up as {roleCode === 'CANDIDATE' ? 'Candidate' : 'Recruiter'}{' '}
							with Google
						</div>

						<GoogleLogin
							onSuccess={(credentialResponse) => {
								googleLoginMutation({
									token: credentialResponse.credential as string,
									roleCode,
								});
							}}
							text='signin_with'
							onError={() => {
								console.log('Login Failed');
							}}
							logo_alignment='center'
							size='large'
							width='100%'
							theme='outline'
						/>

						<p className='text-paragraph mt-8 text-left text-brand-black'>
							Already have an account?{' '}
							<button
								onClick={() => navigate('/login')}
								className='text-brand-coral underline'
							>
								Sign In
							</button>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default SignupPage;
