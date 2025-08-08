import Joi from 'joi';
import { JoiObjectId } from '../../helpers/validator';

export default {
	createOrGetRoom: Joi.object().keys({
		participantId: JoiObjectId().required(),
	}),
};
