import express from 'express';
import { ProtectedRequest } from 'app-request';
import { SuccessResponse } from '../../core/ApiResponse';
import asyncHandler from '../../helpers/asyncHandler';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import { BadRequestError } from '../../core/ApiError';
import authentication from '../../auth/authentication';
import ChatRoomRepo from '../../database/ChatRoom/repo';
import ChatRoom from '../../database/ChatRoom/model';
import UserRepo from '../../database/User/repo';
import { RoleCode } from '../../database/Role/model';
import { Types } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import authorize from '../../auth/authorization';

const router = express.Router();

//----------------------------------------------------------------
router.use(authentication);
//----------------------------------------------------------------

// Get all HR users (Internal HR can see External HR and vice versa)
router.get(
	'/hr-users',
	authorize([RoleCode.EXTERNAL_HR, RoleCode.INTERNAL_HR]),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const currentUserRole =
			typeof req.user.role === 'object' && 'code' in req.user.role
				? (req.user.role as any).code
				: undefined;

		// Internal HR can see External HR users and vice versa
		const targetRole =
			currentUserRole === RoleCode.INTERNAL_HR
				? RoleCode.EXTERNAL_HR
				: RoleCode.INTERNAL_HR;

		const hrUsers = await UserRepo.findByRole(targetRole);

		new SuccessResponse('HR users retrieved successfully', hrUsers).send(res);
	}),
);

// Get or create chat room between two HR users
router.post(
	'/room',
	authorize([RoleCode.EXTERNAL_HR, RoleCode.INTERNAL_HR]),
	validator(schema.createOrGetRoom, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { participantId } = req.body;
		const currentUserId = req.user._id;

		// Validate participant exists and is HR
		const participant = await UserRepo.findById(
			new Types.ObjectId(participantId),
		);
		if (!participant) {
			throw new BadRequestError('Participant not found');
		}

		const participantRole = (participant.role as any).code;
		if (
			![RoleCode.INTERNAL_HR, RoleCode.EXTERNAL_HR].includes(participantRole)
		) {
			throw new BadRequestError('Can only chat with HR users');
		}

		// Check if room already exists between these users
		let chatRoom = await ChatRoomRepo.findByParticipants([
			currentUserId,
			new Types.ObjectId(participantId),
		]);

		if (!chatRoom) {
			// Create new room
			const roomId = uuidv4();
			chatRoom = await ChatRoomRepo.create({
				roomId,
				users: [currentUserId, new Types.ObjectId(participantId)],
			} as ChatRoom);
		}

		new SuccessResponse('Chat room retrieved', chatRoom).send(res);
	}),
);

// Get user's chat rooms
router.get(
	'/rooms',
	authorize([RoleCode.EXTERNAL_HR, RoleCode.INTERNAL_HR]),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const chatRooms = await ChatRoomRepo.findByUserId(req.user._id);

		new SuccessResponse('Chat rooms retrieved', chatRooms).send(res);
	}),
);

export default router;
