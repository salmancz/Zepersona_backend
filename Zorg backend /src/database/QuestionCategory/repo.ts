import QuestionCategoryModel, { IQuestionCategory } from './model';
import { Types } from 'mongoose';

export const createQuestionCategory = async (
	data: Partial<IQuestionCategory>,
) => {
	return await QuestionCategoryModel.create(data);
};

export const getQuestionCategories = async ({
	page = 1,
	limit = 10,
	createdBy,
}: {
	page?: number;
	limit?: number;
	createdBy?: Types.ObjectId;
}) => {
	const filter: any = {};

	if (createdBy) filter.createdBy = createdBy;

	const skip = (page - 1) * limit;

	const [categories, total] = await Promise.all([
		QuestionCategoryModel.find(filter)
			.populate('createdBy', 'name email')
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(limit)
			.lean(),
		QuestionCategoryModel.countDocuments(filter),
	]);

	return {
		categories,
		total,
		page,
		totalPages: Math.ceil(total / limit),
	};
};

export const getQuestionCategoryById = async (id: Types.ObjectId) => {
	return await QuestionCategoryModel.findById(id)
		.populate('createdBy', 'name email')
		.lean();
};

export const updateQuestionCategory = async (
	id: Types.ObjectId,
	data: Partial<IQuestionCategory>,
) => {
	return await QuestionCategoryModel.findByIdAndUpdate(id, data, { new: true })
		.populate('createdBy', 'name email')
		.lean();
};

export const deleteQuestionCategory = async (id: Types.ObjectId) => {
	return await QuestionCategoryModel.findByIdAndDelete(id);
};

export const getQuestionCategoriesByTestType = async (testType: string) => {
	return await QuestionCategoryModel.find({ testType })
		.populate('createdBy', 'name email')
		.sort({ createdAt: -1 })
		.lean();
};
