import express from 'express';
import { OAuth2Client } from 'google-auth-library';
import { SuccessResponse } from '../../core/ApiResponse';
import crypto from 'crypto';
import UserRepo from '../../database/User/repo';
import {
	BadRequestError,
	AuthFailureError,
	ForbiddenError,
} from '../../core/ApiError';
import KeystoreRepo from '../../database/KeyStore/repo';
import { createTokens } from '../../auth/authUtils';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import asyncHandler from '../../helpers/asyncHandler';
import bcrypt from 'bcrypt';
import { getUserData } from './utils';
import { PublicRequest } from '../../types/app-request';
import { googleClient as GoogleClientConfig } from '../../config/index';
import User, { AuthType } from '../../database/User/model';

const googleClient = new OAuth2Client(GoogleClientConfig.clientId);

const router = express.Router();

router.post(
	'/basic',
	validator(schema.credential),
	asyncHandler(async (req: PublicRequest, res) => {
		req.body.email = req.body.email.toLowerCase();

		const user = await UserRepo.findByEmail(req.body.email);
		if (!user) throw new BadRequestError('User is not registered');
		if (!user.password) throw new BadRequestError('Credentials not set');

		let match = false;
		if (req.body.password === user.password) match = true;
		if (await bcrypt.compare(req.body.password, user.password)) match = true;
		if (match === false)
			throw new AuthFailureError('Invalid username or password');

		const accessTokenKey = crypto.randomBytes(64).toString('hex');
		const refreshTokenKey = crypto.randomBytes(64).toString('hex');

		await KeystoreRepo.create(user, accessTokenKey, refreshTokenKey);
		const tokens = await createTokens(user, accessTokenKey, refreshTokenKey);

		await UserRepo.updateLoginTime(user._id);

		const userData = await getUserData(user);

		new SuccessResponse('Login Success', {
			user: userData,
			tokens: tokens,
		}).send(res);
	}),
);

router.post(
	'/google',
	validator(schema.google, ValidationSource.BODY),
	asyncHandler(async (req: PublicRequest, res) => {
		const { token, roleCode } = req.body;

		const ticket = await googleClient.verifyIdToken({
			idToken: token,
			audience: GoogleClientConfig.clientId,
		});

		const payload = ticket.getPayload();

		if (!payload) throw new BadRequestError('Invalid token');

		const email = payload['email'];

		if (!email) throw new BadRequestError('Invalid token');

		let foundUser = await UserRepo.findByEmail(email);

		if (foundUser && foundUser.authType === AuthType.EMAIL) {
			throw new BadRequestError('User is already registered using email');
		}

		if (!foundUser) {
			const createdUser = await UserRepo.create(
				{
					email: email,
					authType: AuthType.GOOGLE,
				} as User,
				roleCode,
			);

			if (!createdUser) throw new BadRequestError('User is not created');

			foundUser = createdUser.user;
		}

		if (!foundUser) throw new BadRequestError('User is not created');

		const accessTokenKey = crypto.randomBytes(64).toString('hex');
		const refreshTokenKey = crypto.randomBytes(64).toString('hex');

		await KeystoreRepo.create(foundUser, accessTokenKey, refreshTokenKey);
		const tokens = await createTokens(
			foundUser,
			accessTokenKey,
			refreshTokenKey,
		);

		await UserRepo.updateLoginTime(foundUser._id);

		const userData = await getUserData(foundUser);

		if (!userData) throw new BadRequestError('User is not created');

		new SuccessResponse('Signup Successful', {
			userData: userData,
			tokens: tokens,
		}).send(res);
	}),
);

export default router;
