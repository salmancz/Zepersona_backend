import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TestType } from '@/types/testTypes';
import emotionalIntelligenceIcon from '@/assets/icons/emotional-intelligence-icon.svg';
import practicalIntelligenceIcon from '@/assets/icons/practical-intelligence.svg';
import analyticalIntelligenceIcon from '@/assets/icons/analytical_intelligence.svg';
import aptitudeIcon from '@/assets/icons/aptitude-icon.svg';

// Test configuration data matching the image structure
const getTestIcon = (testType: TestType) => {
	const iconClassName = 'w-8 h-8 md:w-10 md:h-10 text-primary-yellow';

	switch (testType) {
		case TestType.EMOTIONAL_INTELLIGENCE:
			return (
				<img
					src={emotionalIntelligenceIcon}
					alt='Emotional Intelligence'
					className={iconClassName}
				/>
			);
		case TestType.PRACTICAL_INTELLIGENCE:
			return (
				<img
					src={practicalIntelligenceIcon}
					alt='Practical Intelligence'
					className={iconClassName}
				/>
			);
		case TestType.MULTIPLE_INTELLIGENCE:
			return (
				<img
					src={analyticalIntelligenceIcon}
					alt='Multiple Intelligence'
					className={iconClassName}
				/>
			);
		case TestType.MBTI:
			return <img src={aptitudeIcon} alt='MBTI' className={iconClassName} />;
		case TestType.STRESS_MANAGEMENT:
			return (
				<img
					src={emotionalIntelligenceIcon}
					alt='Stress Management'
					className={iconClassName}
				/>
			);
		case TestType.LEARNABILITY:
			return (
				<img
					src={emotionalIntelligenceIcon}
					alt='Learnability'
					className={iconClassName}
				/>
			);
		case TestType.SWOT:
			return (
				<img
					src={analyticalIntelligenceIcon}
					alt='SWOT Analysis'
					className={iconClassName}
				/>
			);
		default:
			return (
				<img
					src={emotionalIntelligenceIcon}
					alt='Default Test'
					className={iconClassName}
				/>
			);
	}
};

