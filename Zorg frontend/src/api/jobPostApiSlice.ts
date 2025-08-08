import { apiSlice } from './apiSlice';

export interface JobPost {
	designation: string;
	location: string;
	salary: number;
	jobType: string[];
	company: string;
}

export interface JobPostResponse {
	message: string;
	statusCode: string;
	success: boolean;
	data: JobPost & {
		_id: string;
		createdAt?: string;
		updatedAt?: string;
		userId?: string;
	};
}

export interface GetMyJobPostsParams {
	page?: number;
	limit?: number;
	salaryFrom?: string;
	salaryTo?: string;
	jobType?: string;
	company?: string;
	designation?: string;
}

export interface GetMyJobPostsResponse {
	jobs: Array<
		JobPost & {
			_id: string;
			createdAt?: Date;
			updatedAt?: Date;
			userId?: string;
		}
	>;
	total: number;
	page: number;
	totalPages: number;
}

export const jobPostApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		addJobPost: builder.mutation<JobPostResponse, JobPost>({
			query: (jobPost) => ({
				url: '/job',
				method: 'POST',
				body: jobPost,
			}),
		}),
		getMyJobPosts: builder.query<GetMyJobPostsResponse, GetMyJobPostsParams>({
			query: ({
				page = 1,
				limit = 20,
				salaryFrom,
				salaryTo,
				jobType,
				company,
				designation,
			}) => {
				const params = new URLSearchParams({
					page: page.toString(),
					limit: limit.toString(),
				});

				if (salaryFrom) params.append('salaryFrom', salaryFrom);
				if (salaryTo) params.append('salaryTo', salaryTo);
				if (jobType) params.append('jobType', jobType);
				if (company) params.append('company', company);
				if (designation) params.append('designation', designation);

				return {
					url: `/job/my?${params.toString()}`,
					method: 'GET',
				};
			},
			transformResponse: (response: { data: GetMyJobPostsResponse }) => {
				return response.data;
			},
		}),
		getAllJobPosts: builder.query<GetMyJobPostsResponse, GetMyJobPostsParams>({
			query: ({
				page = 1,
				limit = 20,
				salaryFrom,
				salaryTo,
				jobType,
				company,
				designation,
			}) => {
				const params = new URLSearchParams({
					page: page.toString(),
					limit: limit.toString(),
				});

				if (salaryFrom) params.append('salaryFrom', salaryFrom);
				if (salaryTo) params.append('salaryTo', salaryTo);
				if (jobType) params.append('jobType', jobType);
				if (company) params.append('company', company);
				if (designation) params.append('designation', designation);

				return {
					url: `/job/all?${params.toString()}`,
					method: 'GET',
				};
			},
			transformResponse: (response: { data: GetMyJobPostsResponse }) => {
				return response.data;
			},
		}),
	}),
});

export const {
	useAddJobPostMutation,
	useGetMyJobPostsQuery,
	useGetAllJobPostsQuery,
} = jobPostApiSlice;
