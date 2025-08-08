import React from 'react';
import { useNavigate } from 'react-router-dom';

interface QuestionCategoryCardProps {
	_id: string;
	name: string;
	description: string;
	testType: string;
}

const QuestionCategoryCard: React.FC<QuestionCategoryCardProps> = ({
	_id,
	name,
	testType,
}) => {
	const navigate = useNavigate();

	const handleCardClick = () => {
		navigate(`/questions/${_id}`);
	};

	return (
		<div
			className='bg-white rounded-xl px-3 sm:px-4 py-6 sm:py-8 border border-[#0000001A] flex flex-col items-start justify-between cursor-pointer hover:shadow-lg transition-shadow'
			onClick={handleCardClick}
		>
			<div>
				<div className='mb-2 text-4xl sm:text-5xl lg:text-6xl font-bold text-[#00000066]'>
					{name.charAt(0).toUpperCase()}
				</div>
				<div className='mb-4 sm:mb-5'>
					<h3 className='text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 leading-tight'>
						{name}
					</h3>
				</div>
			</div>
			<div className='inline-block bg-primary-yellow text-sm sm:text-base font-medium px-3 sm:px-4 py-2 rounded-xl'>
				{testType}
			</div>
		</div>
	);
};

export default QuestionCategoryCard;
