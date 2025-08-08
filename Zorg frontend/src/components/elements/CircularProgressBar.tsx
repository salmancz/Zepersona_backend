import React from 'react';

interface CircularProgressBarProps {
	percentage: number;
	size?: number;
	strokeWidth?: number;
	color?: string;
	children?: React.ReactNode;
}

const CircularProgressBar: React.FC<CircularProgressBarProps> = ({
	percentage,
	size = 120,
	strokeWidth = 8,
	color = '#F4CC66',
	children,
}) => {
	const radius = (size - strokeWidth) / 2;
	const circumference = radius * 2 * Math.PI;
	const offset = circumference - (percentage / 100) * circumference;

	return (
		<div className='relative inline-flex items-center justify-center'>
			<svg width={size} height={size} className='transform -rotate-90'>
				{/* Background circle */}
				<circle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					fill='none'
					stroke='#E5E7EB'
					strokeWidth={strokeWidth}
				/>
				{/* Progress circle */}
				<circle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					fill='none'
					stroke={color}
					strokeWidth={strokeWidth}
					strokeDasharray={circumference}
					strokeDashoffset={offset}
					strokeLinecap='round'
					style={{
						transition: 'stroke-dashoffset 0.5s ease',
					}}
				/>
			</svg>
			<div className='absolute flex flex-col items-center justify-center'>
				{children}
			</div>
		</div>
	);
};

export default CircularProgressBar;
