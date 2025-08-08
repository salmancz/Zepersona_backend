import Joi from 'joi';
import { JoiAuthBearer } from '../../helpers/validator';
import { RoleCode } from '../../database/Role/model';

export default {
	credential: Joi.object().keys({
		email: Joi.string().required().email(),
		password: Joi.string().required().min(6),
	}),
	refreshToken: Joi.object().keys({
		refreshToken: Joi.string().required().min(1),
	}),
	auth: Joi.object()
		.keys({
			authorization: JoiAuthBearer().required(),
		})
		.unknown(true),
	signup: Joi.object().keys({
		email: Joi.string()
			.required()
			.email()
			.messages({ 'string.email': 'Invalid email' }),
		password: Joi.string().required().min(6),
		roleCode: Joi.string()
			.required()
			.valid(RoleCode.CANDIDATE, RoleCode.EXTERNAL_HR),
	}),
	google: Joi.object().keys({
		token: Joi.string().required(),
		roleCode: Joi.string()
			.required()
			.valid(RoleCode.CANDIDATE, RoleCode.EXTERNAL_HR),
	}),
	tokenValidity: Joi.object().keys({
		token: Joi.string().required(),
	}),
	setPassword: Joi.object().keys({
		password: Joi.string().required().min(6),
		token: Joi.string().required(),
	}),
	updatePassword: Joi.object().keys({
		oldPassword: Joi.string().required().min(6),
		newPassword: Joi.string().required().min(6),
	}),
	forgetPassword: Joi.object().keys({
		email: Joi.string().required(),
	}),
};
