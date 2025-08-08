import Joi from 'joi';
import { JoiObjectId } from '../../helpers/validator';

export default {
	createQuestion: Joi.object().keys({
		question: Joi.string().required().trim().min(10).max(1000),
		questionNo: Joi.number().integer().min(1).optional(),
		category: JoiObjectId().required(),
		options: Joi.array()
			.items(
				Joi.object({
					text: Joi.string().required().trim().min(1).max(500),
					value: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
					isCorrect: Joi.boolean().optional(),
				}),
			)
			.optional(),
		points: Joi.number().integer().min(1).optional(),
	}),

	updateQuestion: Joi.object().keys({
		question: Joi.string().optional().trim().min(10).max(1000),
		questionNo: Joi.number().integer().min(1).optional(),
		options: Joi.array()
			.items(
				Joi.object({
					text: Joi.string().required().trim().min(1).max(500),
					value: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
					isCorrect: Joi.boolean().optional(),
				}),
			)
			.optional(),
		points: Joi.number().integer().min(1).optional(),
	}),

	questionId: Joi.object().keys({
		questionId: JoiObjectId().required(),
	}),

	categoryId: Joi.object().keys({
		categoryId: JoiObjectId().required(),
	}),

	getQuestions: Joi.object().keys({
		page: Joi.number().integer().min(1).optional(),
		limit: Joi.number().integer().min(1).max(100).optional(),
		search: Joi.string().optional().allow(''),
	}),

	reorderQuestions: Joi.object().keys({
		questions: Joi.array()
			.items(
				Joi.object({
					questionId: JoiObjectId().required(),
					questionNo: Joi.number().integer().min(1).required(),
				}),
			)
			.required()
			.min(1),
	}),
};
