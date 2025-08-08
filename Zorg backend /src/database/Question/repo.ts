import QuestionModel, { IQuestion } from './model';
import { Types } from 'mongoose';

export const createQuestion = async (data: Partial<IQuestion>) => {
	return await QuestionModel.create(data);
};

export const getQuestionsByCategory = async ({
	categoryId,
	page = 1,
	limit = 10,
	searchQuery,
}: {
	categoryId: Types.ObjectId;
	page?: number;
	limit?: number;
	searchQuery?: string;
}) => {
	const filter: any = {
		category: categoryId,
		isActive: true,
	};

	if (searchQuery) {
		filter.question = { $regex: searchQuery, $options: 'i' };
	}

	const skip = (page - 1) * limit;

	const [questions, total] = await Promise.all([
		QuestionModel.find(filter)
			.populate('category', 'name testType')
			.populate('createdBy', 'name email')
			.sort({ questionNo: 1 })
			.skip(skip)
			.limit(limit)
			.lean(),
		QuestionModel.countDocuments(filter),
	]);

	return {
		questions,
		total,
		page,
		totalPages: Math.ceil(total / limit),
	};
};

export const getQuestionById = async (id: Types.ObjectId) => {
	return await QuestionModel.findById(id)
		.populate('category', 'name testType')
		.populate('createdBy', 'name email')
		.lean();
};

export const updateQuestion = async (
	id: Types.ObjectId,
	data: Partial<IQuestion>,
) => {
	return await QuestionModel.findByIdAndUpdate(id, data, { new: true })
		.populate('category', 'name testType')
		.populate('createdBy', 'name email')
		.lean();
};

export const deleteQuestion = async (id: Types.ObjectId) => {
	// Soft delete by setting isActive to false
	return await QuestionModel.findByIdAndUpdate(
		id,
		{ isActive: false },
		{ new: true },
	);
};

export const getNextQuestionNumber = async (categoryId: Types.ObjectId) => {
	const lastQuestion = await QuestionModel.findOne(
		{ category: categoryId },
		{},
		{ sort: { questionNo: -1 } },
	);

	return lastQuestion ? lastQuestion.questionNo + 1 : 1;
};

export const reorderQuestions = async (
	categoryId: Types.ObjectId,
	questionOrders: Array<{ questionId: Types.ObjectId; questionNo: number }>,
) => {
	const bulkOps = questionOrders.map(({ questionId, questionNo }) => ({
		updateOne: {
			filter: { _id: questionId, category: categoryId },
			update: { questionNo },
		},
	}));

	return await QuestionModel.bulkWrite(bulkOps);
};
