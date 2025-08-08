import User, { UserModel } from './model';
import { RoleCode } from '../Role/model';
import { BadRequestError, InternalError } from '../../core/ApiError';
import { Types } from 'mongoose';
import KeystoreRepo from '../KeyStore/repo';
import Keystore from '../KeyStore/model';
import RoleRepo from '../Role/repo';

async function exists(id: Types.ObjectId): Promise<boolean> {
	const user = await UserModel.exists({ _id: id });
	return user !== null && user !== undefined;
}

async function findPrivateProfileById(
	id: Types.ObjectId,
): Promise<User | null> {
	return UserModel.findOne({ _id: id })
		.populate({
			path: 'role',
			match: { status: true },
			select: { code: 1 },
		})
		.lean<User>()
		.exec();
}

async function updateLoginTime(userId: Types.ObjectId): Promise<any> {
	return UserModel.updateOne(
		{ _id: userId },
		{ $set: { loginAt: new Date() } },
		{ runValidators: true },
	);
}

async function updateLogoutTime(userId: Types.ObjectId): Promise<any> {
	return UserModel.updateOne(
		{ _id: userId },
		{ $set: { logoutAt: new Date() } },
		{ runValidators: true },
	);
}

// contains critical information of the user
async function findById(id: Types.ObjectId): Promise<User | null> {
	return UserModel.findOne({ _id: id })
		.select('+password +role')
		.populate({
			path: 'role',
			match: { status: true },
		})
		.lean<User>()
		.exec();
}

async function findByFields(fields: any): Promise<User | null> {
	return UserModel.findOne(fields).select('+email +role').lean<User>().exec();
}

async function findByFieldsWithPagination(
	fields: any,
	page: number,
	limit: number,
): Promise<User[] | []> {
	return UserModel.find(fields)
		.select('+email +role')
		.limit(limit)
		.skip(limit * (page - 1))
		.lean<User[]>()
		.exec();
}

async function findByEmail(email: string): Promise<User | null> {
	return UserModel.findOne({ email: email })
		.select('+email +password +role')
		.populate({
			path: 'role',
			match: { status: true },
			select: { code: 1 },
		})
		.lean<User>()
		.exec();
}

async function findByVerificationToken(token: string): Promise<User | null> {
	return UserModel.findOne({ 'verificationToken.token': token })
		.select('_id verificationToken')
		.lean<User>()
		.exec();
}

async function findFieldsById(
	id: Types.ObjectId,
	...fields: string[]
): Promise<User | null> {
	return UserModel.findOne({ _id: id }, [...fields])
		.lean<User>()
		.exec();
}

async function findPublicProfileById(id: Types.ObjectId): Promise<User | null> {
	return UserModel.findOne({ _id: id, deleted: false })
		.select(
			'_id email name phoneNumber role profilePicUrl dateOfBirth gender maritalStatus address designation educationHistory familyDetails languages experienceLevel employmentHistory',
		)
		.populate({ path: 'role', select: 'code name' })
		.lean<User>()
		.exec();
}

async function create(user: User, roleCode: RoleCode): Promise<{ user: User }> {
	const role = await RoleRepo.findByCode(roleCode);
	if (!role) throw new InternalError('No Role found');

	if (user.email) user.email = user.email.toLowerCase();

	user.role = role;
	const createdUser = await UserModel.create(user);

	return {
		user: { ...createdUser.toObject(), role: user.role } as User,
	};
}

async function update(
	user: User,
	accessTokenKey: string,
	refreshTokenKey: string,
): Promise<{ user: User; keystore: Keystore }> {
	user.updatedAt = new Date();

	if (user.email) user.email = user.email.toLowerCase();

	await UserModel.updateOne({ _id: user._id }, { $set: { ...user } })
		.lean()
		.exec();

	const keystore = await KeystoreRepo.create(
		user,
		accessTokenKey,
		refreshTokenKey,
	);

	return { user: user, keystore: keystore };
}

async function updateInfo(user: User): Promise<any> {
	if (user.email) user.email = user.email.toLowerCase();
	user.updatedAt = new Date();
	return UserModel.updateOne({ _id: user._id }, { $set: { ...user } })
		.lean()
		.exec();
}

