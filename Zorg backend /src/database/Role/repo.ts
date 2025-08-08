import { Types } from 'mongoose';
import Role, { RoleCode, RoleModel } from './model';

async function findByCode(code: RoleCode): Promise<Role | null> {
	return RoleModel.findOne({ code: code }).lean().exec();
}

async function findByCodes(codes: RoleCode[]): Promise<Role[]> {
	return RoleModel.find({ code: { $in: codes } })
		.lean()
		.exec();
}

async function findFieldsById(
	id: Types.ObjectId,
	...fields: string[]
): Promise<Role | null> {
	return RoleModel.findById(id).select(fields).lean().exec();
}

export default {
	findByCode,
	findByCodes,
	findFieldsById,
};
