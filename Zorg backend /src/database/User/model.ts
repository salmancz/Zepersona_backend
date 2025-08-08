import { model, Schema, Types, Document } from 'mongoose';
import Role from '../Role/model';
import softDeletePlugin from './softdelete.plugin';

export const DOCUMENT_NAME = 'User';
export const COLLECTION_NAME = 'users';

export enum AuthType {
	GOOGLE = 'GOOGLE',
	EMAIL = 'EMAIL',
}

export enum UserGender {
	MALE = 'MALE',
	FEMALE = 'FEMALE',
	OTHER = 'OTHER',
	PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}

export enum UserMaritalStatus {
	SINGLE = 'SINGLE',
	MARRIED = 'MARRIED',
	DIVORCED = 'DIVORCED',
	WIDOWED = 'WIDOWED',
}

export enum ExperienceLevel {
	FRESHER = 'FRESHER',
	EXPERIENCED = 'EXPERIENCED',
}

export enum IndustryType {
	TECHNOLOGY = 'TECHNOLOGY',
	HEALTHCARE = 'HEALTHCARE',
	FINANCE = 'FINANCE',
	EDUCATION = 'EDUCATION',
	MANUFACTURING = 'MANUFACTURING',
	RETAIL = 'RETAIL',
	CONSULTING = 'CONSULTING',
	MEDIA = 'MEDIA',
	HOSPITALITY = 'HOSPITALITY',
	CONSTRUCTION = 'CONSTRUCTION',
	AUTOMOTIVE = 'AUTOMOTIVE',
	AGRICULTURE = 'AGRICULTURE',
	ENERGY = 'ENERGY',
	TELECOM = 'TELECOM',
	REAL_ESTATE = 'REAL_ESTATE',
	OTHER = 'OTHER',
}

export enum CandidateType {
	FRESHERS = 'FRESHERS',
	PROFESSIONALS = 'PROFESSIONALS',
	INTERNS = 'INTERNS',
	SKILLED = 'SKILLED',
}

export default interface User extends Document {
	_id: Types.ObjectId;
	userId?: string;
	name?: string;
	phoneNumber?: string;
	email: string;
	profilePicUrl?: string;
	password?: string;
	role: Role | Types.ObjectId;
	authType: AuthType;
	verificationToken?: {
		token: string | null;
		expiresAt: Date | null;
	} | null;
	createdAt: Date;
	updatedAt: Date;
	loginAt?: Date;
	logoutAt?: Date;
	deleted: boolean;
	deletedAt?: Date;

	// Candidate-specific fields
	dateOfBirth?: Date;
	gender?: UserGender;
	aadharNumber?: number;
	maritalStatus?: UserMaritalStatus;
	address?: string;
	designation?: string;
	educationHistory?: Array<{
		institutionName: string;
		level: 'SSLC' | 'HSC' | 'UG' | 'PG';
		year: number;
		percentage: number;
	}>;
	familyDetails?: {
		fatherDetails?: {
			occupation?: string;
			age?: number;
			location?: string;
		};
		motherDetails?: {
			occupation?: string;
			age?: number;
			location?: string;
		};
		siblings?: Array<{
			occupation?: string;
			age?: number;
			location?: string;
		}>;
	};
	languages?: Array<{
		language: string;
		read: boolean;
		write: boolean;
		speak: boolean;
	}>;
	experienceLevel?: ExperienceLevel;
	employmentHistory?: Array<{
		companyName: string;
		jobRole: string;
		yearsOfExperience: number;
		skills: string;
	}>;

	// External HR specific fields
	linkedInProfile?: string;
	aboutYou?: string;
	companyDetails?: {
		companyName?: string;
		industryType?: IndustryType;
		companyWebsite?: string;
		fullOfficeAddress?: string;
		yearOfEstablishment?: number;
		companySize?: string;
		companyLogo?: string;
	};
	contactInformation?: {
		officialEmail?: string;
		phoneNumber?: string;
		socialMediaLinks?: {
			linkedIn?: string;
			facebook?: string;
			instagram?: string;
		};
	};
	companyDescription?: string;
	mediaUploads?: Array<string>;
	complianceVerification?: {
		panGstBusinessReg?: string;
		msmeDppCertificate?: string;
		proofOfCompanyExistence?: string;
	};
	jobPostingPreferences?: {
		candidateType?: CandidateType;
		preferredJobLocation?: string;
		department?: string;
		salaryRange?: string;
	};
}

// Schemas for the nested objects:
const EducationSchema = new Schema(
	{
		institutionName: { type: String, required: true, trim: true },
		level: {
			type: String,
			required: true,
			enum: ['SSLC', 'HSC', 'UG', 'PG'],
		},
		year: {
			type: Number,
			required: true,
			min: 1900,
			max: new Date().getFullYear(),
		},
		percentage: { type: Number, required: true, min: 0, max: 100 },
	},
	{ _id: false },
);

