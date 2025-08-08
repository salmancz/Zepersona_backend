import { Server as SocketIOServer } from 'socket.io';
import registerChatEvents from './chatEvents';
import JWT from '../core/JWT';
import { validateTokenData } from '../auth/authUtils';

import UserRepo from '../database/User/repo';
import KeyStoreRepo from '../database/KeyStore/repo';
import { Types } from 'mongoose';
import { TokenExpiredError } from 'jsonwebtoken'; // Add import for TokenExpiredError
import { CustomSocket } from '../types/app-request';

export const userSocketMap: {
	[key: string]: string[];
} = {};

const initializeSocketEvents = (io: SocketIOServer): void => {
	io.on('connection', async (socket: CustomSocket) => {
		try {
			// Try to get token from authorization header first
			let token = socket.handshake.headers['authorization']?.split(' ')[1];

			// Fallback to auth object
			if (!token && socket.handshake.auth?.token) {
				token = socket.handshake.auth.token;
				// Remove 'Bearer ' prefix if present
				if (token && token.startsWith('Bearer ')) {
					token = token.substring(7);
				}
			}

			if (!token) {
				socket.emit('error', { message: 'Token is required' });
				socket.disconnect(true);
				return;
			}

			const payload = await JWT.validate(token, false);

			validateTokenData(payload);

			const user = await UserRepo.findById(new Types.ObjectId(payload.sub));

			if (!user) {
				socket.emit('error', { message: 'unauthorized' });
				socket.disconnect(true);
				return;
			}

			socket.user = user;

			const keystore = await KeyStoreRepo.findforKey(user, payload.prm);

			if (!keystore) {
				socket.emit('error', { message: 'unauthorized' });
				socket.disconnect(true);
				return;
			}

			socket.keystore = keystore;

			if (!userSocketMap[socket.user._id.toString()]) {
				userSocketMap[socket.user._id.toString()] = [];
			}

			userSocketMap[socket.user._id.toString()].push(socket.id);
		} catch (error) {
			if (error instanceof TokenExpiredError) {
				socket.disconnect(true);
			} else {
				socket.disconnect(true);
			}
		}

		registerChatEvents(socket);

		socket.on('disconnect', () => {
			const disconnectedUserId = Object.keys(userSocketMap).find(
				(userId) => userSocketMap[userId].indexOf(socket.id) !== -1,
			);

			if (disconnectedUserId) {
				userSocketMap[disconnectedUserId] = userSocketMap[
					disconnectedUserId
				].filter((id) => id !== socket.id);
			}

			if (userSocketMap[socket.user._id.toString()].length === 0)
				delete userSocketMap[socket.user._id.toString()];

			console.log(`Client disconnected: ${socket.id}`);
		});
	});
};

export default initializeSocketEvents;
