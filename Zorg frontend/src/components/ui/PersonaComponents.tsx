import React from 'react';

// Star Rating Component
export const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
	const totalStars = 5;
	return (
		<div className='flex gap-1'>
			{[...Array(totalStars)].map((_, index) => (
				<span
					key={index}
					className={`text-lg ${
						index < rating ? 'text-yellow-400' : 'text-gray-300'
					}`}
				>
					★
				</span>
			))}
		</div>
	);
};

// Progress Bar Component
export const ProgressBar: React.FC<{
	value: number;
	max: number;
	label: string;
}> = ({ value, max, label }) => {
	const percentage = (value / max) * 100;
	return (
		<div className='mb-3'>
			<div className='flex justify-between items-center mb-1'>
				<span className='font-medium text-gray-700'>{label}</span>
				<span className='text-sm font-bold text-gray-900'>
					{value}/{max}
				</span>
			</div>
			<div className='w-full bg-gray-200 rounded-full h-2'>
				<div
					className='bg-yellow-400 h-2 rounded-full transition-all duration-300'
					style={{ width: `${percentage}%` }}
				></div>
			</div>
		</div>
	);
};
