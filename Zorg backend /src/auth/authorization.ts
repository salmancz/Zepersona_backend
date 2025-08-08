import { ProtectedRequest } from 'app-request';
import { AuthFailureError } from '../core/ApiError';
import RoleRepo from '../database/Role/repo';
import asyncHandler from '../helpers/asyncHandler';
import { RoleCode } from '../database/Role/model';

const authorize = (allowedRoleCodes: RoleCode[]) =>
	asyncHandler(async (req: ProtectedRequest, res, next) => {
		if (!req.user || !req.user.role)
			throw new AuthFailureError('Permission denied');

		const roles = await RoleRepo.findByCodes(allowedRoleCodes);
		if (roles.length === 0) throw new AuthFailureError('Permission denied');

		const userRoleCode = req.user.role._id;
		const isAuthorized = roles.some((role) => role._id.equals(userRoleCode));

		if (!isAuthorized) throw new AuthFailureError('Permission denied');

		return next();
	});

export default authorize;
