import Joi from 'joi';
import { JobType } from '../../database/JobPost/model';

export default {
	createJob: Joi.object().keys({
		designation: Joi.string().required(),
		location: Joi.string().required(),
		company: Joi.string().required(),
		salary: Joi.number().required(),
		jobType: Joi.array()
			.items(Joi.string().valid(...Object.values(JobType)))
			.required(),
	}),
};
