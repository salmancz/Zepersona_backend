import { createSlice } from '@reduxjs/toolkit';
import { User } from './userModel';

interface AuthState {
	user: User | null;
	token: string | null;
	refreshToken: string | null;
	role: {
		name: string;
	};
}

const initialState: AuthState = {
	user: null,
	token: null,
	refreshToken: null,
	role: {
		name: '',
	},
};

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		setCredentials: (
			state,
			action: {
				payload: {
					user: User;
					accessToken: string;
					refreshToken: string;
				};
			},
		) => {
			const { user, accessToken, refreshToken } = action.payload;
			state.user = user;
			state.token = accessToken;
			state.refreshToken = refreshToken;
		},
		logOut: (state) => {
			state.user = null;
			state.token = null;
			state.refreshToken = null;
		},
	},
	extraReducers: (builder) => {
		builder
			.addMatcher(
				(action) => {
					return action.type.endsWith('api/executeMutation/fulfilled');
				},
				(state, action) => {
					const endpointName = action.meta.arg.endpointName;
					if (endpointName === 'login') {
						state.user = action.payload.data.user;
						state.token = action.payload.data.tokens.accessToken;
						state.refreshToken = action.payload.data.tokens.refreshToken;
						state.role.name = action.payload.data.user.role.code;
					} else if (endpointName === 'googleLogIn') {
						state.user = action.payload.data.userData;
						state.token = action.payload.data.tokens.accessToken;
						state.refreshToken = action.payload.data.tokens.refreshToken;
						state.role.name = action.payload.data.userData.role.code;
					} else if (endpointName === 'completeProfile') {
						state.user = action.payload.data;
					} else if (endpointName === 'completeExternalHrProfile') {
						state.user = action.payload.data;
					}
				},
			)
			.addMatcher(
				(action) => {
					return action.type.endsWith('api/executeQuery/fulfilled');
				},
				(state, action) => {
					const endpointName = action.meta.arg.endpointName;
					if (endpointName === 'profile') {
						state.user = action.payload.data;
					}
				},
			);
	},
});

export const { setCredentials, logOut } = authSlice.actions;

export default authSlice.reducer;
