import { Schema, model, Types } from 'mongoose';

export const DOCUMENT_NAME = 'Role';
export const COLLECTION_NAME = 'roles';

export enum RoleCode {
	ADMIN = 'ADMIN',
	INTERNAL_HR = 'INTERNAL_HR',
	EXTERNAL_HR = 'EXTERNAL_HR',
	CANDIDATE = 'CANDIDATE',
}

export default interface Role {
	_id: Types.ObjectId;
	code: RoleCode;
	status?: boolean;
	createdAt: Date;
	updatedAt: Date;
}

const schema = new Schema<Role>(
	{
		code: {
			type: Schema.Types.String,
			required: true,
			enum: Object.values(RoleCode),
		},
		status: {
			type: Schema.Types.Boolean,
			default: true,
		},
	},
	{
		timestamps: true,
	},
);

schema.index({ code: 1, status: 1 });

export const RoleModel = model<Role>(DOCUMENT_NAME, schema, COLLECTION_NAME);
