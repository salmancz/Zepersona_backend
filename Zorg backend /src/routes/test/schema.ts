import Joi from 'joi';
import { JoiObjectId } from '../../helpers/validator';
import { TestType } from '../../database/TestResult/model';
import { getTestConfig } from './config';

// Create dynamic response validation based on test configuration
const createResponseValidation = (testId: TestType) => {
	const config = getTestConfig(testId);

	const baseResponse = {
		questionId: Joi.string().required().pattern(config.questionIdPattern),
	};

	if (config.responseType === 'number') {
		return Joi.object({
			...baseResponse,
			response: Joi.number()
				.required()
				.min(config.validationRules?.responseMin || 1)
				.max(config.validationRules?.responseMax || 10),
		});
	} else if (config.responseType === 'string') {
		const stringValidation = Joi.string().required().min(1);
		return Joi.object({
			...baseResponse,
			response: config.validationRules?.allowedValues
				? stringValidation.valid(...config.validationRules.allowedValues)
				: stringValidation,
		});
	} else {
		// Mixed type - allow both string and number
		return Joi.object({
			...baseResponse,
			response: Joi.alternatives().try(
				Joi.string().required().min(1),
				Joi.number()
					.required()
					.min(config.validationRules?.responseMin || 1)
					.max(config.validationRules?.responseMax || 10),
			),
		});
	}
};

// Custom validation for test-specific rules
const validateTestSubmission = (value: any, helpers: any) => {
	const { testId, score, responses } = value;
	const config = getTestConfig(testId);

	// Validate score range
	if (score < config.scoreRange.min || score > config.scoreRange.max) {
		return helpers.error('custom.invalidScore', {
			min: config.scoreRange.min,
			max: config.scoreRange.max,
		});
	}

	// Validate question IDs match the pattern
	for (const response of responses) {
		if (response && !config.questionIdPattern.test(response.questionId)) {
			return helpers.error('custom.invalidQuestionId', {
				pattern: config.questionIdPattern.toString(),
			});
		}
	}

	return value;
};

const schemas = {
	submitTest: Joi.object()
		.keys({
			testId: Joi.string()
				.required()
				.valid(...Object.values(TestType)),
			// userId removed as it comes from authentication
			score: Joi.number().required().min(0),
			interpretation: Joi.string().required().min(1),
			responses: Joi.array()
				.items(
					Joi.alternatives().try(
						// Stress Management responses (numeric)
						Joi.when(Joi.ref('...testId'), {
							is: TestType.STRESS_MANAGEMENT,
							then: createResponseValidation(TestType.STRESS_MANAGEMENT),
							otherwise: Joi.object().unknown(),
						}),
						// Practical Intelligence responses (string)
						Joi.when(Joi.ref('...testId'), {
							is: TestType.PRACTICAL_INTELLIGENCE,
							then: createResponseValidation(TestType.PRACTICAL_INTELLIGENCE),
							otherwise: Joi.object().unknown(),
						}),
						// Learnability responses (mixed)
						Joi.when(Joi.ref('...testId'), {
							is: TestType.LEARNABILITY,
							then: createResponseValidation(TestType.LEARNABILITY),
							otherwise: Joi.object().unknown(),
						}),
						// Fallback for any test type
						Joi.object({
							questionId: Joi.string().required(),
							response: Joi.alternatives().try(
								Joi.string().required(),
								Joi.number().required(),
							),
						}),
						Joi.valid(null),
					),
				)
				.required()
				.min(1),
			completedAt: Joi.date().iso().required(),
		})
		.custom(validateTestSubmission, 'Test submission validation')
		.messages({
			'custom.invalidScore': 'Score must be between {{#min}} and {{#max}}',
			'custom.invalidQuestionId': 'Question ID must match pattern {{#pattern}}',
		}),

	getUserTests: Joi.object().keys({
		userId: JoiObjectId().required(),
		testId: Joi.string()
			.optional()
			.valid(...Object.values(TestType)),
	}),

	getTestResults: Joi.object().keys({
		page: Joi.number().integer().min(1).default(1),
		limit: Joi.number().integer().min(1).max(100).default(10),
		testId: Joi.string()
			.optional()
			.valid(...Object.values(TestType)),
		userId: JoiObjectId().optional(),
	}),

	getUserScores: Joi.object().keys({
		userId: JoiObjectId().required(),
	}),

	submitCategoryTest: Joi.object()
		.keys({
			categoryId: Joi.string().required().min(1),
			responses: Joi.array()
				.items(
					Joi.object({
						questionId: Joi.string().required().min(1),
						answer: Joi.alternatives()
							.try(Joi.string().min(1), Joi.number(), Joi.boolean())
							.required(),
					}),
				)
				.required()
				.min(1),
		})
		.required(),
};

export default schemas;
