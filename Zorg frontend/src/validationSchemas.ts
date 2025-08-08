import * as yup from 'yup';

export const updatePasswordValidationSchema = yup
	.object({
		currentPassword: yup.string().required('Current password is required'),
		newPassword: yup
			.string()
			.min(6, 'Password must be at least 6 characters long')
			.required('New password is required'),
		confirmPassword: yup
			.string()
			.oneOf([yup.ref('newPassword')], 'Passwords must match')
			.required('Confirming new password is required'),
	})
	.required();
