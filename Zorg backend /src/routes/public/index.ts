import express from 'express';
import { SuccessResponse } from '../../core/ApiResponse';
import { PublicRequest } from 'app-request';
import { BadRequestError, NoDataError } from '../../core/ApiError';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import asyncHandler from '../../helpers/asyncHandler';
import UserRepo from '../../database/User/repo';
import TestResultRepo from '../../database/TestResult/repo';
import AboutMeRepo from '../../database/AboutMe/repo';
import { Types } from 'mongoose';

const router = express.Router();

/*-------------------------------------------------------------------------*/
// No authentication required for public routes
/*-------------------------------------------------------------------------*/

router.get(
	'/persona/:userId',
	validator(schema.getUserPersona, ValidationSource.PARAM),
	asyncHandler(async (req: PublicRequest, res) => {
		const { userId } = req.params;

		if (!Types.ObjectId.isValid(userId)) {
			throw new BadRequestError('Invalid user ID');
		}

		const userObjectId = new Types.ObjectId(userId);

		// Get user's public profile
		const userProfile = await UserRepo.findPublicProfileById(userObjectId);
		if (!userProfile) {
			throw new NoDataError('User not found');
		}

		// Get user's test scores
		const testScores = await TestResultRepo.getUserScores(userObjectId);

		// Get user's about me data
		const aboutMeData = await AboutMeRepo.findByUserId(userObjectId);

		// Prepare combined response
		const personaData = {
			profile: userProfile,
			testScores: testScores || {},
			aboutMe: aboutMeData || null,
		};

		return new SuccessResponse(
			'Persona data retrieved successfully',
			personaData,
		).send(res);
	}),
);

export default router;
