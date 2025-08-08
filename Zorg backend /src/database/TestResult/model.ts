import { Schema, model, Types } from 'mongoose';
import User from '../User/model';

export const DOCUMENT_NAME = 'TestResult';
export const COLLECTION_NAME = 'test_results';

export enum TestType {
	PRACTICAL_INTELLIGENCE = 'practical_intelligence',
	STRESS_MANAGEMENT = 'stress_management',
	LEARNABILITY = 'learnability',
	MBTI = 'mbti',
	EMOTIONAL_INTELLIGENCE = 'emotional_intelligence',
	MULTIPLE_INTELLIGENCE = 'multiple_intelligence',
	SWOT = 'swot',
	CATEGORY_TEST = 'category_test', // New type for dynamic category tests
}

export interface TestResponse {
	questionId: string;
	response: string | number | boolean; // Allow boolean responses
}

export default interface TestResult {
	_id: Types.ObjectId;
	testId: TestType;
	userId: User | Types.ObjectId;
	categoryId?: string; // Optional field for category-based tests
	score: number;
	totalScore?: number;
	interpretation: string;
	responses: (TestResponse | null)[];
	completedAt: Date;
	createdAt?: Date;
	updatedAt?: Date;
	totalQuestions?: number; // Optional field for category tests
	correctAnswers?: number; // Optional field for category tests
}

const TestResponseSchema = new Schema<TestResponse>(
	{
		questionId: { type: String, required: true },
		response: {
			type: Schema.Types.Mixed,
			required: true,
			validate: {
				validator: function (value: any) {
					return (
						typeof value === 'string' ||
						typeof value === 'number' ||
						typeof value === 'boolean'
					);
				},
				message: 'Response must be either a string, number, or boolean',
			},
		},
	},
	{ _id: false },
);

const schema = new Schema<TestResult>(
	{
		testId: {
			type: String,
			required: true,
			enum: Object.values(TestType),
			index: true,
		},
		userId: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},
		categoryId: {
			type: String,
			required: false, // Optional field for category-based tests
			index: true,
		},
		score: {
			type: Number,
			required: true,
			min: 0,
		},
		totalScore: {
			type: Number,
			required: false, // Optional for category tests
			min: 0,
		},
		interpretation: {
			type: String,
			required: true,
			trim: true,
		},
		responses: [
			{
				type: TestResponseSchema,
				default: null,
			},
		],
		completedAt: {
			type: Date,
			required: true,
		},
		totalQuestions: {
			type: Number,
			required: false, // Optional for category tests
		},
		correctAnswers: {
			type: Number,
			required: false, // Optional for category tests
		},
	},
	{
		timestamps: true,
	},
);

// Compound index for efficient queries
schema.index({ userId: 1, testId: 1 });
schema.index({ userId: 1, categoryId: 1 }); // Index for category-based queries
schema.index({ userId: 1, completedAt: -1 });

export const TestResultModel = model<TestResult>(
	DOCUMENT_NAME,
	schema,
	COLLECTION_NAME,
);
