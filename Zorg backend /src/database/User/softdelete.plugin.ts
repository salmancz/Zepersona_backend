import { Schema, Document, QueryWithHelpers, Aggregate } from 'mongoose';

export interface SoftDeleteDocument extends Document {
	deleted: boolean;
	deletedAt?: Date;
}

export default function softDeletePlugin<T extends SoftDeleteDocument>(
	schema: Schema<T, Document<T>>,
): void {
	schema.add({
		deleted: { type: Boolean, default: false, index: true },
		deletedAt: { type: Date, default: null },
	} as any);

	schema.pre<QueryWithHelpers<any, T>>(/^find/, function () {
		this.where({ deleted: false });
	});
	schema.pre<QueryWithHelpers<any, T>>('countDocuments', function () {
		this.where({ deleted: false });
	});

	schema.pre('aggregate', function (this: Aggregate<any>) {
		this.pipeline().unshift({ $match: { deleted: false } });
	});
}
