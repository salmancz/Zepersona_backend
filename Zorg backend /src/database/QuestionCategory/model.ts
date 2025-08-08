import mongoose, { Schema, Document } from 'mongoose';
import User from '../User/model';

export interface IQuestionCategory extends Document {
	_id: mongoose.Types.ObjectId;
	name: string;
	testType: string;
	description: string;
	createdBy: User | mongoose.Types.ObjectId;
	createdAt?: Date;
	updatedAt?: Date;
}

const QuestionCategorySchema: Schema = new Schema<IQuestionCategory>(
	{
		name: { type: String, required: true, trim: true },
		description: { type: String, trim: true },
		testType: {
			type: String,
			required: true,
		},
		createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
	},
	{ timestamps: true },
);

export default mongoose.model<IQuestionCategory>(
	'QuestionCategory',
	QuestionCategorySchema,
);
