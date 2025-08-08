import JobPostModel, { IJobPost, JobType } from './model';
import { Types } from 'mongoose';

export const createJobPost = async (data: Partial<IJobPost>) => {
	return await JobPostModel.create(data);
};

export const getJobPosts = async ({
	userId,
	page = 1,
	limit = 10,
	filters = {},
}: {
	userId?: Types.ObjectId;
	page?: number;
	limit?: number;
	filters?: {
		salaryFrom?: number;
		salaryTo?: number;
		jobType?: string[];
		company?: string;
		designation?: string;
	};
}) => {
	const filter: any = {};
	if (userId) filter.userId = userId;

	// Only apply filters if they have values
	if (
		filters.salaryFrom !== undefined &&
		filters.salaryFrom !== null &&
		!isNaN(filters.salaryFrom)
	) {
		filter.salary = { $gte: filters.salaryFrom };
	}
	if (
		filters.salaryTo !== undefined &&
		filters.salaryTo !== null &&
		!isNaN(filters.salaryTo)
	) {
		filter.salary = { ...filter.salary, $lte: filters.salaryTo };
	}
	if (filters.jobType?.length && filters.jobType[0] !== '') {
		filter.jobType = { $in: filters.jobType };
	}
	if (filters.company && filters.company.trim() !== '') {
		filter.company = { $regex: filters.company, $options: 'i' };
	}
	if (filters.designation && filters.designation.trim() !== '') {
		filter.designation = { $regex: filters.designation, $options: 'i' };
	}

	const skip = (page - 1) * limit;
	const [jobs, total] = await Promise.all([
		JobPostModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
		JobPostModel.countDocuments(filter),
	]);
	return { jobs, total };
};

export const getJobPostById = async (id: string) => {
	return await JobPostModel.findById(id);
};

export const updateJobPost = async (id: string, data: Partial<IJobPost>) => {
	return await JobPostModel.findByIdAndUpdate(id, data, { new: true });
};

export const deleteJobPost = async (id: string) => {
	return await JobPostModel.findByIdAndDelete(id);
};

export { JobType };
