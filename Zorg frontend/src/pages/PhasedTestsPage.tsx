import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { PHASE_CONFIG, TestProgress } from '@/utils/testProgress';
import { useGetUserTestScoresQuery } from '@/api/testApiSlice';
import { TestType } from '@/types/testTypes';
import emotionalIntelligenceIcon from '@/assets/icons/emotional-intelligence-icon.svg';
import aptitudeIcon from '@/assets/icons/aptitude-icon.svg';
import analyticalIntelligenceIcon from '@/assets/icons/analytical_intelligence.svg';
import practicalIntelligenceIcon from '@/assets/icons/practical-intelligence.svg';

// Define the test configuration interface
interface TestConfig {
	id: string;
	name: string;
	description: string;
	duration: string;
}

const PhasedTestsPage: React.FC = () => {
	const navigate = useNavigate();
	const user = useSelector((state: RootState) => state.auth.user);

	// Fetch user test scores from API
	const { data: scoresData, isLoading: scoresLoading } =
		useGetUserTestScoresQuery(user?._id || '', {
			skip: !user?._id,
		});

	const userScores = scoresData?.data;

	// Create test progress state from API data
	const testProgress: TestProgress = {
		[TestType.LEARNABILITY]: {
			completed: !!userScores?.learnability,
			score: userScores?.learnability,
		},
		[TestType.EMOTIONAL_INTELLIGENCE]: {
			completed: !!userScores?.emotional_intelligence,
			score: userScores?.emotional_intelligence,
		},
		[TestType.STRESS_MANAGEMENT]: {
			completed: !!userScores?.stress_management,
			score: userScores?.stress_management,
		},
		[TestType.SWOT]: {
			completed: !!userScores?.swot,
			score: userScores?.swot ? 100 : undefined, // SWOT doesn't have numeric score, set default when completed
		},
		[TestType.MBTI]: {
			completed: !!userScores?.mbti,
			score: userScores?.mbti ? 100 : undefined, // MBTI is a string, so we set a default score
		},
		[TestType.PRACTICAL_INTELLIGENCE]: {
			completed: !!userScores?.practical_intelligence,
			score: userScores?.practical_intelligence,
		},
		[TestType.MULTIPLE_INTELLIGENCE]: {
			completed: !!userScores?.multiple_intelligence,
			score: userScores?.multiple_intelligence,
		},
	};

	const getPhaseStatus = (phaseTests: TestConfig[]) => {
		const completedTests = phaseTests.filter(
			(test) => testProgress[test.id]?.completed,
		);
		return {
			completed: completedTests.length,
			total: phaseTests.length,
			isComplete: completedTests.length === phaseTests.length,
		};
	};

	const getNextTest = (phaseTests: TestConfig[]) => {
		return phaseTests.find((test) => !testProgress[test.id]?.completed);
	};

	const handleStartPhase = (phaseTests: TestConfig[]) => {
		const nextTest = getNextTest(phaseTests);
		if (nextTest) {
			navigate(`/test/${nextTest.id.toLowerCase()}`);
		}
	};

	const handleTestStart = (testId: string) => {
		navigate(`/test-details/${testId.toLowerCase()}`);
	};

	const phase1Status = getPhaseStatus(PHASE_CONFIG.phase1.tests);
	const phase2Status = getPhaseStatus(PHASE_CONFIG.phase2.tests);

	// Get test abbreviations for the cards
	const getTestAbbreviation = (testName: string) => {
		const abbreviations: { [key: string]: string } = {
			Learnability: 'Learnability',
			'Emotional Intelligence': 'Emotional Intelligence',
			'Stress Management': 'Stress Management',
			'SWOT Analysis': 'SWOT Analysis',
			MBTI: 'MBTI',
			'Practical Intelligence': 'Practical Intelligence',
			'Multiple Intelligence': 'Multiple Intelligence',
		};
		return abbreviations[testName] || testName;
	};

	// Get test icons
	const getTestIcon = (testName: string) => {
		const iconClassName = 'w-8 h-8 lg:w-10 lg:h-10';

		switch (testName) {
			case 'Emotional Intelligence':
				return (
					<img
						src={emotionalIntelligenceIcon}
						alt='Emotional Intelligence'
						className={iconClassName}
					/>
				);
			case 'Practical Intelligence':
				return (
					<img
						src={practicalIntelligenceIcon}
						alt='Practical Intelligence'
						className={iconClassName}
					/>
				);
			case 'Multiple Intelligence':
				return (
					<img
						src={analyticalIntelligenceIcon}
						alt='Multiple Intelligence'
						className={iconClassName}
					/>
				);
			case 'MBTI':
				return <img src={aptitudeIcon} alt='MBTI' className={iconClassName} />;
			case 'SWOT Analysis':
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
						alt='Emotional Intelligence'
						className={iconClassName}
					/>
				);
		}
	};

	const renderPhase = (
		phaseConfig: typeof PHASE_CONFIG.phase1,
		phaseStatus: ReturnType<typeof getPhaseStatus>,
	) => {
		return (
			<div className={``}>
				{/* Phase Header */}
				<div className='flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 lg:mb-6 gap-4'>
					<div>
						<h2 className='text-xl md:text-2xl font-bold text-gray-800 mb-1'>
							{phaseConfig.title}
						</h2>
					</div>
					<button
						onClick={() => handleStartPhase(phaseConfig.tests)}
						disabled={phaseStatus.isComplete}
						className={`px-4 md:px-6 py-2 md:py-3 rounded-lg font-bold transition-all duration-200 text-sm md:text-base ${
							phaseStatus.isComplete
								? 'bg-green-100 text-green-700 cursor-default border border-green-200'
								: 'bg-primary-yellow hover:bg-yellow-500 text-neutral-black hover:shadow-md transform hover:scale-105'
						}`}
					>
						{phaseStatus.isComplete
							? '✓ Complete'
							: phaseStatus.completed > 0
							? 'Continue'
							: 'Start'}
					</button>
				</div>

				{/* Test Cards */}
				<div className='bg-white rounded-lg shadow-sm'>
					<div className='p-4 md:p-6 lg:p-8'>
						{/* Progress indicators with connecting lines */}
						<div className='relative mb-8 lg:mb-12 mx-4 md:mx-16 lg:mx-28'>
							{/* Connection lines - positioned behind circles */}
							{phaseConfig.tests.length > 1 && (
								<div className='absolute top-5 md:top-6 left-0 right-0 flex items-center justify-between px-3 md:px-7 z-0'>
									{phaseConfig.tests.slice(0, -1).map((_, index) => {
										return (
											<div key={index} className='flex-1 mx-3 md:mx-7'>
												<div
													className={`h-0.5 md:h-1 w-full transition-colors bg-[#DADADA]`}
												></div>
											</div>
										);
									})}
								</div>
							)}

							{/* Progress circles */}
							<div
								className={`flex items-center justify-between relative z-10`}
							>
								{phaseConfig.tests.map((_, index) => {
									return (
										<div key={index} className='flex flex-col items-center'>
											<div
												className={`w-10 h-10 md:w-14 md:h-14 rounded-full border flex items-center justify-center text-sm md:text-xl font-bold mb-2 md:mb-3 transition-all border-[#0000007D] text-[#0000007D]`}
											>
												0{String(index + 1)}
											</div>
										</div>
									);
								})}
							</div>
						</div>

						{/* Test Cards Grid */}
						<div
							className={`grid gap-4 lg:gap-6 ${
								phaseConfig.tests.length === 4
									? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
									: phaseConfig.tests.length === 3
									? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
									: 'grid-cols-1 sm:grid-cols-2'
							}`}
						>
							{phaseConfig.tests.map((test, index) => {
								const isCompleted = testProgress[test.id]?.completed;
								const isActive =
									!isCompleted &&
									(index === 0 ||
										phaseConfig.tests
											.slice(0, index)
											.every((t) => testProgress[t.id]?.completed));

								return (
									<div
										key={test.id}
										className={`relative flex flex-col bg-white rounded-xl p-4 lg:p-6 border transition-all duration-200 transform border-[#0000001A] gap-3 lg:gap-4 ${
											isCompleted || isActive
												? 'opacity-100'
												: 'opacity-50 cursor-not-allowed'
										}`}
									>
										<div className='text-sm lg:text-base mb-1 lg:mb-2'>
											Step {index + 1}
										</div>

										{/* Test icon with responsive size */}
										<div className='flex items-center justify-start w-12 h-12 lg:w-16 lg:h-16 rounded-xl bg-white shadow-sm mb-3 lg:mb-4'>
											<div className=''>{getTestIcon(test.name)}</div>
										</div>

										{/* Test name */}
										<h3 className='flex-grow font-bold text-gray-800 text-lg lg:text-2xl mb-2 lg:mb-3 leading-tight text-left'>
											{getTestAbbreviation(test.name)}
										</h3>

										{/* Action Button */}
										<button
											onClick={() => handleTestStart(test.id)}
											disabled={!isActive && !isCompleted}
											className={`w-full py-2 lg:py-3 px-3 lg:px-4 text-xs lg:text-sm font-bold rounded-lg transition-all duration-200 border border-slate-950`}
										>
											{isCompleted ? '✓ Completed' : 'Take Test'}
										</button>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			</div>
		);
	};

	return (
		<div className='min-h-screen bg-primary-coral p-4 md:p-6 lg:p-8'>
			<div className='max-w-7xl mx-auto'>
				{/* Header */}
				<div className='mb-6 lg:mb-8'>
					<h1 className='text-xl md:text-2xl font-bold text-gray-800 mb-2'>
						Hello, {user?.name || 'User'}
					</h1>
					<p className='text-sm md:text-base text-gray-600'>
						Please attend all the tests!
					</p>
				</div>

				{/* Loading State */}
				{scoresLoading ? (
					<div className='space-y-6 lg:space-y-8'>
						{/* Loading skeleton for phases */}
						{[1, 2].map((phase) => (
							<div
								key={phase}
								className='bg-white rounded-lg shadow-sm p-4 lg:p-8'
							>
								<div className='flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 lg:mb-6 gap-4'>
									<div className='h-6 lg:h-8 bg-gray-200 rounded w-32 animate-pulse'></div>
									<div className='h-8 lg:h-10 bg-gray-200 rounded w-24 animate-pulse'></div>
								</div>

								{/* Progress skeleton */}
								<div className='relative mb-8 lg:mb-12 mx-4 md:mx-16 lg:mx-28'>
									<div className='flex items-center justify-between'>
										{Array.from({ length: phase === 1 ? 4 : 2 }, (_, index) => (
											<div key={index} className='flex flex-col items-center'>
												<div className='w-10 h-10 md:w-14 md:h-14 rounded-full bg-gray-200 animate-pulse mb-2 md:mb-3'></div>
											</div>
										))}
									</div>
								</div>

								{/* Cards skeleton */}
								<div
									className={`grid gap-4 lg:gap-6 ${
										phase === 1
											? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
											: 'grid-cols-1 sm:grid-cols-2'
									}`}
								>
									{Array.from({ length: phase === 1 ? 4 : 2 }, (_, index) => (
										<div
											key={index}
											className='bg-white rounded-xl p-4 lg:p-6 border border-gray-200 animate-pulse'
										>
											<div className='h-3 lg:h-4 bg-gray-200 rounded w-16 mb-3 lg:mb-4'></div>
											<div className='w-12 h-12 lg:w-16 lg:h-16 bg-gray-200 rounded-xl mb-3 lg:mb-4'></div>
											<div className='h-5 lg:h-6 bg-gray-200 rounded w-3/4 mb-3 lg:mb-4'></div>
											<div className='h-8 lg:h-10 bg-gray-200 rounded w-full'></div>
										</div>
									))}
								</div>
							</div>
						))}
					</div>
				) : (
					/* Phase Sections */
					<div className='space-y-6 lg:space-y-8'>
						{/* Phase 1 */}
						{renderPhase(PHASE_CONFIG.phase1, phase1Status)}

						{/* Phase 2 */}
						{renderPhase(PHASE_CONFIG.phase2, phase2Status)}
					</div>
				)}
			</div>
		</div>
	);
};

export default PhasedTestsPage;
