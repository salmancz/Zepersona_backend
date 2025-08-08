import { TestType } from '@/types/testTypes';

export interface TestProgress {
	[key: string]: {
		completed: boolean;
		score?: number;
		completedAt?: string;
	};
}

export interface NextTestInfo {
	nextTest: {
		id: string;
		name: string;
		description: string;
		duration: string;
	} | null;
	isPhaseComplete: boolean;
	isAllComplete: boolean;
	showBreak: boolean;
	currentPhase: number;
}

export interface UserTestScores {
	userId: string;
	practical_intelligence?: number;
	stress_management?: number;
	learnability?: number;
	mbti?: string;
	emotional_intelligence?: number;
	multiple_intelligence?: number;
	swot?: object;
	overallScore?: number;
}

export const PHASE_CONFIG = {
	phase1: {
		title: 'Phase 1',
		tests: [
			{
				id: TestType.LEARNABILITY,
				name: 'Learnability',
				description:
					'Understand your preferred learning methods and adaptability.',
				duration: '10 minutes',
			},
			{
				id: TestType.EMOTIONAL_INTELLIGENCE,
				name: 'Emotional Intelligence',
				description:
					'Evaluate your emotional awareness, management, and social skills.',
				duration: '15 minutes',
			},
			{
				id: TestType.STRESS_MANAGEMENT,
				name: 'Stress Management',
				description:
					'Evaluate your ability to manage stress and cope with pressure.',
				duration: '5 minutes',
			},
			{
				id: TestType.SWOT,
				name: 'SWOT Analysis',
				description:
					'Analyze your Strengths, Weaknesses, Opportunities, and Threats.',
				duration: '20 minutes',
			},
		],
	},
	phase2: {
		title: 'Phase 2',
		tests: [
			{
				id: TestType.MBTI,
				name: 'MBTI',
				description:
					'Assess your personality type and psychological preferences.',
				duration: '25 minutes',
			},
			{
				id: TestType.PRACTICAL_INTELLIGENCE,
				name: 'Practical Intelligence',
				description:
					'Evaluate your practical reasoning and real-world problem solving.',
				duration: '10 minutes',
			},
			{
				id: TestType.MULTIPLE_INTELLIGENCE,
				name: 'Multiple Intelligence',
				description:
					'Discover your strengths across 9 different types of intelligence.',
				duration: '25 minutes',
			},
		],
	},
};

// Convert API response to TestProgress format
export const convertApiDataToProgress = (
	apiData: UserTestScores | undefined,
): TestProgress => {
	if (!apiData) return {};

	const progress: TestProgress = {};

	// Convert each test score to progress format
	if (apiData.learnability !== undefined) {
		progress[TestType.LEARNABILITY] = {
			completed: true,
			score: apiData.learnability,
		};
	}

	if (apiData.emotional_intelligence !== undefined) {
		progress[TestType.EMOTIONAL_INTELLIGENCE] = {
			completed: true,
			score: apiData.emotional_intelligence,
		};
	}

	if (apiData.stress_management !== undefined) {
		progress[TestType.STRESS_MANAGEMENT] = {
			completed: true,
			score: apiData.stress_management,
		};
	}

	if (apiData.swot !== undefined) {
		progress[TestType.SWOT] = {
			completed: true,
			score: 0, // SWOT doesn't have a numeric score
		};
	}

	if (apiData.mbti !== undefined) {
		progress[TestType.MBTI] = {
			completed: true,
			score: 0, // MBTI returns a string, not a numeric score
		};
	}

	if (apiData.practical_intelligence !== undefined) {
		progress[TestType.PRACTICAL_INTELLIGENCE] = {
			completed: true,
			score: apiData.practical_intelligence,
		};
	}

	if (apiData.multiple_intelligence !== undefined) {
		progress[TestType.MULTIPLE_INTELLIGENCE] = {
			completed: true,
			score: apiData.multiple_intelligence,
		};
	}

	return progress;
};

// New function that works with API data
export const getTestProgressFromAPI = (
	apiData: UserTestScores | undefined,
): TestProgress => {
	return convertApiDataToProgress(apiData);
};

export const getNextTest = (
	apiData: UserTestScores | undefined,
	completedTestId: string,
): NextTestInfo => {
	const progress = getTestProgressFromAPI(apiData);

	// Determine which phase the completed test belongs to
	const isPhase1Test = PHASE_CONFIG.phase1.tests.some(
		(test) => test.id === completedTestId,
	);

	const currentPhaseTests = isPhase1Test
		? PHASE_CONFIG.phase1.tests
		: PHASE_CONFIG.phase2.tests;

	// Find next uncompleted test in the current phase
	const nextTestInPhase = currentPhaseTests.find(
		(test) => !progress[test.id]?.completed,
	);

	// Check phase completion status
	const phase1Complete = PHASE_CONFIG.phase1.tests.every(
		(test) => progress[test.id]?.completed,
	);
	const phase2Complete = PHASE_CONFIG.phase2.tests.every(
		(test) => progress[test.id]?.completed,
	);

	// If there's a next test in the current phase, return it
	if (nextTestInPhase) {
		return {
			nextTest: nextTestInPhase,
			isPhaseComplete: false,
			isAllComplete: false,
			showBreak: false,
			currentPhase: isPhase1Test ? 1 : 2,
		};
	}

	// Current phase is complete, determine what to do next
	if (isPhase1Test && phase1Complete) {
		// Phase 1 just completed - show break before Phase 2
		return {
			nextTest: null,
			isPhaseComplete: true,
			isAllComplete: phase2Complete, // true if both phases complete
			showBreak: !phase2Complete, // show break only if Phase 2 not complete yet
			currentPhase: 1,
		};
	} else if (!isPhase1Test && phase2Complete) {
		// Phase 2 just completed - no break, all tests done
		return {
			nextTest: null,
			isPhaseComplete: true,
			isAllComplete: true,
			showBreak: false,
			currentPhase: 2,
		};
	}

	// Fallback case
	return {
		nextTest: null,
		isPhaseComplete: false,
		isAllComplete: phase1Complete && phase2Complete,
		showBreak: false,
		currentPhase: isPhase1Test ? 1 : 2,
	};
};

export const getCurrentPhase = (apiData: UserTestScores | undefined) => {
	const progress = getTestProgressFromAPI(apiData);
	const phase1Complete = PHASE_CONFIG.phase1.tests.every(
		(test) => progress[test.id]?.completed,
	);

	if (!phase1Complete) return 1;
	return 2;
};

export const getTestByType = (testType: string) => {
	const allTests = [...PHASE_CONFIG.phase1.tests, ...PHASE_CONFIG.phase2.tests];
	return allTests.find((test) => test.id === testType);
};

// Updated debug helper function to work with API data
export const debugTestProgress = (apiData: UserTestScores | undefined) => {
	const progress = getTestProgressFromAPI(apiData);
	console.log('=== Debug Test Progress (API Data) ===');
	console.log('API Data:', apiData);
	console.log('Converted Progress:', progress);
	console.log('Phase 1 Tests Status:');
	PHASE_CONFIG.phase1.tests.forEach((test) => {
		console.log(
			`  ${test.name} (${test.id}): ${
				progress[test.id]?.completed ? 'Completed' : 'Not Completed'
			}`,
		);
	});
	console.log('Phase 2 Tests Status:');
	PHASE_CONFIG.phase2.tests.forEach((test) => {
		console.log(
			`  ${test.name} (${test.id}): ${
				progress[test.id]?.completed ? 'Completed' : 'Not Completed'
			}`,
		);
	});
	return progress;
};
