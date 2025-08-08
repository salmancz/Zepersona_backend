import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_BASE_URL as string;
const xApiKey = import.meta.env.VITE_X_API_KEY as string;

export interface PublicPersonaData {
	profile: {
		_id: string;
		name: string;
		email: string;
		phoneNumber?: string;
		profilePicUrl?: string;
		role: {
			code: string;
			name: string;
		};
		dateOfBirth?: string;
		gender?: 'MALE' | 'FEMALE' | 'OTHER';
		maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED';
		address?: string;
		designation?: string;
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
	};
	testScores: {
		userId: string;
		practical_intelligence?: number;
		stress_management?: number;
		learnability?: number;
		mbti?: string;
		emotional_intelligence?: number;
		multiple_intelligence?: number;
		overallScore?: number;
		questionProgress?: {
			practical_intelligence?: { answered: number; total: number };
			stress_management?: { answered: number; total: number };
			learnability?: { answered: number; total: number };
			mbti?: { answered: number; total: number };
			emotional_intelligence?: { answered: number; total: number };
			multiple_intelligence?: { answered: number; total: number };
		};
	};
	aboutMe: {
		_id: string;
		userId: string;
		aboutMe: string;
		personalityAnalysis: string;
		rating: number;
		isGenerated: boolean;
		generatedAt: Date;
	} | null;
}

export const publicApiSlice = createApi({
	reducerPath: 'publicApi',
	baseQuery: fetchBaseQuery({
		baseUrl: baseUrl,
		prepareHeaders: (headers) => {
			headers.set('x-api-key', xApiKey);
			headers.set('content-type', 'application/json');
			return headers;
		},
	}),
	endpoints: (builder) => ({
		getPublicPersona: builder.query<
			{
				message: string;
				statusCode: string;
				success: boolean;
				data: PublicPersonaData;
			},
			string
		>({
			query: (userId) => ({
				url: `/public/persona/${userId}`,
				method: 'GET',
			}),
		}),
	}),
});

export const { useGetPublicPersonaQuery } = publicApiSlice;
