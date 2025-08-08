import mongoose, { Schema, Document } from 'mongoose';
import { IQuestionCategory } from '../QuestionCategory/model';
import User from '../User/model';

export interface IQuestion extends Document {
	_id: mongoose.Types.ObjectId;
	question: string;
	questionNo: number;
	category: IQuestionCategory | mongoose.Types.ObjectId;
	options?: Array<{
		text: string;
		value: string | number;
		isCorrect?: boolean;
	}>;
	points?: number;
	createdBy: User | mongoose.Types.ObjectId;
	createdAt?: Date;
	updatedAt?: Date;
}

const OptionSchema = new Schema(
	{
		text: { type: String, required: true, trim: true },
		value: { type: Schema.Types.Mixed, required: true },
		isCorrect: { type: Boolean, default: false },
	},
	{ _id: false },
);

const QuestionSchema: Schema = new Schema<IQuestion>(
	{
		question: { type: String, required: true, trim: true },
		questionNo: { type: Number, required: true },
		category: {
			type: Schema.Types.ObjectId,
			ref: 'QuestionCategory',
			required: true,
		},
		options: { type: [OptionSchema], default: [] },
		points: { type: Number, default: 1 },
		createdBy: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
	},
	{ timestamps: true },
);

// Compound index to ensure unique question numbers within a category
QuestionSchema.index({ category: 1, questionNo: 1 }, { unique: true });

export default mongoose.model<IQuestion>('Question', QuestionSchema);