async function deleteById(userId: Types.ObjectId) {
	return UserModel.deleteOne({ _id: userId }).exec();
}

async function search(query: string, limit: number): Promise<User[]> {
	const findQuery: any = {};
	if (query.length > 0) {
		const startingLetters = query.slice(0, 4);
		const restOfQuery = query.slice(4);
		const regex = new RegExp(`^${startingLetters}${restOfQuery}`, 'i');
		findQuery['$or'] = [
			{ name: { $regex: regex } },
			{ email: { $regex: regex } },
			{ userId: { $regex: regex } },
		];
	}

	return UserModel.find(findQuery)
		.select('_id name email')
		.limit(limit)
		.lean<User[]>()
		.exec();
}

async function updateCandidateProfile(
	userId: Types.ObjectId,
	updateData: Partial<User>,
): Promise<User | null> {
	const updatedCandidate = await UserModel.findOneAndUpdate(
		{ _id: userId },
		updateData,
		{ new: true, runValidators: true },
	);

	if (!updatedCandidate) throw new BadRequestError('Candidate not found');

	return updatedCandidate;
}

async function updateExternalHrProfile(
	userId: Types.ObjectId,
	updateData: Partial<User>,
): Promise<User | null> {
	const updatedExternalHr = await UserModel.findOneAndUpdate(
		{ _id: userId },
		updateData,
		{ new: true, runValidators: true },
	);

	if (!updatedExternalHr) throw new BadRequestError('External HR not found');

	return updatedExternalHr;
}

async function searchAllEmployees(
	page: number,
	limit: number,
	searchQuery?: string,
	sortField?: string,
	sortOrder?: 'asc' | 'desc',
): Promise<{
	employees: User[];
	totalCount: number;
	totalPages: number;
	currentPage: number;
}> {
	const role = await RoleRepo.findByCodes([
		RoleCode.INTERNAL_HR,
		RoleCode.ADMIN,
	]);

	if (!role || role.length === 0) {
		throw new BadRequestError('No Role found');
	}

	const findQuery: any = {
		role: { $in: role.map((r) => r._id) },
	};

	if (searchQuery && searchQuery.length > 0) {
		const startingLetters = searchQuery.slice(0, 4);
		const restOfQuery = searchQuery.slice(4);
		const regex = new RegExp(`^${startingLetters}${restOfQuery}`, 'i');
		findQuery['$or'] = [
			{ name: { $regex: regex } },
			{ email: { $regex: regex } },
		];
	}

	let query = UserModel.find(findQuery)
		.select('+password')
		.populate({
			path: 'role',
			select: { code: 1, _id: 1 },
		})
		.skip(limit * (page - 1))
		.limit(limit);

	if (sortField) {
		const sortDirection = sortOrder === 'desc' ? -1 : 1;
		query = query.sort({ [sortField]: sortDirection });
	}

	const employees = await query.lean<User[]>().exec();

	const totalCount = await UserModel.countDocuments(findQuery).exec();
	const totalPages = Math.ceil(totalCount / limit);

	const employeesWithPagination = {
		employees,
		totalCount,
		totalPages,
		currentPage: page,
	};

	return employeesWithPagination;
}

async function getCandidatesByDesignation(): Promise<
	Array<{ designation: string; count: number }>
> {
	const candidateRole = await RoleRepo.findByCode(RoleCode.CANDIDATE);

	if (!candidateRole) {
		throw new BadRequestError('Candidate role not found');
	}

	const result = await UserModel.aggregate([
		{
			$match: {
				role: candidateRole._id,
				deleted: { $ne: true },
			},
		},
		{
			$group: {
				_id: {
					$cond: {
						if: {
							$or: [
								{ $eq: ['$designation', null] },
								{ $eq: ['$designation', ''] },
							],
						},
						then: 'Others',
						else: '$designation',
					},
				},
				count: { $sum: 1 },
			},
		},
		{
			$project: {
				_id: 0,
				designation: '$_id',
				count: 1,
			},
		},
		{
			$sort: { count: -1 },
		},
	]);

	return result;
}

