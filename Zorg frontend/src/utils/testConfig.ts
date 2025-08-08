import { TestType } from '@/types/testTypes';

// Total questions for each test type based on the question ranges in TestPage.tsx
export const TEST_QUESTION_COUNTS: Record<string, number> = {
	[TestType.PRACTICAL_INTELLIGENCE]: 20, // q-1 to q-20
	[TestType.STRESS_MANAGEMENT]: 10, // sm-1 to sm-10
	[TestType.LEARNABILITY]: 50, // l-1 to l-50
	[TestType.MBTI]: 70, // mbti-1 to mbti-70
	[TestType.EMOTIONAL_INTELLIGENCE]: 40, // eq-1 to eq-40
	[TestType.MULTIPLE_INTELLIGENCE]: 90, // mi-1 to mi-90
};

// Helper function to get total questions for a test type
export const getTotalQuestions = (testType: string): number => {
	return TEST_QUESTION_COUNTS[testType] || 0;
};

// Helper function to calculate questions answered from a score
// This is a temporary solution until we have proper progress tracking in the API
export const calculateQuestionsFromScore = (
	score: number,
	testType: string
): number => {
	const totalQuestions = getTotalQuestions(testType);

	// For tests that use percentage scoring (0-100)
	if (
		testType === TestType.PRACTICAL_INTELLIGENCE ||
		testType === TestType.STRESS_MANAGEMENT ||
		testType === TestType.LEARNABILITY
	) {
		// If score > 0, assume test is completed
		return score > 0 ? totalQuestions : 0;
	}

	// For MBTI - either complete (100) or not taken (0)
	if (testType === TestType.MBTI) {
		return score === 100 ? totalQuestions : 0;
	}

	// For Emotional Intelligence (0-160 scale)
	if (testType === TestType.EMOTIONAL_INTELLIGENCE) {
		// If score > 0, assume test is completed
		return score > 0 ? totalQuestions : 0;
	}

	// For Multiple Intelligence (0-900 scale)
	if (testType === TestType.MULTIPLE_INTELLIGENCE) {
		// If score > 0, assume test is completed
		return score > 0 ? totalQuestions : 0;
	}

	return 0;
};
