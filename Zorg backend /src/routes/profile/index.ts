import express from 'express';
import { SuccessResponse } from '../../core/ApiResponse';
import UserRepo from '../../database/User/repo';
import { ProtectedRequest } from 'app-request';
import { BadRequestError } from '../../core/ApiError';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import asyncHandler from '../../helpers/asyncHandler';
import authentication from '../../auth/authentication';
import { Types } from 'mongoose';
import User from '../../database/User/model';

const router = express.Router();

/*-------------------------------------------------------------------------*/
router.use(authentication);
/*-------------------------------------------------------------------------*/

router.get(
	'/my',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const user = await UserRepo.findPrivateProfileById(req.user._id);
		if (!user) throw new BadRequestError('User is not registered');

		return new SuccessResponse('success', user).send(res);
	}),
);

router.get(
	'/:id',
	validator(schema.userId, ValidationSource.PARAM),
	asyncHandler(async (req, res) => {
		const foundUser = await UserRepo.findPublicProfileById(
			new Types.ObjectId(req.params.id),
		);

		if (!foundUser) throw new BadRequestError('User is not registered');

		const obj = {
			...foundUser,
		};

		return new SuccessResponse('success', obj).send(res);
	}),
);

router.put(
	'/',
	validator(schema.profile),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const user = await UserRepo.findPrivateProfileById(req.user._id);
		if (!user) throw new BadRequestError('User not registered');

		await UserRepo.updateInfo({
			_id: req.user._id,
			...req.body,
		} as User);

		return new SuccessResponse('Pprofile updated', req.body).send(res);
	}),
);

router.put(
	'/complete',
	validator(schema.updateCandidateProfile, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const userId = req.user._id;

		const updatedCandidate = await UserRepo.updateCandidateProfile(
			userId,
			req.body,
		);

		return new SuccessResponse(
			'Profile updated successfully',
			updatedCandidate,
		).send(res);
	}),
);

router.put(
	'/complete-external-hr',
	validator(schema.updateExternalHrProfile, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const userId = req.user._id;

		const updatedExternalHr = await UserRepo.updateExternalHrProfile(
			userId,
			req.body,
		);

		return new SuccessResponse(
			'External HR profile updated successfully',
			updatedExternalHr,
		).send(res);
	}),
);

export default router;