const testConfigs = {
	[TestType.EMOTIONAL_INTELLIGENCE]: {
		title: 'Emotional Intelligence',
		description:
			'Emotional Intelligence is the ability to understand and manage your own emotions and the emotions of others.',
		testImportance:
			'The test is important because it helps you know how emotionally strong and self-aware you are, which is useful for personal growth, better relationships, and career success.',
		beforeYouStart: 'Before You Start',
		guidelines: [
			'Ensure a stable internet connection and fully charged device or backup power.',
			'Check your camera, microphone, keyboard, and browser compatibility in advance.',
			'Most proctored tests track browser activity—avoid multitasking or switching windows.',
			'Stay composed and contact support immediately if you face technical issues.',
			"Ensure you're alone; some platforms may auto-flag extra faces or voices.",
		],
		stats: {
			questions: 30,
			timePerQuestion: '1 min',
			marks: 30,
		},
	},
	[TestType.PRACTICAL_INTELLIGENCE]: {
		title: 'Practical Intelligence',
		description:
			'Practical Intelligence is the ability to solve everyday problems using common sense and real-world knowledge.',
		testImportance:
			'This test measures your ability to handle practical situations efficiently and make sound decisions in real-world scenarios.',
		beforeYouStart: 'Before You Start',
		guidelines: [
			'Ensure a stable internet connection and fully charged device or backup power.',
			'Check your camera, microphone, keyboard, and browser compatibility in advance.',
			'Most proctored tests track browser activity—avoid multitasking or switching windows.',
			'Stay composed and contact support immediately if you face technical issues.',
			"Ensure you're alone; some platforms may auto-flag extra faces or voices.",
		],
		stats: {
			questions: 20,
			timePerQuestion: '30 sec',
			marks: 40,
		},
	},
	[TestType.STRESS_MANAGEMENT]: {
		title: 'Stress Management',
		description:
			'Stress Management assesses your ability to cope with pressure and manage stress effectively in various situations.',
		testImportance:
			'This test helps evaluate how well you handle stressful situations and provides insights into your coping mechanisms.',
		beforeYouStart: 'Before You Start',
		guidelines: [
			'Ensure a stable internet connection and fully charged device or backup power.',
			'Check your camera, microphone, keyboard, and browser compatibility in advance.',
			'Most proctored tests track browser activity—avoid multitasking or switching windows.',
			'Stay composed and contact support immediately if you face technical issues.',
			"Ensure you're alone; some platforms may auto-flag extra faces or voices.",
		],
		stats: {
			questions: 10,
			timePerQuestion: '30 sec',
			marks: 40,
		},
	},
	[TestType.LEARNABILITY]: {
		title: 'Learnability',
		description:
			'Learnability measures your capacity to learn new skills and adapt to changing environments and situations.',
		testImportance:
			'This assessment evaluates your learning agility and adaptability, which are crucial for career growth and development.',
		beforeYouStart: 'Before You Start',
		guidelines: [
			'Ensure a stable internet connection and fully charged device or backup power.',
			'Check your camera, microphone, keyboard, and browser compatibility in advance.',
			'Most proctored tests track browser activity—avoid multitasking or switching windows.',
			'Stay composed and contact support immediately if you face technical issues.',
			"Ensure you're alone; some platforms may auto-flag extra faces or voices.",
		],
		stats: {
			questions: 50,
			timePerQuestion: '12 sec',
			marks: 100,
		},
	},
	[TestType.MBTI]: {
		title: 'MBTI Personality Test',
		description:
			'The Myers-Briggs Type Indicator measures psychological preferences in how people perceive the world and make decisions.',
		testImportance:
			'This test helps you understand your personality type and how you interact with others, which is valuable for team dynamics and career choices.',
		beforeYouStart: 'Before You Start',
		guidelines: [
			'Ensure a stable internet connection and fully charged device or backup power.',
			'Check your camera, microphone, keyboard, and browser compatibility in advance.',
			'Most proctored tests track browser activity—avoid multitasking or switching windows.',
			'Stay composed and contact support immediately if you face technical issues.',
			"Ensure you're alone; some platforms may auto-flag extra faces or voices.",
		],
		stats: {
			questions: 70,
			timePerQuestion: '21 sec',
			marks: 70,
		},
	},
	[TestType.MULTIPLE_INTELLIGENCE]: {
		title: 'Multiple Intelligence',
		description:
			'Multiple Intelligence theory recognizes different types of intelligence and evaluates your strengths across various cognitive domains.',
		testImportance:
			'This test helps identify your unique intelligence strengths and areas for development across different cognitive abilities.',
		beforeYouStart: 'Before You Start',
		guidelines: [
			'Ensure a stable internet connection and fully charged device or backup power.',
			'Check your camera, microphone, keyboard, and browser compatibility in advance.',
			'Most proctored tests track browser activity—avoid multitasking or switching windows.',
			'Stay composed and contact support immediately if you face technical issues.',
			"Ensure you're alone; some platforms may auto-flag extra faces or voices.",
		],
		stats: {
			questions: 90,
			timePerQuestion: '1 min',
			marks: 900,
		},
	},
	[TestType.SWOT]: {
		title: 'SWOT Analysis',
		description:
			'SWOT Analysis is a strategic planning tool that helps you identify your Strengths, Weaknesses, Opportunities, and Threats.',
		testImportance:
			'This assessment helps you develop self-awareness and strategic thinking by analyzing internal and external factors that impact your personal and professional development.',
		beforeYouStart: 'Before You Start',
		guidelines: [
			'Find a quiet space where you can think reflectively about your experiences.',
			'Be honest and specific in your responses for meaningful insights.',
			'Consider both personal and professional aspects when answering.',
			'Take your time to think through each question thoroughly.',
			'Use concrete examples to support your analysis.',
		],
		stats: {
			questions: 24,
			timePerQuestion: '50 sec',
			marks: 'N/A',
		},
	},
};

