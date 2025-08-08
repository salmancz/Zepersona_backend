import React from 'react';
import SimpleTestCard from '@/components/elements/SimpleTestCard';
import { TestType } from '@/types/testTypes';

const TestsPage: React.FC = () => {
	const testCards = [
		{
			description: 'Assess your logical thinking and problem-solving skills.',
			type: 'Practical Intelligence',
			id: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			description:
				'Evaluate your ability to manage stress and cope with pressure.',
			type: 'Stress Management',
			id: TestType.STRESS_MANAGEMENT,
		},
		{
			description:
				'Understand your preferred learning methods and adaptability.',
			type: 'Learnability',
			id: TestType.LEARNABILITY,
		},
		{
			description:
				'Discover your personality type through the Myers-Briggs assessment.',
			type: 'MBTI Personality Test',
			id: TestType.MBTI,
		},
		{
			description:
				'Evaluate your emotional awareness, management, and social skills.',
			type: 'Emotional Intelligence',
			id: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			description:
				'Discover your strengths across 9 different types of intelligence.',
			type: 'Multiple Intelligence',
			id: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			description:
				'Analyze your Strengths, Weaknesses, Opportunities, and Threats.',
			type: 'SWOT Analysis',
			id: TestType.SWOT,
		},
	];

	return (
		<div className='min-h-screen bg-gray-100 p-4 md:p-6 lg:p-8'>
			{/* Test Cards Grid */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-10'>
				{testCards.map((card, index) => (
					<SimpleTestCard
						key={index}
						description={card.description}
						type={card.type}
						id={card.id}
					/>
				))}
			</div>
		</div>
	);
};

export default TestsPage;
