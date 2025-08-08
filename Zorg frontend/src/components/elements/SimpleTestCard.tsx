import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TestTypeValue } from '@/types/testTypes';

interface SimpleTestCardProps {
	description: string;
	type: string;
	id: TestTypeValue;
}

const SimpleTestCard: React.FC<SimpleTestCardProps> = ({
	description,
	type,
	id,
}) => {
	const navigate = useNavigate();

	return (
		<div className='bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow'>
			<h3 className='text-lg font-semibold text-gray-800 mb-4'>{type}</h3>

			<p className='text-gray-600 text-sm mb-6'>{description}</p>

			<div className='flex justify-end'>
				<button
					onClick={() => navigate(`/test/${id.toLowerCase()}`)}
					className='px-4 py-2 rounded-lg text-sm bg-primary-yellow hover:opacity-90 transition-opacity'
				>
					Take Test
				</button>
			</div>
		</div>
	);
};

export default SimpleTestCard;
