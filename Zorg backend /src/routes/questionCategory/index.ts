import { Router } from 'express';
import asyncHandler from '../../helpers/asyncHandler';
import { SuccessResponse } from '../../core/ApiResponse';
import authentication from '../../auth/authentication';
import authorize from '../../auth/authorization';
import { RoleCode } from '../../database/Role/model';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import {
	createQuestionCategory,
	getQuestionCategories,
	getQuestionCategoryById,
	updateQuestionCategory,
	deleteQuestionCategory,
} from '../../database/QuestionCategory/repo';
import { ProtectedRequest } from '../../types/app-request';
import { Types } from 'mongoose';

const router = Router();

router.use(authentication);

// Create a new question category
router.post(
	'/',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.createCategory, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { name, description, testType } = req.body;

		const createdBy = req.user?._id;

		const category = await createQuestionCategory({
			name,
			description,
			testType,
			createdBy,
		});

		new SuccessResponse(
			'Question category created successfully',
			category,
		).send(res);
	}),
);

// Get all question categories with filters and pagination
router.get(
	'/',
	authorize([RoleCode.INTERNAL_HR, RoleCode.CANDIDATE]),
	validator(schema.getCategories, ValidationSource.QUERY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 10;

		const result = await getQuestionCategories({
			page,
			limit,
		});

		new SuccessResponse(
			'Question categories retrieved successfully',
			result,
		).send(res);
	}),
);

// Get a specific question category by ID
router.get(
	'/:categoryId',
	authorize([RoleCode.INTERNAL_HR, RoleCode.CANDIDATE]),
	validator(schema.categoryId, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { categoryId } = req.params;

		if (!Types.ObjectId.isValid(categoryId)) {
			throw new Error('Invalid category ID');
		}

		const category = await getQuestionCategoryById(
			new Types.ObjectId(categoryId),
		);

		if (!category) {
			throw new Error('Question category not found');
		}

		new SuccessResponse(
			'Question category retrieved successfully',
			category,
		).send(res);
	}),
);

// Update a question category
router.put(
	'/:categoryId',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.categoryId, ValidationSource.PARAM),
	validator(schema.updateCategory, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { categoryId } = req.params;
		const updateData = req.body;

		if (!Types.ObjectId.isValid(categoryId)) {
			throw new Error('Invalid category ID');
		}

		const category = await updateQuestionCategory(
			new Types.ObjectId(categoryId),
			updateData,
		);

		if (!category) {
			throw new Error('Question category not found');
		}

		new SuccessResponse(
			'Question category updated successfully',
			category,
		).send(res);
	}),
);

// Delete a question category
router.delete(
	'/:categoryId',
	authorize([RoleCode.INTERNAL_HR]),
	validator(schema.categoryId, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { categoryId } = req.params;

		if (!Types.ObjectId.isValid(categoryId)) {
			throw new Error('Invalid category ID');
		}

		const category = await deleteQuestionCategory(
			new Types.ObjectId(categoryId),
		);

		if (!category) {
			throw new Error('Question category not found');
		}

		new SuccessResponse('Question category deleted successfully', null).send(
			res,
		);
	}),
);

export default router;