async function deleteEmployee(userId: Types.ObjectId): Promise<User | null> {
	const employee = await UserModel.findById(userId);

	if (!employee) throw new BadRequestError('Employee not found');

	const deletedEmployee = await UserModel.deleteOne(
		{ _id: userId },
		{ $set: { deleted: true } },
	);

	if (!deletedEmployee) throw new BadRequestError('Failed to delete employee');

	const keystore = await KeystoreRepo.removeAllForClient(employee);

	if (!keystore) throw new BadRequestError('Failed to delete keystore');

	return employee;
}

async function searchCandidatesWithAboutMe(
	page: number,
	limit: number,
	searchQuery?: string,
	sortField?: string,
	sortOrder?: 'asc' | 'desc',
	filters?: {
		minRating?: number;
		maxRating?: number;
		skills?: string[];
		jobRole?: string[];
		experience?: string[];
		languages?: string[];
		location?: string[];
		maritalStatus?: string[];
		salaryBandwidth?: string[];
		particularTestsRank?: boolean;
	},
): Promise<{
	candidates: any[];
	totalCount: number;
	totalPages: number;
	currentPage: number;
}> {
	const candidateRole = await RoleRepo.findByCode(RoleCode.CANDIDATE);

	if (!candidateRole) {
		throw new BadRequestError('Candidate role not found');
	}

	const matchStage: any = {
		role: candidateRole._id,
		deleted: { $ne: true },
	};

	if (searchQuery && searchQuery.length > 0) {
		const startingLetters = searchQuery.slice(0, 4);
		const restOfQuery = searchQuery.slice(4);
		const regex = new RegExp(`^${startingLetters}${restOfQuery}`, 'i');
		matchStage['$or'] = [
			{ name: { $regex: regex } },
			{ email: { $regex: regex } },
			{ designation: { $regex: regex } },
		];
	}

	// Apply filters
	if (filters) {
		// Filter by designation (job role)
		if (filters.jobRole && filters.jobRole.length > 0) {
			matchStage.designation = { $in: filters.jobRole };
		}

		// Filter by experience level
		if (filters.experience && filters.experience.length > 0) {
			// Map frontend experience values to database enum
			const experienceMap: { [key: string]: string } = {
				'0-1 years': 'FRESHER',
				'1-3 years': 'EXPERIENCED',
				'3-5 years': 'EXPERIENCED',
				'5-8 years': 'EXPERIENCED',
				'8+ years': 'EXPERIENCED',
			};

			const dbExperienceValues = filters.experience
				.map((exp) => experienceMap[exp])
				.filter((val) => val);

			if (dbExperienceValues.length > 0) {
				matchStage.experienceLevel = { $in: dbExperienceValues };
			}
		}

		// Filter by languages
		if (filters.languages && filters.languages.length > 0) {
			matchStage['languages.language'] = { $in: filters.languages };
		}

		// Filter by location preference (address field)
		if (filters.location && filters.location.length > 0) {
			const locationRegex = filters.location.map((loc) => new RegExp(loc, 'i'));
			matchStage.address = { $in: locationRegex };
		}

		// Filter by marital status
		if (filters.maritalStatus && filters.maritalStatus.length > 0) {
			// Map frontend values to enum values
			const maritalStatusMap: { [key: string]: string } = {
				Single: 'SINGLE',
				Married: 'MARRIED',
				Divorced: 'DIVORCED',
				Widowed: 'WIDOWED',
			};

			const dbMaritalStatus = filters.maritalStatus
				.map((status) => maritalStatusMap[status])
				.filter((val) => val);

			if (dbMaritalStatus.length > 0) {
				matchStage.maritalStatus = { $in: dbMaritalStatus };
			}
		}

		// Filter by skills (from employment history)
		if (filters.skills && filters.skills.length > 0) {
			const skillsRegex = filters.skills.map((skill) => new RegExp(skill, 'i'));
			matchStage['employmentHistory.skills'] = { $in: skillsRegex };
		}

		// Note: salaryBandwidth filtering would require adding this field to the User model
		// For now, we'll skip it or you can add a salaryExpectation field to the User model
	}

	const sortStage: any = {};
	if (sortField) {
		const sortDirection = sortOrder === 'desc' ? -1 : 1;
		if (sortField === 'rating') {
			sortStage['aboutMeData.rating'] = sortDirection;
		} else {
			sortStage[sortField] = sortDirection;
		}
	} else {
		sortStage.createdAt = -1; // default sort by creation date
	}

	const pipeline: any[] = [
		{ $match: matchStage },
		{
			$lookup: {
				from: 'about_me',
				localField: '_id',
				foreignField: 'userId',
				as: 'aboutMeData',
			},
		},
		{
			$addFields: {
				aboutMeData: {
					$cond: {
						if: { $eq: [{ $size: '$aboutMeData' }, 0] },
						then: null,
						else: { $arrayElemAt: ['$aboutMeData', 0] },
					},
				},
			},
		},
	];

	// Add rating and special filters after lookup
	if (filters) {
		const ratingMatch: any = {};

		// Filter by rating range
		if (filters.minRating !== undefined || filters.maxRating !== undefined) {
			ratingMatch['aboutMeData.rating'] = {};
			if (filters.minRating !== undefined) {
				ratingMatch['aboutMeData.rating'].$gte = filters.minRating;
			}
			if (filters.maxRating !== undefined) {
				ratingMatch['aboutMeData.rating'].$lte = filters.maxRating;
			}
		}

		// Filter by particular tests rank
		if (filters.particularTestsRank) {
			// Assuming particular tests rank means high rating candidates
			ratingMatch['aboutMeData.rating'] = {
				...ratingMatch['aboutMeData.rating'],
				$gte: 4.0,
			};
		}

		if (Object.keys(ratingMatch).length > 0) {
			pipeline.push({ $match: ratingMatch });
		}
	}

	// Add projection stage
	pipeline.push(
		{
			$project: {
				_id: 1,
				name: 1,
				email: 1,
				designation: 1,
				profilePicUrl: 1,
				loginAt: 1,
				logoutAt: 1,
				createdAt: 1,
				updatedAt: 1,
				aboutMeData: {
					$cond: {
						if: { $eq: ['$aboutMeData', null] },
						then: null,
						else: {
							_id: '$aboutMeData._id',
							aboutMe: '$aboutMeData.aboutMe',
							personalityAnalysis: '$aboutMeData.personalityAnalysis',
							rating: '$aboutMeData.rating',
							isGenerated: '$aboutMeData.isGenerated',
							generatedAt: '$aboutMeData.generatedAt',
							createdAt: '$aboutMeData.createdAt',
							updatedAt: '$aboutMeData.updatedAt',
						},
					},
				},
			},
		},
		{ $sort: sortStage },
		{ $skip: limit * (page - 1) },
		{ $limit: limit },
	);

	const candidates = await UserModel.aggregate(pipeline).exec();

	// Get total count for pagination
	const countPipeline: any[] = [
		{ $match: matchStage },
		{
			$lookup: {
				from: 'about_me',
				localField: '_id',
				foreignField: 'userId',
				as: 'aboutMeData',
			},
		},
		{
			$addFields: {
				aboutMeData: {
					$cond: {
						if: { $eq: [{ $size: '$aboutMeData' }, 0] },
						then: null,
						else: { $arrayElemAt: ['$aboutMeData', 0] },
					},
				},
			},
		},
	];

	// Add rating filters to count pipeline if they exist
	if (filters) {
		const ratingMatch: any = {};

		if (filters.minRating !== undefined || filters.maxRating !== undefined) {
			ratingMatch['aboutMeData.rating'] = {};
			if (filters.minRating !== undefined) {
				ratingMatch['aboutMeData.rating'].$gte = filters.minRating;
			}
			if (filters.maxRating !== undefined) {
				ratingMatch['aboutMeData.rating'].$lte = filters.maxRating;
			}
		}

		if (filters.particularTestsRank) {
			ratingMatch['aboutMeData.rating'] = {
				...ratingMatch['aboutMeData.rating'],
				$gte: 4.0,
			};
		}

		if (Object.keys(ratingMatch).length > 0) {
			countPipeline.push({ $match: ratingMatch });
		}
	}

	countPipeline.push({ $count: 'total' });

	const countResult = await UserModel.aggregate(countPipeline).exec();
	const totalCount = countResult.length > 0 ? countResult[0].total : 0;
	const totalPages = Math.ceil(totalCount / limit);

	return {
		candidates,
		totalCount,
		totalPages,
		currentPage: page,
	};
}

