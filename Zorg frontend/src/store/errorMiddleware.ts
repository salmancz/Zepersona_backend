import { showError } from '@/features/error/errorSlice';
import { Middleware } from 'redux';

export const errorMiddleware: Middleware = (storeAPI) => (next) => (action) => {
	if (action.error) {
		let errorMessage = 'An unexpected error occurred';

		try {
			if (action.payload?.data?.message) {
				errorMessage = action.payload.data.message.toString();
			} else if (action.payload?.message) {
				errorMessage = action.payload.message.toString();
			} else if (action.error?.message) {
				errorMessage = action.error.message.toString();
			}
		} catch (e) {
			console.warn('Error extracting error message:', e);
		}

		storeAPI.dispatch(showError(errorMessage));
	}
	return next(action);
};
