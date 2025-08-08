import mongoose, { Schema, Document } from 'mongoose';

export enum JobType {
	FULL_TIME = 'FULL_TIME',
	REMOTE = 'REMOTE',
	HYBRID = 'HYBRID',
	PART_TIME = 'PART_TIME',
}

export interface IJobPost extends Document {
	_id: mongoose.Types.ObjectId;
	company: string;
	designation: string;
	jobType: JobType[];
	salary: number;
	location: string;
	userId: mongoose.Types.ObjectId;
	createdAt?: Date;
	updatedAt?: Date;
}

const JobPostSchema: Schema = new Schema<IJobPost>(
	{
		company: { type: String, required: true },
		designation: { type: String, required: true },
		jobType: {
			type: [String],
			enum: Object.values(JobType),
			required: true,
		},
		salary: { type: Number, required: true },
		location: { type: String, required: true },
		userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
	},
	{ timestamps: true },
);

export default mongoose.model<IJobPost>('JobPost', JobPostSchema);
