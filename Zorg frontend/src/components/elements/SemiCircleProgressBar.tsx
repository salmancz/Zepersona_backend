import React from 'react';

interface SemiCircleProgressBarProps {
	percentage: number;
	size?: number;
	strokeWidth?: number;
	color?: string;
	word?: string;
}

const SemiCircleProgressBar: React.FC<SemiCircleProgressBarProps> = ({
	percentage,
	size = 150,
	strokeWidth = 15,
	color = '#F4CC66',
	word,
}) => {
	const radius = (size - strokeWidth) / 2;
	const startAngle = -200; // Extend beyond 180 degrees
	const endAngle = 20; // Extend beyond 180 degrees
	const circumference =
		radius * Math.PI * ((Math.abs(startAngle) + Math.abs(endAngle)) / 180);
	const semiCircumference = circumference;
	const strokeDashoffset =
		semiCircumference - (percentage / 100) * semiCircumference;

	// Function to calculate path
	const describeArc = (
		x: number,
		y: number,
		radius: number,
		startAngle: number,
		endAngle: number
	) => {
		const start = polarToCartesian(x, y, radius, endAngle);
		const end = polarToCartesian(x, y, radius, startAngle);
		const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
		return [
			'M',
			start.x,
			start.y,
			'A',
			radius,
			radius,
			0,
			largeArcFlag,
			0,
			end.x,
			end.y,
		].join(' ');
	};

	// Helper function to convert polar coordinates to cartesian
	const polarToCartesian = (
		centerX: number,
		centerY: number,
		radius: number,
		angleInDegrees: number
	) => {
		const angleInRadians = ((angleInDegrees - 180) * Math.PI) / 180.0;
		return {
			x: centerX + radius * Math.cos(angleInRadians),
			y: centerY + radius * Math.sin(angleInRadians),
		};
	};

	const pathD = describeArc(size / 2, size / 2, radius, startAngle, endAngle);

	return (
		<div className='relative' style={{ width: size, height: size / 2 }}>
			<svg
				width={size}
				height={size / 2}
				style={{ overflow: 'visible', transform: 'rotate(180deg) scaleX(-1)' }}
			>
				{/* Background path */}
				<path
					d={pathD}
					fill='none'
					stroke='#E5E7EB'
					strokeWidth={strokeWidth}
					strokeLinecap='round'
				/>
				{/* Progress path */}
				<path
					d={pathD}
					fill='none'
					stroke={color}
					strokeWidth={strokeWidth}
					strokeDasharray={semiCircumference}
					strokeDashoffset={strokeDashoffset}
					strokeLinecap='round'
				/>
			</svg>
			<div
				className='absolute inset-0 flex flex-col items-center'
				style={{ transform: 'translateY(-50%)' }}
			>
				<div className='h-12 flex items-center'>
					<span className='text-3xl font-bold'>{Math.round(percentage)}%</span>
				</div>
				<div className='h-2 flex items-center'>
					{word && (
						<span className='text-sm font-semibold text-[#00000099]'>
							{word}
						</span>
					)}
				</div>
			</div>
		</div>
	);
};

export default SemiCircleProgressBar;
