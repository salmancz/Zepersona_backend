import { TestType } from '../../database/TestResult/model';

export interface TestConfig {
	id: TestType;
	name: string;
	description: string;
	responseType: 'number' | 'string' | 'mixed';
	scoreRange: {
		min: number;
		max: number;
	};
	questionIdPattern: RegExp;
	validationRules?: {
		responseMin?: number;
		responseMax?: number;
		allowedValues?: (string | number)[];
	};
}

export const TEST_CONFIGS: Record<TestType, TestConfig> = {
	[TestType.STRESS_MANAGEMENT]: {
		id: TestType.STRESS_MANAGEMENT,
		name: 'Stress Management Assessment',
		description: 'Evaluates stress levels and coping mechanisms',
		responseType: 'number',
		scoreRange: { min: 0, max: 40 },
		questionIdPattern: /^sm-\d+$/,
		validationRules: {
			responseMin: 0,
			responseMax: 4,
		},
	},
	[TestType.PRACTICAL_INTELLIGENCE]: {
		id: TestType.PRACTICAL_INTELLIGENCE,
		name: 'Practical Intelligence Test',
		description: 'Assesses problem-solving and practical reasoning abilities',
		responseType: 'string',
		scoreRange: { min: 0, max: 100 },
		questionIdPattern: /^q-\d+$/,
		validationRules: {
			allowedValues: ['A', 'B', 'C', 'D'],
		},
	},
	[TestType.LEARNABILITY]: {
		id: TestType.LEARNABILITY,
		name: 'Big Five Personality Assessment (IPIP-50)',
		description:
			'Measures personality across five major dimensions using standard IPIP-50 formulas',
		responseType: 'mixed',
		scoreRange: { min: 0, max: 100 },
		questionIdPattern: /^l-\d+$/,
		validationRules: {
			responseMin: 1,
			responseMax: 5,
		},
	},
	[TestType.MBTI]: {
		id: TestType.MBTI,
		name: 'Myers-Briggs Type Indicator',
		description:
			'Personality type assessment based on psychological preferences',
		responseType: 'string',
		scoreRange: { min: 0, max: 70 },
		questionIdPattern: /^mbti-\d+$/,
		validationRules: {
			allowedValues: ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P'],
		},
	},
	[TestType.EMOTIONAL_INTELLIGENCE]: {
		id: TestType.EMOTIONAL_INTELLIGENCE,
		name: 'Emotional Intelligence Assessment',
		description: 'Evaluates emotional awareness, management, and social skills',
		responseType: 'number',
		scoreRange: { min: 0, max: 160 },
		questionIdPattern: /^eq-\d+$/,
		validationRules: {
			responseMin: 0,
			responseMax: 4,
		},
	},
	[TestType.MULTIPLE_INTELLIGENCE]: {
		id: TestType.MULTIPLE_INTELLIGENCE,
		name: 'Multiple Intelligence Assessment',
		description:
			'Evaluates 9 different types of intelligence using binary scoring method',
		responseType: 'number',
		scoreRange: { min: 0, max: 900 }, // 9 intelligences × 100 max each
		questionIdPattern: /^mi-\d+$/,
		validationRules: {
			responseMin: 0,
			responseMax: 1,
		},
	},
	[TestType.SWOT]: {
		id: TestType.SWOT,
		name: 'SWOT Analysis',
		description:
			'Strategic planning tool for identifying Strengths, Weaknesses, Opportunities, and Threats',
		responseType: 'string',
		scoreRange: { min: 0, max: 100 }, // Completion score
		questionIdPattern: /^(str_|weak_|opp_|thr_)\d+$/,
		validationRules: {
			// No specific validation rules for text responses
		},
	},
	[TestType.CATEGORY_TEST]: {
		id: TestType.CATEGORY_TEST,
		name: 'Category Test',
		description: 'A generic category-based test configuration.',
		responseType: 'string',
		scoreRange: { min: 0, max: 100 },
		questionIdPattern: /^cat-\d+$/,
		validationRules: {
			// Add specific validation rules if needed
		},
	},
};

export const getTestConfig = (testId: TestType): TestConfig => {
	return TEST_CONFIGS[testId];
};

export const validateTestScore = (testId: TestType, score: number): boolean => {
	const config = getTestConfig(testId);
	return score >= config.scoreRange.min && score <= config.scoreRange.max;
};

export const getInterpretationTemplate = (
	testId: TestType,
	score: number,
): string => {
	const config = getTestConfig(testId);
	const percentage = (score / config.scoreRange.max) * 100;

	switch (testId) {
		case TestType.STRESS_MANAGEMENT:
			if (percentage <= 30)
				return 'Low Stress Level: You handle stress well and maintain good coping mechanisms.';
			if (percentage <= 60)
				return 'Moderate Stress Level: You experience moderate stress. Consider implementing stress management strategies.';
			return 'High Stress Level: You may be experiencing significant stress. Consider seeking support and stress management resources.';

		case TestType.PRACTICAL_INTELLIGENCE:
			if (percentage >= 80)
				return 'Excellent Practical Intelligence: Outstanding problem-solving and reasoning abilities.';
			if (percentage >= 60)
				return 'Good Practical Intelligence: Strong analytical and practical reasoning skills.';
			if (percentage >= 40)
				return 'Average Practical Intelligence: Adequate problem-solving abilities with room for improvement.';
			return 'Developing Practical Intelligence: Focus on enhancing analytical and problem-solving skills.';

		case TestType.LEARNABILITY:
			if (percentage >= 80)
				return 'High Big Five Profile: Well-developed personality traits across multiple dimensions indicating strong adaptability and learning potential.';
			if (percentage >= 60)
				return 'Good Big Five Profile: Balanced personality traits with strong capabilities for learning and adaptation.';
			if (percentage >= 40)
				return 'Average Big Five Profile: Moderate personality development with potential for growth in various dimensions.';
			return 'Developing Big Five Profile: Focus on developing key personality dimensions that support learning and adaptability.';

		case TestType.MBTI:
			return 'MBTI Assessment Completed: Your personality type reflects your natural preferences for how you perceive the world and make decisions.';

		case TestType.EMOTIONAL_INTELLIGENCE:
			if (percentage >= 87.5)
				// 140/160 = 87.5%
				return 'Enhanced Emotional Intelligence: Exceptional emotional awareness and management skills across all domains.';
			if (percentage >= 62.5)
				// 100/160 = 62.5%
				return 'Effective Emotional Intelligence: Strong emotional skills with good awareness and management capabilities.';
			if (percentage >= 37.5)
				// 60/160 = 37.5%
				return 'Developing Emotional Intelligence: Moderate emotional skills with areas for improvement.';
			return 'Area for Enrichment: Focus on developing emotional awareness, management, and social skills.';

		case TestType.MULTIPLE_INTELLIGENCE:
			return 'Multiple Intelligence Assessment Completed: Your profile shows strengths across various intelligence types. Focus on developing areas with lower scores while leveraging your strongest intelligences.';

		default:
			return 'Test completed successfully.';
	}
};
