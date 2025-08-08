import Joi from 'joi';
import { JoiObjectId } from '../../helpers/validator';

export default {
	getUserPersona: Joi.object().keys({
		userId: JoiObjectId().required(),
	}),
};
