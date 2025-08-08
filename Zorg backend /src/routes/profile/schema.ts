import Joi from 'joi';
import { JoiObjectId } from '../../helpers/validator';
import {
	ExperienceLevel,
	UserGender,
	UserMaritalStatus,
	IndustryType,
	CandidateType,
} from '../../database/User/model';

export default {
	userId: Joi.object().keys({
		id: JoiObjectId().required(),
	}),
	profile: Joi.object().keys({
		name: Joi.string().min(1).max(200).optional(),
		email: Joi.string()
			.email()
			.optional()
			.messages({ 'string.email': 'Invalid email' }),
		phoneNumber: Joi.string().optional().allow('', null),
	}),
	updateCandidateProfile: Joi.object({
		name: Joi.string().max(200),
		dateOfBirth: Joi.date(),
		gender: Joi.valid(...Object.values(UserGender)),
		maritalStatus: Joi.valid(...Object.values(UserMaritalStatus)),
		address: Joi.string().max(500),
		designation: Joi.string().max(200),
		phoneNumber: Joi.string(),
		profilePicUrl: Joi.string().uri().optional().allow('', null),
		aadharNumber: Joi.number()
			.integer()
			.min(100000000000)
			.max(999999999999)
			.messages({
				'number.base': 'Aadhar number must be a number',
				'number.min': 'Aadhar number must be 12 digits',
				'number.max': 'Aadhar number must be 12 digits',
			}),
		educationHistory: Joi.array().items(
			Joi.object({
				institutionName: Joi.string().required(),
				level: Joi.string().valid('SSLC', 'HSC', 'UG', 'PG').required(),
				year: Joi.number().required(),
				percentage: Joi.number().min(0).max(100).required(),
			}),
		),
		familyDetails: Joi.object({
			fatherDetails: Joi.object({
				occupation: Joi.string().required(),
				age: Joi.number().required(),
				location: Joi.string().required(),
			}),
			motherDetails: Joi.object({
				occupation: Joi.string().required(),
				age: Joi.number().required(),
				location: Joi.string().required(),
			}),
			siblings: Joi.array().items(
				Joi.object({
					occupation: Joi.string().required(),
					age: Joi.number().required(),
					location: Joi.string().required(),
				}),
			),
		}),
		languages: Joi.array().items(
			Joi.object({
				language: Joi.string().required(),
				read: Joi.boolean(),
				write: Joi.boolean(),
				speak: Joi.boolean(),
			}),
		),
		experienceLevel: Joi.valid(...Object.values(ExperienceLevel)),
		employmentHistory: Joi.array()
			.items(
				Joi.object({
					companyName: Joi.string().required(),
					jobRole: Joi.string().required(),
					yearsOfExperience: Joi.number().required(),
					skills: Joi.string().required(),
				}),
			)
			.when(
				Joi.object({
					experienceLevel: Joi.valid(ExperienceLevel.FRESHER),
				}).unknown(),
				{
					then: Joi.optional(),
					otherwise: Joi.required(),
				},
			),
	}),
	updateExternalHrProfile: Joi.object({
		name: Joi.string().max(200).required(),
		linkedInProfile: Joi.string().uri().optional().allow('', null),
		designation: Joi.string().max(200).required(),
		phoneNumber: Joi.string().required(),
		aboutYou: Joi.string().max(1000).optional().allow('', null),
		profilePicUrl: Joi.string().uri().optional().allow('', null),
		companyDetails: Joi.object({
			companyName: Joi.string().max(200).required(),
			industryType: Joi.valid(...Object.values(IndustryType)).required(),
			companyWebsite: Joi.string().uri().optional().allow('', null),
			fullOfficeAddress: Joi.string().max(500).required(),
			yearOfEstablishment: Joi.number()
				.min(1800)
				.max(new Date().getFullYear())
				.required(),
			companySize: Joi.string().max(100).required(),
			companyLogo: Joi.string().uri().optional().allow('', null),
		}).required(),
		contactInformation: Joi.object({
			officialEmail: Joi.string().email().required(),
			phoneNumber: Joi.string().required(),
			socialMediaLinks: Joi.object({
				linkedIn: Joi.string().uri().optional().allow('', null),
				facebook: Joi.string().uri().optional().allow('', null),
				instagram: Joi.string().uri().optional().allow('', null),
			}).optional(),
		}).required(),
		companyDescription: Joi.string().max(2000).required(),
		mediaUploads: Joi.array().items(Joi.string().uri()).optional(),
		complianceVerification: Joi.object({
			panGstBusinessReg: Joi.string().max(50).required(),
			msmeDppCertificate: Joi.string().uri().optional().allow('', null),
			proofOfCompanyExistence: Joi.string().uri().required(),
		}).required(),
		jobPostingPreferences: Joi.object({
			candidateType: Joi.valid(...Object.values(CandidateType)).required(),
			preferredJobLocation: Joi.string().max(200).required(),
			department: Joi.string().max(100).required(),
			salaryRange: Joi.string().max(100).required(),
		}).required(),
	}),
};
