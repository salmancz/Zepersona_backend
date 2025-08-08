import {
	configureStore,
	getDefaultMiddleware,
	combineReducers,
} from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import {
	persistReducer,
	persistStore,
	FLUSH,
	REHYDRATE,
	PAUSE,
	PERSIST,
	PURGE,
	REGISTER,
} from 'redux-persist';
import authReducer from '../features/authentication/authSlice';
import errorReducer from '../features/error/errorSlice';
import successReducer from '../features/success/successSlice';
import employeeReducer from '../api/employeeApiSlice';
import { jobPostApiSlice } from '../api/jobPostApiSlice';
import { questionApiSlice } from '../api/questionApiSlice';

import { apiSlice } from '../api/apiSlice';
import { publicApiSlice } from '../api/publicApiSlice';
import { errorMiddleware } from './errorMiddleware';
// import { successMiddleware } from './successMiddleware';

// Redux persist config
const persistConfig = {
	key: 'root',
	version: 1,
	storage,
	whitelist: ['auth'],
};

// Combined root reducer
const rootReducer = combineReducers({
	[apiSlice.reducerPath]: apiSlice.reducer,
	[publicApiSlice.reducerPath]: publicApiSlice.reducer,
	jobPost: jobPostApiSlice.reducer, // Use a unique key for jobPostApiSlice
	auth: authReducer,
	employee: employeeReducer,
	error: errorReducer,
	success: successReducer,
});

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Customized middleware
const customizedMiddleware = getDefaultMiddleware({
	serializableCheck: {
		ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
	},
});

export const store = configureStore({
	reducer: persistedReducer,
	middleware: customizedMiddleware.concat(
		apiSlice.middleware,
		publicApiSlice.middleware,
		jobPostApiSlice.middleware,
		questionApiSlice.middleware,
		errorMiddleware,
		// successMiddleware
	),
	devTools: true,
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
