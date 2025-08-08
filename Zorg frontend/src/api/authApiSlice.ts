import { apiSlice } from './apiSlice';

export const authApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		login: builder.mutation({
			query: (credentials) => ({
				url: '/login/basic',
				method: 'POST',
				body: { ...credentials },
			}),
		}),
		signup: builder.mutation({
			query: (credentials) => ({
				url: '/signup/basic',
				method: 'POST',
				body: { ...credentials },
			}),
		}),
		googleLogIn: builder.mutation({
			query: (credentials) => ({
				url: '/login/google',
				method: 'POST',
				body: { ...credentials },
			}),
		}),
		logout: builder.mutation({
			query: () => ({
				url: '/logout',
				method: 'DELETE',
			}),
		}),
		forgetPassword: builder.mutation({
			query: (credentials) => ({
				url: '/credential/forgetpassword',
				method: 'POST',
				body: { ...credentials },
			}),
		}),
		completeProfile: builder.mutation({
			query: (userData) => ({
				url: `/profile/complete`,
				method: 'PUT',
				body: { ...userData },
			}),
		}),
		completeExternalHrProfile: builder.mutation({
			query: (userData) => ({
				url: `/profile/complete-external-hr`,
				method: 'PUT',
				body: { ...userData },
			}),
		}),
	}),
});

export const {
	useLoginMutation,
	useGoogleLogInMutation,
	useSignupMutation,
	useLogoutMutation,
	useForgetPasswordMutation,
	useCompleteProfileMutation,
	useCompleteExternalHrProfileMutation,
} = authApiSlice;
