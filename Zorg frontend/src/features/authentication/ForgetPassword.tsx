import React, { useEffect, useState } from 'react';
import LoginImage from '../../assets/Images/LoginImage.png';
import Button from '../../components/elements/Button';
import { useForgetPasswordMutation } from '../../api/authApiSlice';
import { useNavigate } from 'react-router-dom';

const ForgetPassword: React.FC = () => {
	const [email, setEmail] = useState('');
	const [forgetPassword, { isSuccess, isError }] = useForgetPasswordMutation();
	const [labelMessage, setLabelMessage] = useState('');
	const navigate = useNavigate();

	const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!isSuccess) {
			forgetPassword({ email });
		} else if (isSuccess) {
			navigate('/login');
		}
	};

	useEffect(() => {
		if (isSuccess) {
			setLabelMessage('We have send invite please go to it and set password');
		} else if (isError) {
			setLabelMessage('The email is not registered');
		}
	}, [isSuccess, isError]);

	return (
		<div className='flex flex-row w-full justify-center h-screen items-center bg-gray-50 dark:bg-gray-800'>
			<div className='rounded-xl flex flex-row h-3/4 w-[1024px] tablet:w-3/4 mobile:w-3/4 bg-white'>
				<img
					src={LoginImage}
					className='rounded-l-xl h-full tablet:hidden mobile:hidden'
				/>
				<div className='p-12 rounded-r-xl w-full flex items-start flex-col justify-center dark:bg-gray-900'>
					{/* <img src={Logo} width={150} /> */}
					<form
						className='space-y-4 md:space-y-6 mt-6 w-full'
						onSubmit={handleLogin}
					>
						<h1 className='text-3xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white md:text-2xl'>
							Reset Password
						</h1>
						{!isSuccess && (
							<div>
								<label
									htmlFor='email'
									className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'
								>
									Email
								</label>
								<input
									type='email'
									name='email'
									id='email'
									className='bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
									placeholder='name@company.com'
									value={email}
									onChange={(e) => {
										setEmail(e.target.value);
										if (labelMessage !== '') {
											setLabelMessage('');
										}
									}}
								/>
							</div>
						)}
						{isSuccess && (
							<h1 className=' text-sm  text-gray-800'>{labelMessage}</h1>
						)}
						{isError && (
							<h1 className=' text-sm  text-red-600'>{labelMessage}</h1>
						)}
						{isSuccess ? (
							<Button
								text='Go to Login Page'
								fullWidth
								type='submit'
								className='mt-8'
							/>
						) : (
							<Button text='Submit' fullWidth type='submit' className='mt-8' />
						)}
					</form>
				</div>
			</div>
		</div>
	);
};

export default ForgetPassword;