const TestDetailsPage: React.FC = () => {
	const { testType } = useParams<{ testType: string }>();
	const navigate = useNavigate();

	// Convert URL parameter back to TestType enum value
	// URL format 'practical-intelligence' becomes 'practical_intelligence'
	const testTypeValue = testType?.replace(/-/g, '_') as TestType;
	const config = testConfigs[testTypeValue];

	if (!config) {
		return (
			<div className='min-h-screen bg-gray-100 flex items-center justify-center p-4'>
				<div className='text-center'>
					<h1 className='text-xl md:text-2xl font-bold text-gray-800 mb-4'>
						Test Not Found
					</h1>
					<button
						onClick={() => navigate('/tests')}
						className='px-4 md:px-6 py-2 bg-primary-yellow rounded-lg hover:opacity-90 text-sm md:text-base'
					>
						Back to Tests
					</button>
				</div>
			</div>
		);
	}

	const handleStartTest = () => {
		// Use the converted testTypeValue (enum format) for the test page
		navigate(`/test/${testTypeValue}`);
	};

	// const handleTryForBusiness = () => {
	// 	// Placeholder for business trial functionality
	// 	console.log('Try for Business clicked');
	// };

	return (
		<div className='min-h-screen bg-gray-100 py-4 md:py-6 lg:py-8 px-4'>
			<div className='max-w-7xl mx-auto lg:px-8'>
				{/* Header */}
				<div className='mb-6 lg:mb-8'>
					<div className='bg-[#F4CC661A] border border-primary-yellow rounded-lg p-4 md:p-6 mb-4 md:mb-6 w-full md:max-w-fit'>
						<div className='flex items-center gap-3 md:gap-4 flex-wrap'>
							{getTestIcon(testTypeValue)}
							<h1 className='text-xl md:text-2xl lg:text-3xl font-bold text-primary-yellow break-words'>
								{config.title}
							</h1>
						</div>
					</div>
				</div>

				{/* Main Content */}
				<div className='mb-6 lg:mb-12'>
					<p className='text-gray-700 text-base md:text-lg leading-relaxed mb-3 md:mb-4'>
						{config.description}
					</p>
					<p className='text-gray-700 text-sm md:text-base'>
						{config.testImportance}
					</p>
				</div>

				<div className='grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8'>
					{/* Left Column - Test Info */}
					<div className='lg:col-span-2 space-y-4 md:space-y-6'>
						<h2 className='text-lg md:text-xl font-bold text-gray-800 mb-3 md:mb-4'>
							{config.beforeYouStart}
						</h2>
						<ul className='space-y-2 md:space-y-3'>
							{config.guidelines.map((guideline, index) => (
								<li
									key={index}
									className='text-gray-700 leading-relaxed text-sm md:text-base'
								>
									{guideline}
								</li>
							))}
						</ul>

						{/* Action Buttons */}
						<div className='pt-4 md:pt-6'>
							<button
								onClick={handleStartTest}
								className='bg-primary-yellow hover:opacity-90 text-black font-bold py-3 px-6 md:px-8 rounded-lg transition-all duration-200 w-full md:w-auto text-sm md:text-base'
							>
								Enroll for Free
							</button>
						</div>
					</div>

					{/* Right Column - Test Stats */}
					<div className='lg:col-span-1'>
						<div className='bg-[#DADADA33] rounded-lg p-4 md:p-6 shadow-sm border border-[#DADADA]'>
							<div className='space-y-4 md:space-y-6'>
								{/* Questions */}
								<div className='flex items-center justify-between'>
									<div className='flex items-center gap-3'>
										<div className='w-6 h-6 md:w-8 md:h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0'>
											<svg
												className='w-3 h-3 md:w-5 md:h-5 text-gray-600'
												fill='none'
												stroke='currentColor'
												viewBox='0 0 24 24'
											>
												<path
													strokeLinecap='round'
													strokeLinejoin='round'
													strokeWidth={2}
													d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
												/>
											</svg>
										</div>
										<div className='flex flex-col min-w-0'>
											<span className='font-bold text-xl md:text-2xl text-gray-800'>
												{config.stats.questions}
											</span>
											<span className='text-gray-700 text-xs md:text-sm leading-tight'>
												Multiple Choice Questions
											</span>
										</div>
									</div>
								</div>

								{/* Time per question */}
								<div className='flex items-center justify-between'>
									<div className='flex items-center gap-3'>
										<div className='w-6 h-6 md:w-8 md:h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0'>
											<svg
												className='w-3 h-3 md:w-5 md:h-5 text-gray-600'
												fill='none'
												stroke='currentColor'
												viewBox='0 0 24 24'
											>
												<path
													strokeLinecap='round'
													strokeLinejoin='round'
													strokeWidth={2}
													d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
												/>
											</svg>
										</div>
										<div className='flex flex-col min-w-0'>
											<span className='font-bold text-xl md:text-2xl text-gray-800'>
												{config.stats.timePerQuestion}
											</span>
											<span className='text-gray-700 text-xs md:text-sm'>
												Per Question
											</span>
										</div>
									</div>
								</div>

								{/* Marks */}
								<div className='flex items-center justify-between'>
									<div className='flex items-center gap-3'>
										<div className='w-6 h-6 md:w-8 md:h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0'>
											<svg
												className='w-3 h-3 md:w-5 md:h-5 text-gray-600'
												fill='none'
												stroke='currentColor'
												viewBox='0 0 24 24'
											>
												<path
													strokeLinecap='round'
													strokeLinejoin='round'
													strokeWidth={2}
													d='M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z'
												/>
											</svg>
										</div>
										<div className='flex flex-col min-w-0'>
											<span className='font-bold text-xl md:text-2xl text-gray-800'>
												{config.stats.marks}
											</span>
											<span className='text-gray-700 text-xs md:text-sm'>
												Marks
											</span>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default TestDetailsPage;