const FamilyMemberSchema = new Schema(
	{
		occupation: { type: String, required: false, trim: true },
		age: { type: Number, required: false, min: 0 },
		location: { type: String, required: false, trim: true },
	},
	{ _id: false },
);

const LanguageSchema = new Schema(
	{
		language: { type: String, required: true, trim: true },
		read: { type: Boolean, default: false },
		write: { type: Boolean, default: false },
		speak: { type: Boolean, default: false },
	},
	{ _id: false },
);

const WorkExperienceSchema = new Schema(
	{
		companyName: { type: String, required: true, trim: true },
		jobRole: { type: String, required: true, trim: true },
		yearsOfExperience: { type: Number, required: true, min: 0 },
		skills: { type: String, required: true, trim: true },
	},
	{ _id: false },
);

// External HR specific schemas
const CompanyDetailsSchema = new Schema(
	{
		companyName: { type: String, trim: true },
		industryType: {
			type: String,
			enum: Object.values(IndustryType),
		},
		companyWebsite: { type: String, trim: true },
		fullOfficeAddress: { type: String, trim: true },
		yearOfEstablishment: {
			type: Number,
			min: 1800,
			max: new Date().getFullYear(),
		},
		companySize: { type: String, trim: true },
		companyLogo: { type: String, trim: true },
	},
	{ _id: false },
);

const SocialMediaLinksSchema = new Schema(
	{
		linkedIn: { type: String, trim: true },
		facebook: { type: String, trim: true },
		instagram: { type: String, trim: true },
	},
	{ _id: false },
);

const ContactInformationSchema = new Schema(
	{
		officialEmail: { type: String, trim: true },
		phoneNumber: { type: String, trim: true },
		socialMediaLinks: { type: SocialMediaLinksSchema, default: {} },
	},
	{ _id: false },
);

const ComplianceVerificationSchema = new Schema(
	{
		panGstBusinessReg: { type: String, trim: true },
		msmeDppCertificate: { type: String, trim: true },
		proofOfCompanyExistence: { type: String, trim: true },
	},
	{ _id: false },
);

const JobPostingPreferencesSchema = new Schema(
	{
		candidateType: {
			type: String,
			enum: Object.values(CandidateType),
		},
		preferredJobLocation: { type: String, trim: true },
		department: { type: String, trim: true },
		salaryRange: { type: String, trim: true },
	},
	{ _id: false },
);

// Combined User Schema including candidate properties:
const UserSchema = new Schema<User>(
	{
		userId: { type: String, trim: true },
		name: { type: String, trim: true, maxlength: 200 },
		email: { type: String, unique: true, required: true, trim: true },
		profilePicUrl: { type: String, trim: true },
		password: { type: String, select: false },
		role: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
		verificationToken: {
			token: { type: String, default: null },
			expiresAt: { type: Date, default: null },
		},
		authType: {
			type: String,
			enum: Object.values(AuthType),
			default: AuthType.EMAIL,
		},
		loginAt: { type: Date },
		logoutAt: { type: Date },
		deleted: { type: Boolean, default: false, index: true },
		deletedAt: { type: Date },
		// Candidate fields (all optional with defaults if applicable)
		dateOfBirth: { type: Date },
		gender: {
			type: String,
			enum: Object.values(UserGender),
		},
		aadharNumber: {
			type: Number,
			unique: true,
			sparse: true,
			// Uses regex validation to ensure a 12-digit number if provided.
			match: [/^\d{12}$/, 'Aadhar number must be 12 digits'],
		},
		maritalStatus: {
			type: String,
			enum: Object.values(UserMaritalStatus),
		},
		phoneNumber: { type: String, trim: true },
		address: { type: String, trim: true },
		designation: { type: String, trim: true },
		educationHistory: { type: [EducationSchema], default: [] },
		familyDetails: {
			fatherDetails: { type: FamilyMemberSchema, default: {} },
			motherDetails: { type: FamilyMemberSchema, default: {} },
			siblings: { type: [FamilyMemberSchema], default: [] },
		},
		languages: { type: [LanguageSchema], default: [] },
		experienceLevel: {
			type: String,
			enum: Object.values(ExperienceLevel),
			default: ExperienceLevel.FRESHER,
		},
		employmentHistory: { type: [WorkExperienceSchema], default: [] },

		// External HR specific fields
		linkedInProfile: { type: String, trim: true },
		aboutYou: { type: String, trim: true },
		companyDetails: { type: CompanyDetailsSchema, default: {} },
		contactInformation: { type: ContactInformationSchema, default: {} },
		companyDescription: { type: String, trim: true },
		mediaUploads: { type: [String], default: [] },
		complianceVerification: { type: ComplianceVerificationSchema, default: {} },
		jobPostingPreferences: { type: JobPostingPreferencesSchema, default: {} },
	},
	{
		timestamps: true,
	},
);

UserSchema.index({ name: 'text', email: 'text' });

UserSchema.plugin(softDeletePlugin as any);

export const UserModel = model<User>(
	DOCUMENT_NAME,
	UserSchema,
	COLLECTION_NAME,
);
