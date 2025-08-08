import { apiSlice } from './apiSlice';

export interface QuestionCategory {
	_id: string;
	name: string;
	description: string;
	testType: string;
	createdBy: {
		_id: string;
		name: string;
		email: string;
	};
	createdAt: string;
	updatedAt: string;
}

export interface CreateQuestionCategoryRequest {
	name: string;
	description: string;
	testType: string;
}

export interface UpdateQuestionCategoryRequest {
	name?: string;
	description?: string;
	testType?: string;
}

export interface GetQuestionCategoriesParams {
	page?: number;
	limit?: number;
}

export interface GetQuestionCategoriesResponse {
	categories: QuestionCategory[];
	total: number;
	page: number;
	totalPages: number;
}

export interface QuestionCategoryResponse {
	message: string;
	statusCode: number;
	success: boolean;
	data:
		| QuestionCategory
		| GetQuestionCategoriesResponse
		| QuestionCategory[]
		| null;
}

export const questionCategoryApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		// Create a new question category
		createQuestionCategory: builder.mutation<
			QuestionCategoryResponse,
			CreateQuestionCategoryRequest
		>({
			query: (categoryData) => ({
				url: '/question-category',
				method: 'POST',
				body: categoryData,
			}),
			invalidatesTags: ['QuestionCategory'],
		}),

		// Get all question categories with filters and pagination
		getQuestionCategories: builder.query<
			QuestionCategoryResponse,
			GetQuestionCategoriesParams
		>({
			query: (params) => ({
				url: '/question-category',
				params: Object.fromEntries(
					Object.entries(params || {}).filter(
						([, value]) => value !== undefined && value !== '',
					),
				),
			}),
			providesTags: ['QuestionCategory'],
		}),

		// Get question categories by test type
		getQuestionCategoriesByTestType: builder.query<
			QuestionCategoryResponse,
			string
		>({
			query: (testType) => ({
				url: `/question-category/by-test-type/${testType}`,
			}),
			providesTags: ['QuestionCategory'],
		}),

		// Get a specific question category by ID
		getQuestionCategoryById: builder.query<QuestionCategoryResponse, string>({
			query: (categoryId) => ({
				url: `/question-category/${categoryId}`,
			}),
			providesTags: ['QuestionCategory'],
		}),

		// Update a question category
		updateQuestionCategory: builder.mutation<
			QuestionCategoryResponse,
			{ categoryId: string; data: UpdateQuestionCategoryRequest }
		>({
			query: ({ categoryId, data }) => ({
				url: `/question-category/${categoryId}`,
				method: 'PUT',
				body: data,
			}),
			invalidatesTags: ['QuestionCategory'],
		}),

		// Delete a question category
		deleteQuestionCategory: builder.mutation<QuestionCategoryResponse, string>({
			query: (categoryId) => ({
				url: `/question-category/${categoryId}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['QuestionCategory'],
		}),
	}),
});

export const {
	useCreateQuestionCategoryMutation,
	useGetQuestionCategoriesQuery,
	useGetQuestionCategoriesByTestTypeQuery,
	useGetQuestionCategoryByIdQuery,
	useUpdateQuestionCategoryMutation,
	useDeleteQuestionCategoryMutation,
} = questionCategoryApiSlice;
