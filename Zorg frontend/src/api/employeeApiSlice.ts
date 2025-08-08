import { createSlice } from '@reduxjs/toolkit';
import { apiSlice } from './apiSlice';

export enum RoleCode {
	ADMIN = 'ADMIN',
	INTERNAL_HR = 'INTERNAL_HR',
	EXTERNAL_HR = 'EXTERNAL_HR',
	CANDIDATE = 'CANDIDATE',
}

export type Employee = {
	_id: string;
	name: string;
	email: string;
	password: string;
	roleCode: RoleCode;
	role?: {
		_id: string;
		code: string;
	};
	loginAt?: Date;
	logoutAt?: Date;
	profilePicUrl?: string;
	// Candidate specific fields
	designation?: string;
	rating?: number;
	aboutMeData?: {
		_id?: string;
		aboutMe?: string;
		personalityAnalysis?: string;
		rating?: number;
		isGenerated?: boolean;
		generatedAt?: string;
		createdAt?: string;
		updatedAt?: string;
	};
};

const initialState = {
	employees: [] as Employee[],
};

export const employeeApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		addEmployee: builder.mutation({
			query: (employeeData: Employee) => ({
				url: '/admin/employee',
				method: 'POST',
				body: { ...employeeData },
			}),
		}),
		getEmployees: builder.query({
			query: (args: {
				page: number;
				limit: number;
				searchQuery: string;
				sortField?: string;
				sortOrder?: 'asc' | 'desc';
			}) => ({
				url: `/admin/employees?page=${args.page}&limit=${
					args.limit
				}&searchQuery=${args.searchQuery}${
					args.sortField ? `&sortField=${args.sortField}` : ''
				}${args.sortOrder ? `&sortOrder=${args.sortOrder}` : ''}`,
				method: 'GET',
			}),
			transformResponse: (response: {
				data: {
					employees: Employee[];
					totalCount: number;
					totalPages: number;
					currentPage: number;
				};
			}) => response.data,
		}),
		deleteEmployee: builder.mutation({
			query: (employeeId: string) => ({
				url: `/admin/employee/${employeeId}`,
				method: 'DELETE',
			}),
		}),
		getCandidatesByDesignation: builder.query<
			{
				data: Array<{ designation: string; count: number }>;
			},
			void
		>({
			query: () => ({
				url: '/admin/candidates/by-designation',
				method: 'GET',
			}),
		}),
		getCandidates: builder.query({
			query: (args: {
				page: number;
				limit: number;
				searchQuery: string;
				sortField?: string;
				sortOrder?: 'asc' | 'desc';
				// Filter parameters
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
			}) => {
				const params = new URLSearchParams({
					page: args.page.toString(),
					limit: args.limit.toString(),
					searchQuery: args.searchQuery,
				});

				if (args.sortField) params.append('sortField', args.sortField);
				if (args.sortOrder) params.append('sortOrder', args.sortOrder);
				if (args.minRating !== undefined)
					params.append('minRating', args.minRating.toString());
				if (args.maxRating !== undefined)
					params.append('maxRating', args.maxRating.toString());
				if (args.skills?.length) params.append('skills', args.skills.join(','));
				if (args.jobRole?.length)
					params.append('jobRole', args.jobRole.join(','));
				if (args.experience?.length)
					params.append('experience', args.experience.join(','));
				if (args.languages?.length)
					params.append('languages', args.languages.join(','));
				if (args.location?.length)
					params.append('location', args.location.join(','));
				if (args.maritalStatus?.length)
					params.append('maritalStatus', args.maritalStatus.join(','));
				if (args.salaryBandwidth?.length)
					params.append('salaryBandwidth', args.salaryBandwidth.join(','));
				if (args.particularTestsRank)
					params.append('particularTestsRank', 'true');

				return {
					url: `/admin/candidates?${params.toString()}`,
					method: 'GET',
				};
			},
			transformResponse: (response: {
				data: {
					candidates: Employee[];
					totalCount: number;
					totalPages: number;
					currentPage: number;
				};
			}) => response.data,
		}),
		getUniqueJobRoles: builder.query<
			{
				data: string[];
			},
			void
		>({
			query: () => ({
				url: '/admin/candidates/job-roles',
				method: 'GET',
			}),
		}),
		getUniqueLanguages: builder.query<
			{
				data: string[];
			},
			void
		>({
			query: () => ({
				url: '/admin/candidates/languages',
				method: 'GET',
			}),
		}),
	}),
});

const employeeSlice = createSlice({
	name: 'employee',
	initialState,
	reducers: {
		setEmployees: (state, action) => {
			state.employees = action.payload;
		},
	},
});
export const { setEmployees } = employeeSlice.actions;
export default employeeSlice.reducer;

export const {
	useAddEmployeeMutation,
	useGetEmployeesQuery,
	useDeleteEmployeeMutation,
	useGetCandidatesByDesignationQuery,
	useGetCandidatesQuery,
	useGetUniqueJobRolesQuery,
	useGetUniqueLanguagesQuery,
} = employeeApiSlice;
export const getEmployeesInit =
	employeeApiSlice.endpoints.getEmployees.initiate;
