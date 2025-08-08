import { apiSlice } from './apiSlice';

export interface AboutMeData {
	_id: string;
	userId: string;
	aboutMe: string;
	personalityAnalysis: string;
	rating: number;
	opportunities?: string;
	strengths?: string;
	weaknesses?: string;
	threats?: string;
	practicalIntelligence?: string;
	stressManagement?: string;
	learnability?: string;
	mbti?: string;
	multipleIntelligence?: string;
	emotionalIntelligence?: string;
	isGenerated: boolean;
	generatedAt: Date;
}

export const aboutMeApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getAboutMe: builder.query<
			{
				message: string;
				statusCode: string;
				success: boolean;
				data: AboutMeData;
			},
			string
		>({
			query: (userId) => ({
				url: `/test/about-me/${userId}`,
				method: 'GET',
			}),
		}),
	}),
});

export const { useGetAboutMeQuery } = aboutMeApiSlice;
