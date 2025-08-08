import Joi from 'joi';

export default {
	createCategory: Joi.object().keys({
		name: Joi.string().required().trim().min(2).max(100),
		description: Joi.string().trim().min(10).max(500),
		testType: Joi.string().required(),
	}),

	updateCategory: Joi.object().keys({
		name: Joi.string().optional().trim().min(2).max(100),
		testType: Joi.string().optional(),
		description: Joi.string().optional().trim().min(10).max(500),
	}),

	categoryId: Joi.object().keys({
		categoryId: Joi.string().required(),
	}),

	getCategories: Joi.object().keys({
		page: Joi.number().integer().min(1).optional(),
		limit: Joi.number().integer().min(1).max(100).optional(),
	}),
};
