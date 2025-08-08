import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import { CreateQuestionCategoryRequest } from '@/api/questionCategoryApiSlice';

interface AddCategoryModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (data: CreateQuestionCategoryRequest) => void;
	isLoading?: boolean;
}

const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
	isOpen,
	onClose,
	onSubmit,
	isLoading = false,
}) => {
	const [formData, setFormData] = useState<CreateQuestionCategoryRequest>({
		name: '',
		description: '',
		testType: 'PRACTICAL_INTELLIGENCE',
	});

	const [errors, setErrors] = useState<Partial<CreateQuestionCategoryRequest>>(
		{},
	);

	useEffect(() => {
		setFormData({
			name: '',
			description: '',
			testType: '',
		});

		setErrors({});
	}, [isOpen]);

	const validateForm = (): boolean => {
		const newErrors: Partial<CreateQuestionCategoryRequest> = {};

		if (!formData.name.trim()) {
			newErrors.name = 'Category name is required';
		} else if (formData.name.trim().length < 2) {
			newErrors.name = 'Category name must be at least 2 characters';
		}

		if (!formData.testType.trim()) {
			newErrors.testType = 'Test type is required';
		} else if (formData.testType.trim().length < 2) {
			newErrors.testType = 'Test type must be at least 2 characters';
		}

		if (!formData.description.trim()) {
			newErrors.description = 'Description is required';
		} else if (formData.description.trim().length < 10) {
			newErrors.description = 'Description must be at least 10 characters';
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (validateForm()) {
			const submitData = {
				...formData,
				name: formData.name.trim(),
				description: formData.description.trim(),
			};
			onSubmit(submitData);
		}
	};

	const handleInputChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
		// Clear error when user starts typing
		if (errors[name as keyof CreateQuestionCategoryRequest]) {
			setErrors((prev) => ({ ...prev, [name]: undefined }));
		}
	};

	if (!isOpen) return null;

	return (
		<div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-3 sm:p-4'>
			<div className='bg-white rounded-xl shadow-xl w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto m-2 sm:m-4'>
				{/* Header */}
				<div className='flex justify-end p-4 sm:p-6'>
					<button
						onClick={onClose}
						className='text-gray-400 hover:text-gray-600 transition-colors p-1'
						disabled={isLoading}
					>
						<FaTimes size={18} className='sm:w-5 sm:h-5' />
					</button>
				</div>

				{/* Form */}
				<form
					onSubmit={handleSubmit}
					className='p-4 sm:p-6 space-y-4 sm:space-y-6'
				>
					{/* Category Name */}
					<div>
						<input
							type='text'
							name='name'
							value={formData.name}
							onChange={handleInputChange}
							className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base ${
								errors.name ? 'border-red-500' : 'border-gray-300'
							}`}
							placeholder='Enter category name'
							disabled={isLoading}
						/>
						{errors.name && (
							<p className='mt-1 text-xs sm:text-sm text-red-600'>
								{errors.name}
							</p>
						)}
					</div>

					{/* Test Type */}
					<div>
						<input
							type='text'
							name='testType'
							value={formData.testType}
							onChange={handleInputChange}
							className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base ${
								errors.testType ? 'border-red-500' : 'border-gray-300'
							}`}
							placeholder='Enter test type'
							disabled={isLoading}
						/>
						{errors.testType && (
							<p className='mt-1 text-xs sm:text-sm text-red-600'>
								{errors.testType}
							</p>
						)}
					</div>

					{/* Description */}
					<div>
						<textarea
							name='description'
							value={formData.description}
							onChange={handleInputChange}
							rows={4}
							className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm sm:text-base ${
								errors.description ? 'border-red-500' : 'border-gray-300'
							}`}
							placeholder='Enter category description'
							disabled={isLoading}
						/>
						{errors.description && (
							<p className='mt-1 text-xs sm:text-sm text-red-600'>
								{errors.description}
							</p>
						)}
					</div>

					{/* Actions */}
					<div className='flex pt-2 sm:pt-4'>
						<button
							type='submit'
							className='flex-1 px-4 sm:px-6 py-2 sm:py-3 bg-primary-yellow rounded-lg hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base'
							disabled={isLoading}
						>
							{isLoading ? 'Saving...' : 'Add Category'}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default AddCategoryModal;
