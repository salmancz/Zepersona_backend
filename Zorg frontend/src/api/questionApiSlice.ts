import { apiSlice } from './apiSlice';

export interface Question {
	_id: string;
	question: string;
	questionNo: number;
	category: string;
	options?: Array<{
		text: string;
		value: string | number;
		isCorrect?: boolean;
	}>;
	points?: number;
	createdAt: string;
	updatedAt: string;
}

export interface CreateQuestionRequest {
	question: string;
	category: string;
	questionNo?: number;
	options?: Array<{
		text: string;
		value: string | number;
		isCorrect?: boolean;
	}>;
	points?: number;
}

export interface UpdateQuestionRequest {
	question?: string;
	category?: string;
	questionNo?: number;
	options?: Array<{
		text: string;
		value: string | number;
		isCorrect?: boolean;
	}>;
	points?: number;
}

export interface GetQuestionsResponse {
	questions: Question[];
	totalQuestions: number;
	totalPages: number;
	currentPage: number;
}

export interface QuestionResponse {
	message: string;
	data: Question;
}

export interface QuestionsListResponse {
	message: string;
	data: GetQuestionsResponse;
}

export const questionApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		// Get questions by category
		getQuestionsByCategory: builder.query<
			QuestionsListResponse,
			{
				categoryId: string;
				page?: number;
				limit?: number;
				search?: string;
			}
		>({
			query: ({
				categoryId,
				page = 1,
				limit = 10,
				search,
			}: {
				categoryId: string;
				page?: number;
				limit?: number;
				search?: string;
			}) => {
				const params = new URLSearchParams({
					page: page.toString(),
					limit: limit.toString(),
				});

				if (search) {
					params.append('search', search);
				}

				return {
					url: `/question/category/${categoryId}?${params}`,
				};
			},
			providesTags: ['Question'],
		}),

		// Get question by ID
		getQuestionById: builder.query<QuestionResponse, string>({
			query: (id: string) => ({
				url: `/question/${id}`,
			}),
			providesTags: (_result, _error, id) => [
				{ type: 'Question' as const, id },
			],
		}),

		// Create question
		createQuestion: builder.mutation<QuestionResponse, CreateQuestionRequest>({
			query: (data: CreateQuestionRequest) => ({
				url: '/question',
				method: 'POST',
				body: data,
			}),
			invalidatesTags: ['Question'],
		}),

		// Update question
		updateQuestion: builder.mutation<
			QuestionResponse,
			{
				id: string;
				data: UpdateQuestionRequest;
			}
		>({
			query: ({ id, data }: { id: string; data: UpdateQuestionRequest }) => ({
				url: `/question/${id}`,
				method: 'PUT',
				body: data,
			}),
			invalidatesTags: (_result, _error, { id }) => [
				{ type: 'Question' as const, id },
			],
		}),

		// Delete question
		deleteQuestion: builder.mutation<{ message: string }, string>({
			query: (id: string) => ({
				url: `/question/${id}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Question'],
		}),

		// Reorder questions
		reorderQuestions: builder.mutation<
			{ message: string },
			{
				categoryId: string;
				questionIds: string[];
			}
		>({
			query: ({
				categoryId,
				questionIds,
			}: {
				categoryId: string;
				questionIds: string[];
			}) => ({
				url: `/question/reorder/${categoryId}`,
				method: 'PUT',
				body: { questionIds },
			}),
			invalidatesTags: ['Question'],
		}),

		// Submit category test results (using existing test API)
		submitCategoryTest: builder.mutation<
			{
				message: string;
				statusCode: number;
				success: boolean;
				data: {
					id: string;
					categoryId: string;
					score: number;
					completedAt: string;
				};
			},
			{
				categoryId: string;
				responses: Array<{
					questionId: string;
					answer: string | number | boolean;
				}>;
			}
		>({
			query: (testData) => ({
				url: '/test/submit-category',
				method: 'POST',
				body: testData,
			}),
			invalidatesTags: ['Question'],
		}),
	}),
	overrideExisting: false,
});

export const {
	useGetQuestionsByCategoryQuery,
	useGetQuestionByIdQuery,
	useCreateQuestionMutation,
	useUpdateQuestionMutation,
	useDeleteQuestionMutation,
	useReorderQuestionsMutation,
	useSubmitCategoryTestMutation,
} = questionApiSlice;
