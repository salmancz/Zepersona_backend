import Joi from 'joi';
import { RoleCode } from '../../database/Role/model';

export default {
	createEmployee: Joi.object().keys({
		name: Joi.string().min(1).max(200).required(),
		email: Joi.string()
			.email()
			.messages({ 'string.email': 'Invalid email' })
			.required(),
		password: Joi.string().min(8).max(20).required(),
		roleCode: Joi.string().valid(...Object.values(RoleCode)),
		profilePicUrl: Joi.string().uri().optional(),
	}),
	getEmployees: Joi.object().keys({
		page: Joi.number().integer().min(1).default(1),
		limit: Joi.number().integer().min(1).max(100).default(10),
		searchQuery: Joi.string().allow('').optional(),
		sortField: Joi.string().valid('name', 'email', 'createdAt').optional(),
		sortOrder: Joi.string().valid('asc', 'desc').optional(),
	}),
	getCandidates: Joi.object().keys({
		page: Joi.number().integer().min(1).default(1),
		limit: Joi.number().integer().min(1).max(100).default(10),
		searchQuery: Joi.string().allow('').optional(),
		sortField: Joi.string()
			.valid('name', 'email', 'designation', 'createdAt', 'rating')
			.optional(),
		sortOrder: Joi.string().valid('asc', 'desc').optional(),
		// Filter parameters
		minRating: Joi.number().min(0).max(5).optional(),
		maxRating: Joi.number().min(0).max(5).optional(),
		skills: Joi.string().optional(),
		jobRole: Joi.string().optional(),
		experience: Joi.string().optional(),
		languages: Joi.string().optional(),
		location: Joi.string().optional(),
		maritalStatus: Joi.string().optional(),
		salaryBandwidth: Joi.string().optional(),
		particularTestsRank: Joi.boolean().optional(),
	}),
	userId: Joi.object()
		.keys({
			id: Joi.string().required(),
		})
		.required(),
};
