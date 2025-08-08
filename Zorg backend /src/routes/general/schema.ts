import Joi from 'joi';

export default {
	preSignedUrl: Joi.object().keys({
		type: Joi.string().valid('ASSET', 'PORTFOLIO').required(),
		extension: Joi.string().required(),
		mimeType: Joi.string().required(),
	}),
	deleteFile: Joi.object().keys({
		objectKey: Joi.string().uri().required(),
	}),
	getCountryById: Joi.object().keys({
		countryId: Joi.number().required().min(1),
	}),
	citiesByCountryId: Joi.object().keys({
		countryId: Joi.number().required().min(1),
	}),
	cityById: Joi.object().keys({
		cityId: Joi.number().required().min(1),
	}),
	getFilesByFolder: Joi.object().keys({
		folderName: Joi.string().min(14).required(),
	}),
};
