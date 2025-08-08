import { Request } from 'express';
import { Socket } from 'socket.io';
import User from '../database/User/model';
import Keystore from '../database/KeyStore/model';
import ApiKey from '../database/ApiKey/model';
import { RoleCode } from '../database/Role/model';

declare interface PublicRequest extends Request {
	apiKey: ApiKey;
}

declare interface RoleRequest extends PublicRequest {
	currentRoleCodes: RoleCode[];
}

declare interface ProtectedRequest extends RoleRequest {
	user: User;
	accessToken: string;
	keystore: Keystore;
}

declare interface Tokens {
	accessToken: string;
	refreshToken: string;
}

declare interface CustomSocket extends Socket {
	user: User;
	accessToken: string;
	keystore: Keystore;
}
