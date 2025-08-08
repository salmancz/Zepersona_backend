import { Router } from 'express';
import asyncHandler from '../../helpers/asyncHandler';
import { ProtectedRequest } from '../../types/app-request';
import { BadRequestError } from '../../core/ApiError';
import { SuccessResponse } from '../../core/ApiResponse';
import authentication from '../../auth/authentication';
import authorize from '../../auth/authorization';
import { RoleCode } from '../../database/Role/model';
import UserRepo from '../../database/User/repo';
import User, { AuthType } from '../../database/User/model';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import { Types } from 'mongoose';

const router = Router();

router.use(authentication, authorize([RoleCode.ADMIN]));

router.get(
	'/employees',
	validator(schema.getEmployees, ValidationSource.QUERY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { page, limit, searchQuery, sortField, sortOrder } = req.query;

		const employeesWithPagination = await UserRepo.searchAllEmployees(
			page ? parseInt(page as string) : 1,
			limit ? parseInt(limit as string) : 10,
			searchQuery ? (searchQuery as string) : '',
			sortField as string | undefined,
			sortOrder as 'asc' | 'desc' | undefined,
		);

		new SuccessResponse('success', employeesWithPagination).send(res);
	}),
);

router.post(
	'/employee',
	validator(schema.createEmployee, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { name, email, password, roleCode, profilePicUrl } = req.body;

		const existingUser = await UserRepo.findByEmail(email);

		if (existingUser) throw new BadRequestError('Email is already in use.');

		const newEmployee = await UserRepo.create(
			{
				name,
				email,
				password,
				authType: AuthType.EMAIL,
				profilePicUrl,
			} as User,
			roleCode,
		);

		if (!newEmployee) throw new BadRequestError('Failed to create employee.');

		new SuccessResponse('Employee added successfully.', newEmployee.user).send(
			res,
		);
	}),
);

router.delete(
	'/employee/:id',
	validator(schema.userId, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { id } = req.params;

		const deletedEmployee = await UserRepo.deleteEmployee(
			new Types.ObjectId(id),
		);

		if (!deletedEmployee)
			throw new BadRequestError('Failed to delete employee.');

		new SuccessResponse('Employee deleted successfully.', deletedEmployee).send(
			res,
		);
	}),
);

router.get(
	'/candidates',
	validator(schema.getCandidates, ValidationSource.QUERY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const {
			page,
			limit,
			searchQuery,
			sortField,
			sortOrder,
			minRating,
			maxRating,
			skills,
			jobRole,
			experience,
			languages,
			location,
			maritalStatus,
			salaryBandwidth,
			particularTestsRank,
		} = req.query;

		// Parse filter parameters
		const filters = {
			minRating: minRating ? parseFloat(minRating as string) : undefined,
			maxRating: maxRating ? parseFloat(maxRating as string) : undefined,
			skills: skills
				? (skills as string).split(',').map((s) => s.trim())
				: undefined,
			jobRole: jobRole
				? (jobRole as string).split(',').map((s) => s.trim())
				: undefined,
			experience: experience
				? (experience as string).split(',').map((s) => s.trim())
				: undefined,
			languages: languages
				? (languages as string).split(',').map((s) => s.trim())
				: undefined,
			location: location
				? (location as string).split(',').map((s) => s.trim())
				: undefined,
			maritalStatus: maritalStatus
				? (maritalStatus as string).split(',').map((s) => s.trim())
				: undefined,
			salaryBandwidth: salaryBandwidth
				? (salaryBandwidth as string).split(',').map((s) => s.trim())
				: undefined,
			particularTestsRank: particularTestsRank === 'true',
		};

		const candidatesWithPagination = await UserRepo.searchCandidatesWithAboutMe(
			page ? parseInt(page as string) : 1,
			limit ? parseInt(limit as string) : 10,
			searchQuery ? (searchQuery as string) : '',
			sortField as string | undefined,
			sortOrder as 'asc' | 'desc' | undefined,
			filters,
		);

		new SuccessResponse('success', candidatesWithPagination).send(res);
	}),
);

router.get(
	'/candidates/by-designation',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const candidatesByDesignation = await UserRepo.getCandidatesByDesignation();

		new SuccessResponse(
			'Candidates by designation retrieved successfully.',
			candidatesByDesignation,
		).send(res);
	}),
);

router.get(
	'/candidates/job-roles',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const jobRoles = await UserRepo.getUniqueJobRoles();

		new SuccessResponse(
			'Unique job roles retrieved successfully.',
			jobRoles,
		).send(res);
	}),
);

router.get(
	'/candidates/languages',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const languages = await UserRepo.getUniqueLanguages();

		new SuccessResponse(
			'Unique languages retrieved successfully.',
			languages,
		).send(res);
	}),
);

export default router;
