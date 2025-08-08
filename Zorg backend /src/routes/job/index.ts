import { Router } from 'express';
import asyncHandler from '../../helpers/asyncHandler';
import { SuccessResponse } from '../../core/ApiResponse';
import authentication from '../../auth/authentication';
import authorize from '../../auth/authorization';
import { RoleCode } from '../../database/Role/model';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import { createJobPost, getJobPosts } from '../../database/JobPost/repo';
import { ProtectedRequest } from '../../types/app-request';

const router = Router();

router.use(authentication);

router.post(
	'/',
	authorize([RoleCode.EXTERNAL_HR]),
	validator(schema.createJob, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { designation, location, salary, jobType, company } = req.body;

		const userId = req.user?._id;

		const job = await createJobPost({
			company,
			designation,
			jobType,
			salary,
			location,
			userId,
		});

		new SuccessResponse('Job post created', job).send(res);
	}),
);

router.get(
	'/my',
	authorize([RoleCode.EXTERNAL_HR]),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const userId = req.user?._id;
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 10;
		const filters = {
			salaryFrom:
				req.query.salaryFrom && req.query.salaryFrom !== ''
					? parseInt(req.query.salaryFrom as string)
					: undefined,
			salaryTo:
				req.query.salaryTo && req.query.salaryTo !== ''
					? parseInt(req.query.salaryTo as string)
					: undefined,
			jobType:
				req.query.jobType && req.query.jobType !== ''
					? (req.query.jobType as string).split(',')
					: undefined,
			company:
				req.query.company && req.query.company !== ''
					? (req.query.company as string)
					: undefined,
			designation:
				req.query.designation && req.query.designation !== ''
					? (req.query.designation as string)
					: undefined,
		};

		const { jobs, total } = await getJobPosts({ userId, page, limit, filters });

		return new SuccessResponse('My job posts', {
			jobs,
			total,
			page,
			totalPages: Math.ceil(total / limit),
		}).send(res);
	}),
);

router.get(
	'/all',
	authorize([RoleCode.INTERNAL_HR, RoleCode.ADMIN]),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 10;
		const filters = {
			salaryFrom:
				req.query.salaryFrom && req.query.salaryFrom !== ''
					? parseInt(req.query.salaryFrom as string)
					: undefined,
			salaryTo:
				req.query.salaryTo && req.query.salaryTo !== ''
					? parseInt(req.query.salaryTo as string)
					: undefined,
			jobType:
				req.query.jobType && req.query.jobType !== ''
					? (req.query.jobType as string).split(',')
					: undefined,
			company:
				req.query.company && req.query.company !== ''
					? (req.query.company as string)
					: undefined,
			designation:
				req.query.designation && req.query.designation !== ''
					? (req.query.designation as string)
					: undefined,
		};

		const { jobs, total } = await getJobPosts({ page, limit, filters });

		return new SuccessResponse('All job posts', {
			jobs,
			total,
			page,
			totalPages: Math.ceil(total / limit),
		}).send(res);
	}),
);

export default router;
