import { apiSlice } from './apiSlice';
import { TestResult } from '@/types/test';

export const testApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		submitTestResult: builder.mutation<
			{
				message: string;
				statusCode: string;
				success: boolean;
				data: TestResult;
			},
			Omit<TestResult, 'userId' | 'completedAt'> & { completedAt?: string }
		>({
			query: (testResult) => ({
				url: '/test/submit',
				method: 'POST',
				body: testResult,
			}),
		}),
		getTestResults: builder.query<
			{ data: TestResult[] },
			{ userId?: string; testType?: string }
		>({
			query: ({ userId, testType }) => {
				const params = new URLSearchParams();
				if (userId) params.append('userId', userId);
				if (testType) params.append('testType', testType);

				return {
					url: `/test/results${
						params.toString() ? `?${params.toString()}` : ''
					}`,
					method: 'GET',
				};
			},
		}),
		getUserTestScores: builder.query<
			{
				data: {
					userId: string;
					practical_intelligence?: number;
					stress_management?: number;
					learnability?: number;
					mbti?: string;
					emotional_intelligence?: number;
					multiple_intelligence?: number;
					swot?: object; // SWOT stores answers as an object, not a score
					overallScore?: number;
					categoryTests?: {
						[categoryId: string]: {
							score: number;
							totalScore?: number; // Optional for category tests
							completedAt: string;
							categoryId: string;
						};
					};
					questionProgress?: {
						practical_intelligence?: { answered: number; total: number };
						stress_management?: { answered: number; total: number };
						learnability?: { answered: number; total: number };
						mbti?: { answered: number; total: number };
						emotional_intelligence?: { answered: number; total: number };
						multiple_intelligence?: { answered: number; total: number };
						swot?: { answered: number; total: number };
					};
				};
			},
			string
		>({
			query: (userId) => ({
				url: `/test/scores/${userId}`,
				method: 'GET',
			}),
		}),
	}),
});

export const {
	useSubmitTestResultMutation,
	useGetTestResultsQuery,
	useGetUserTestScoresQuery,
} = testApiSlice;