async function getUniqueJobRoles(): Promise<string[]> {
	const candidateRole = await RoleRepo.findByCode(RoleCode.CANDIDATE);

	if (!candidateRole) {
		throw new BadRequestError('Candidate role not found');
	}

	const result = await UserModel.aggregate([
		{
			$match: {
				role: candidateRole._id,
				deleted: { $ne: true },
				$or: [
					{ designation: { $exists: true, $nin: [null, ''] } },
					{ 'employmentHistory.jobRole': { $exists: true, $nin: [null, ''] } },
				],
			},
		},
		{
			$project: {
				allJobRoles: {
					$concatArrays: [
						[{ $ifNull: ['$designation', null] }],
						{
							$ifNull: [
								{
									$map: {
										input: '$employmentHistory',
										as: 'job',
										in: '$$job.jobRole',
									},
								},
								[],
							],
						},
					],
				},
			},
		},
		{
			$unwind: '$allJobRoles',
		},
		{
			$match: {
				allJobRoles: { $nin: [null, ''] },
			},
		},
		{
			$group: {
				_id: {
					$toLower: {
						$trim: { input: '$allJobRoles' },
					},
				},
				originalValue: { $first: '$allJobRoles' },
			},
		},
		{
			$project: {
				_id: 0,
				jobRole: '$originalValue',
			},
		},
		{
			$sort: { jobRole: 1 },
		},
	]);

	return result.map((item) => item.jobRole).filter(Boolean);
}

