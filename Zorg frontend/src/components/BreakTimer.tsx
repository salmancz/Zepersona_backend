import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

interface BreakTimerProps {
	onBreakComplete?: () => void;
	defaultDuration?: number; // in seconds
}

const BreakTimer: React.FC<BreakTimerProps> = ({
	onBreakComplete,
	defaultDuration = 300, // 5 minutes default
}) => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const [timeRemaining, setTimeRemaining] = useState(defaultDuration);
	const [isActive, setIsActive] = useState(true);

	// Get the completed test type from URL params
	const completedTest = searchParams.get('test');

	useEffect(() => {
		if (!isActive || timeRemaining <= 0) return;

		const timer = setInterval(() => {
			setTimeRemaining((prev) => {
				if (prev <= 1) {
					setIsActive(false);
					// Auto-redirect when timer reaches 0
					setTimeout(() => {
						if (onBreakComplete) {
							onBreakComplete();
						} else {
							const nextTestId = searchParams.get('next')?.toLowerCase();
							if (nextTestId) {
								navigate(`/test-details/${nextTestId}`);
							} else {
								navigate('/phasedtests');
							}
						}
					}, 1000);
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		return () => clearInterval(timer);
	}, [isActive, timeRemaining, navigate, onBreakComplete, searchParams]);

	const formatTime = (seconds: number) => {
		const minutes = Math.floor(seconds / 60);
		const remainingSeconds = seconds % 60;
		return `${minutes.toString().padStart(2, '0')}:${remainingSeconds
			.toString()
			.padStart(2, '0')}`;
	};

	// const handleSkipBreak = () => {
	// 	setIsActive(false);
	// 	if (onBreakComplete) {
	// 		onBreakComplete();
	// 	} else {
	// 		const nextTestId = searchParams.get('next')?.toLowerCase();
	// 		navigate(`/test-details/${nextTestId}`);
	// 	}
	// };

	return (
		<div className='bg-primary-coral flex items-center justify-center p-4 sm:p-8 lg:p-16 min-h-screen'>
			<div className='w-full max-w-2xl bg-white text-center py-8 sm:py-16 lg:py-28 rounded-md mx-4'>
				{/* Congratulations Message */}
				<div className='mb-8 sm:mb-12'>
					<div className='inline-block border-2 border-green-500 rounded-lg px-4 sm:px-6 lg:px-8 py-3 sm:py-4 bg-green-50 mb-6 sm:mb-8'>
						<p className='text-green-600 font-bold text-base sm:text-lg lg:text-xl leading-relaxed'>
							Congratulations you have completed the
							<br className='hidden sm:block' />
							<span className='sm:hidden'> </span>
							{completedTest || 'First Test'} Successfully!
						</p>
					</div>
				</div>

				{/* Break Timer Text */}
				<div className='mb-3 sm:mb-4'>
					<p className='text-neutral-black/70 text-sm sm:text-base'>
						⏱ Take a break for
					</p>
				</div>

				{/* Large Timer Display */}
				<div className='mb-6 sm:mb-8'>
					<div className='text-4xl sm:text-6xl lg:text-8xl font-bold text-neutral-black tracking-wider'>
						{formatTime(timeRemaining)}
					</div>
					<p className='text-neutral-black/70 text-xs sm:text-sm mt-1 sm:mt-2'>
						Minutes
					</p>
				</div>

				{/* Action Button */}
				{/* <button
					onClick={handleSkipBreak}
					className='px-8 py-3 bg-neutral-light text-neutral-black rounded-lg font-medium hover:bg-neutral-light/80 transition-colors'
				>
					{timeRemaining > 0 ? 'Click to start next' : 'Continue to Next Phase'}
				</button> */}
			</div>
		</div>
	);
};

export default BreakTimer;
