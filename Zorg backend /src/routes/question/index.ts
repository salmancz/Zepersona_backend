import { Router } from 'express';
import asyncHandler from '../../helpers/asyncHandler';
import { SuccessResponse } from '../../core/ApiResponse';
import authentication from '../../auth/authentication';
import authorize from '../../auth/authorization';
import { RoleCode } from '../../database/Role/model';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import {
	createQuestion,
	getQuestionsByCategory,
	getQuestionById,
	updateQuestion,
	deleteQuestion,
	getNextQuestionNumber,
	reorderQuestions,
} from '../../database/Question/repo';
import { ProtectedRequest } from '../../types/app-request';
import { Types } from 'mongoose';

const router = Router();

router.use(authentication);

// Create a new question
router.post(
	'/',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.createQuestion, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { question, questionNo, category, options, points } = req.body;
		const createdBy = req.user?._id;

		let finalQuestionNo = questionNo;
		if (!finalQuestionNo) {
			finalQuestionNo = await getNextQuestionNumber(
				new Types.ObjectId(category),
			);
		}

		const newQuestion = await createQuestion({
			question,
			questionNo: finalQuestionNo,
			category: new Types.ObjectId(category),
			options: options || [],
			points: points || 1,
			createdBy,
		});

		new SuccessResponse('Question created successfully', newQuestion).send(res);
	}),
);

// Get questions by category with pagination and search
router.get(
	'/category/:categoryId',
	authorize([RoleCode.INTERNAL_HR, RoleCode.CANDIDATE]),
	validator(schema.getQuestions, ValidationSource.QUERY),
	validator(schema.categoryId, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { categoryId } = req.params;
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 10;
		const searchQuery = req.query.search as string;

		if (!Types.ObjectId.isValid(categoryId)) {
			throw new Error('Invalid category ID');
		}

		const result = await getQuestionsByCategory({
			categoryId: new Types.ObjectId(categoryId),
			page,
			limit,
			searchQuery,
		});

		new SuccessResponse('Questions retrieved successfully', result).send(res);
	}),
);

// Get a specific question by ID
router.get(
	'/:questionId',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.questionId, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { questionId } = req.params;

		if (!Types.ObjectId.isValid(questionId)) {
			throw new Error('Invalid question ID');
		}

		const question = await getQuestionById(new Types.ObjectId(questionId));

		if (!question) {
			throw new Error('Question not found');
		}

		new SuccessResponse('Question retrieved successfully', question).send(res);
	}),
);

// Update a question
router.put(
	'/:questionId',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.questionId, ValidationSource.PARAM),
	validator(schema.updateQuestion, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { questionId } = req.params;
		const updateData = req.body;

		if (!Types.ObjectId.isValid(questionId)) {
			throw new Error('Invalid question ID');
		}

		const question = await updateQuestion(
			new Types.ObjectId(questionId),
			updateData,
		);

		if (!question) {
			throw new Error('Question not found');
		}

		new SuccessResponse('Question updated successfully', question).send(res);
	}),
);

// Delete a question (soft delete)
router.delete(
	'/:questionId',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.questionId, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { questionId } = req.params;

		if (!Types.ObjectId.isValid(questionId)) {
			throw new Error('Invalid question ID');
		}

		const question = await deleteQuestion(new Types.ObjectId(questionId));

		if (!question) {
			throw new Error('Question not found');
		}

		new SuccessResponse('Question deleted successfully', null).send(res);
	}),
);

// Reorder questions within a category
router.put(
	'/category/:categoryId/reorder',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.categoryId, ValidationSource.PARAM),
	validator(schema.reorderQuestions, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { categoryId } = req.params;
		const { questions } = req.body;

		if (!Types.ObjectId.isValid(categoryId)) {
			throw new Error('Invalid category ID');
		}

		const questionOrders = questions.map((q: any) => ({
			questionId: new Types.ObjectId(q.questionId),
			questionNo: q.questionNo,
		}));

		await reorderQuestions(new Types.ObjectId(categoryId), questionOrders);

		new SuccessResponse('Questions reordered successfully', null).send(res);
	}),
);

export default router;
