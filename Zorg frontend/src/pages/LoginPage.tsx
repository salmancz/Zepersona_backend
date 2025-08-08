import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { GoogleLogin } from '@react-oauth/google';
import { RootState } from '../store/store';
import { useNavigate } from 'react-router-dom';
import LoginImage from '../assets/Images/LoginImage.png';
import Button from '../components/elements/Button';
import { useLoginMutation, useGoogleLogInMutation } from '../api/authApiSlice';

const LoginPage: React.FC = () => {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [rememberMe, setRememberMe] = useState(false);
	const [roleCode] = useState('CANDIDATE');
	const [error, setError] = useState('');
	const [login, { isSuccess }] = useLoginMutation();
	const [googleLoginMutation, { isSuccess: isGoogleLoginSuccess }] =
		useGoogleLogInMutation();
	const token = useSelector((state: RootState) => state.auth.token);
	const navigate = useNavigate();

	const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!email || !password) {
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

		setError('');
		login({ email, password });
	};

	useEffect(() => {
		if (isSuccess || token || isGoogleLoginSuccess) {
			navigate('/dashboard');
		}
	}, [isSuccess, isGoogleLoginSuccess, token, navigate]);

	return (
		<div className='flex min-h-screen bg-brand-light overflow-y-auto'>
			<div className='flex w-full items-center justify-center'>
				{/* Login image hidden on mobile */}
				<div className='hidden md:flex w-[55%] h-full px-8 items-center justify-center bg-[#F7F7F7]'>
					<img
						src={LoginImage}
						alt='Login Visual'
						className='w-full object-cover object-center rounded-l-card'
					/>
				</div>

				<div className='w-full lg:w-[45%] bg-white p-8 lg:p-12 rounded-r-card h-auto lg:h-full flex items-center justify-start lg:justify-center'>
					<div className='w-full max-w-[400px]'>
						<h1 className='text-heading mb-4 text-left font-bold text-brand-black'>
							Sign In
						</h1>
						<p className='text-paragraph mb-8 text-left text-[#00000080]'>
							Enter your email and password to sign in!
						</p>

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

						<div className='flex items-center my-8'>
							<div className='flex-grow border-t border-[#00000033]'></div>
							<span className='mx-2 text-gray-500 text-[14px]'>or</span>
							<div className='flex-grow border-t border-[#00000033]'></div>
						</div>

						<form onSubmit={handleLogin} className='space-y-6'>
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
									className='w-full input-field'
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
									className='w-full input-field'
									value={password}
									onChange={(e) => setPassword(e.target.value)}
								/>
							</div>
							{error && <p className='text-red-500 text-sm'>{error}</p>}
							<div className='flex items-center justify-between'>
								<label className='text-paragraph flex items-center gap-2 text-brand-black'>
									<input
										type='checkbox'
										checked={rememberMe}
										onChange={(e) => setRememberMe(e.target.checked)}
										className='h-4 w-4 rounded border-primary-yellow text-primary-border-primary-yellow focus:ring-primary-border-primary-yellow'
									/>
									Keep me logged in
								</label>

								<button
									type='button'
									onClick={() => navigate('/forget-password')}
									className='text-paragraph text-brand-coral hover:underline'
								>
									Forget password?
								</button>
							</div>

							<Button
								text='Sign In'
								variant='primary'
								size='medium'
								fullWidth
								type='submit'
							/>
						</form>

						<p className='text-paragraph mt-8 text-left text-brand-black'>
							Not registered yet?{' '}
							<button
								onClick={() => navigate('/register')}
								className='text-brand-coral underline'
							>
								Create an Account
							</button>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default LoginPage;
