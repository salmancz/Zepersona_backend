import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TestTypeValue } from '@/types/testTypes';

interface TestCardProps {
	questionsAnswered: number;
	totalQuestions: number;
	description: string;
	type: string;
	id: TestTypeValue;
	isSubmitted?: boolean; // Add prop to indicate if test has been submitted
}

const TestCard: React.FC<TestCardProps> = ({
	questionsAnswered,
	totalQuestions,
	description,
	type,
	id,
	isSubmitted = false,
}) => {
	const navigate = useNavigate();
	const progress = Math.round((questionsAnswered / totalQuestions) * 100);

	const handleCardClick = () => {
		// Convert test ID to URL format for test details page
		// TestType enum values like 'practical_intelligence' become 'practical-intelligence'
		const urlTestType = id.replace(/_/g, '-');
		navigate(`/test-details/${urlTestType}`);
	};

	const handleTakeTest = (e: React.MouseEvent) => {
		e.stopPropagation(); // Prevent card click when button is clicked
		navigate(`/test/${id}`);
	};

	return (
		<div
			className='bg-white flex flex-col justify-between rounded-lg p-6 shadow-sm cursor-pointer hover:shadow-md transition-shadow'
			onClick={handleCardClick}
		>
			<div>
				<h3 className='text-lg font-semibold text-gray-800 mb-4'>{type}</h3>

				{/* Progress bar and percentage on same line */}
				<div className='flex items-center gap-4 mb-4'>
					<div className='flex-1 bg-gray-200 h-2 rounded-full'>
						<div
							className='bg-primary-yellow h-full rounded-full'
							style={{ width: `${progress}%` }}
						/>
					</div>
					<span className='font-medium whitespace-nowrap'>
						{isSubmitted
							? `${questionsAnswered}/${totalQuestions}`
							: 'Not taken'}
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

export default TestCard;
