import React from 'react';
import { useNavigate } from 'react-router-dom';

interface CategoryTestCardProps {
	description: string;
	type: string;
	categoryId: string;
	isSubmitted?: boolean;
	score?: number;
	totalScore?: number;
}

const CategoryTestCard: React.FC<CategoryTestCardProps> = ({
	description,
	type,
	categoryId,
	isSubmitted = false,
	totalScore = 0,
	score = 0,
}) => {
	const navigate = useNavigate();
	const progress = totalScore > 0 ? Math.round((score / totalScore) * 100) : 0;

	const handleCardClick = () => {
		// Navigate to category test page with category ID
		navigate(`/category-test/${categoryId}`);
	};

	const handleTakeTest = (e: React.MouseEvent) => {
		e.stopPropagation(); // Prevent card click when button is clicked
		navigate(`/category-test/${categoryId}`);
	};

	return (
		<div
			className='bg-white flex flex-col justify-between rounded-lg p-6 shadow-sm cursor-pointer hover:shadow-md transition-shadow'
			onClick={handleCardClick}
		>
			<div>
				<div className='flex justify-between items-start'>
					<h3 className='text-lg font-semibold text-gray-800 mb-4'>{type}</h3>
				</div>

				{/* Progress bar and percentage on same line */}
				<div className='flex items-center gap-4 mb-4'>
					<div className='flex-1 bg-gray-200 h-2 rounded-full'>
						<div
							className='bg-primary-yellow h-full rounded-full'
							style={{ width: `${progress}%` }}
						/>
					</div>
					<span className='font-medium whitespace-nowrap'>
						{isSubmitted ? `${score}/${totalScore}` : 'Not taken'}
					</span>
				</div>

				<p className='text-gray-600 text-sm'>{description}</p>
			</div>

			<div className='flex justify-end'>
				<button
					onClick={handleTakeTest}
					className={`px-4 py-2 rounded-lg text-sm transition-opacity ${
						isSubmitted
							? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
							: 'bg-primary-yellow hover:opacity-90'
					}`}
				>
					{isSubmitted ? 'Retake Test' : 'Take Test'}
				</button>
			</div>
		</div>
	);
};

export default CategoryTestCard;
