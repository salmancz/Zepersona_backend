import { apiSlice } from './apiSlice';

export interface CompleteUserProfile {
	_id: string;
	name: string;
	email: string;
	phoneNumber?: string;
	profilePicUrl?: string;
	role: {
		code: string;
		name: string;
	};
	// Candidate specific fields
	dateOfBirth?: string;
	gender?: 'MALE' | 'FEMALE' | 'OTHER';
	aadharNumber?: number;
	maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED';
	address?: string;
	designation?: string;
	authType?: string;
	loginAt?: string;
	logoutAt?: string;
	educationHistory?: Array<{
		institutionName: string;
		level: string;
		year: number;
		percentage: number;
	}>;
	familyDetails?: {
		fatherDetails?: {
			occupation: string;
			age: number;
			location: string;
		};
		motherDetails?: {
			occupation: string;
			age: number;
			location: string;
		};
		siblings?: Array<{
			occupation: string;
			age: number;
			location: string;
		}>;
	};
	languages?: Array<{
		language: string;
		read: boolean;
		write: boolean;
		speak: boolean;
	}>;
	experienceLevel?: 'FRESHER' | 'EXPERIENCED';
	employmentHistory?: Array<{
		companyName: string;
		jobRole: string;
		yearsOfExperience: number;
		skills: string;
	}>;
}

export const profileApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getMyProfile: builder.query<{ data: CompleteUserProfile }, void>({
			query: () => ({
				url: '/profile/my',
				method: 'GET',
			}),
		}),
		getCompleteProfile: builder.query<{ data: CompleteUserProfile }, string>({
			query: (userId) => ({
				url: `/profile/${userId}`,
				method: 'GET',
			}),
		}),
	}),
});

export const { useGetMyProfileQuery, useGetCompleteProfileQuery } =
	profileApiSlice;
