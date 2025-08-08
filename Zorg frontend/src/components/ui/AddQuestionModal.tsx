import React, { useState } from 'react';
import { CreateQuestionRequest as BaseCreateQuestionRequest } from '@/api/questionApiSlice';

type CreateQuestionRequest = BaseCreateQuestionRequest & {
	order?: number;
};

interface AddQuestionModalProps {
	isOpen: boolean;
	categoryId: string;
	onClose: () => void;
	onSubmit: (data: CreateQuestionRequest) => void;
	isLoading: boolean;
	initialData?: {
		_id?: string;
		questionText: string;
		order?: number;
	};
}

const AddQuestionModal: React.FC<AddQuestionModalProps> = ({
	isOpen,
	categoryId,
	onClose,
	onSubmit,
	isLoading,
	initialData,
}) => {
	const [questionText, setQuestionText] = useState(
		initialData?.questionText || '',
	);
	const [order, setOrder] = useState<number | undefined>(initialData?.order);

	if (!isOpen) return null;

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const formData: CreateQuestionRequest = {
			question: questionText,
			category: categoryId,
		};

		if (order !== undefined) {
			formData.order = order;
		}

		onSubmit(formData);
	};

	return (
		<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
			<div className='bg-white rounded-lg shadow-xl w-full max-w-lg'>
				<div className='p-6'>
					<h3 className='text-xl font-bold mb-4'>
						{initialData?._id ? 'Edit Question' : 'Add New Question'}
					</h3>
					<form onSubmit={handleSubmit}>
						<div className='mb-4'>
							<label
								htmlFor='questionText'
								className='block text-sm font-medium text-gray-700 mb-1'
							>
								Question
							</label>
							<textarea
								id='questionText'
								value={questionText}
								onChange={(e) => setQuestionText(e.target.value)}
								className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
								rows={4}
								placeholder='Enter your question here...'
								required
							/>
						</div>

						<div className='mb-6'>
							<label
								htmlFor='order'
								className='block text-sm font-medium text-gray-700 mb-1'
							>
								Order (optional)
							</label>
							<input
								id='order'
								type='number'
								value={order === undefined ? '' : order}
								onChange={(e) =>
									setOrder(
										e.target.value ? parseInt(e.target.value) : undefined,
									)
								}
								className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
								placeholder='Question display order'
							/>
							<p className='mt-1 text-xs text-gray-500'>
								Leave empty for automatic ordering
							</p>
						</div>

						<div className='flex justify-end gap-3'>
							<button
								type='button'
								onClick={onClose}
								className='px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50'
								disabled={isLoading}
							>
								Cancel
							</button>
							<button
								type='submit'
								className='px-4 py-2 bg-primary-yellow font-semibold rounded-md hover:bg-yellow-400 transition-colors'
								disabled={isLoading}
							>
								{isLoading ? (
									<span className='flex items-center'>
										<svg
											className='animate-spin -ml-1 mr-2 h-4 w-4 text-white'
											xmlns='http://www.w3.org/2000/svg'
											fill='none'
											viewBox='0 0 24 24'
										>
											<circle
												className='opacity-25'
												cx='12'
												cy='12'
												r='10'
												stroke='currentColor'
												strokeWidth='4'
											></circle>
											<path
												className='opacity-75'
												fill='currentColor'
												d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
											></path>
										</svg>
										Processing...
									</span>
								) : initialData?._id ? (
									'Save Changes'
								) : (
									'Add Question'
								)}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
};

export default AddQuestionModal;