async function getUniqueLanguages(): Promise<string[]> {
	const candidateRole = await RoleRepo.findByCode(RoleCode.CANDIDATE);

	if (!candidateRole) {
		throw new BadRequestError('Candidate role not found');
	}

	const result = await UserModel.aggregate([
		{
			$match: {
				role: candidateRole._id,
				deleted: { $ne: true },
				'languages.language': { $exists: true, $nin: [null, ''] },
			},
		},
		{
			$unwind: '$languages',
		},
		{
			$match: {
				'languages.language': { $nin: [null, ''] },
			},
		},
		{
			$group: {
				_id: {
					$toLower: {
						$trim: { input: '$languages.language' },
					},
				},
				originalValue: { $first: '$languages.language' },
			},
		},
		{
			$project: {
				_id: 0,
				language: '$originalValue',
			},
		},
		{
			$sort: { language: 1 },
		},
	]);

	return result.map((item) => item.language).filter(Boolean);
}

async function findByRole(roleCode: RoleCode): Promise<User[]> {
	const role = await RoleRepo.findByCode(roleCode);
	if (!role) {
		return [];
	}

	return UserModel.find({ role: role._id, deleted: false })
		.populate({
			path: 'role',
			match: { status: true },
			select: { code: 1 },
		})
		.select('name email profilePicUrl')
		.lean<User[]>()
		.exec();
}

export default {
	exists,
	search,
	updateLoginTime,
	updateLogoutTime,
	findPrivateProfileById,
	findById,
	findByEmail,
	findByVerificationToken,
	findFieldsById,
	findPublicProfileById,
	create,
	update,
	updateInfo,
	deleteById,
	findByFields,
	findByFieldsWithPagination,
	updateCandidateProfile,
	updateExternalHrProfile,
	searchAllEmployees,
	deleteEmployee,
	getCandidatesByDesignation,
	searchCandidatesWithAboutMe,
	getUniqueJobRoles,
	getUniqueLanguages,
	findByRole,
};
