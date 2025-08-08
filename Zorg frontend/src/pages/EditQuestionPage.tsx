import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '@/components/ui/PageHeader';
import { useDispatch } from 'react-redux';
import { showSuccess } from '@/features/success/successSlice';
import { showError } from '@/features/error/errorSlice';
import {
	useGetQuestionCategoryByIdQuery,
	QuestionCategory,
} from '@/api/questionCategoryApiSlice';
import {
	useGetQuestionByIdQuery,
	useUpdateQuestionMutation,
	UpdateQuestionRequest,
} from '@/api/questionApiSlice';

interface QuestionForm {
	question: string;
	options: {
		text: string;
		value: string;
		isCorrect: boolean;
	}[];
	correctOption: string;
	points: number;
}

const initialQuestion = (): QuestionForm => ({
	question: '',
	options: [
		{ text: '', value: 'a', isCorrect: false },
		{ text: '', value: 'b', isCorrect: false },
		{ text: '', value: 'c', isCorrect: false },
		{ text: '', value: 'd', isCorrect: false },
	],
	correctOption: '',
	points: 1,
});

const EditQuestionPage = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { categoryId, questionId } = useParams<{
		categoryId: string;
		questionId: string;
	}>();
	const [questionForm, setQuestionForm] = useState<QuestionForm>(
		initialQuestion(),
	);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Get category details
	const { data: categoryData, isLoading: isCategoryLoading } =
		useGetQuestionCategoryByIdQuery(categoryId || '', { skip: !categoryId });

	// Get question details
	const { data: questionData, isLoading: isQuestionLoading } =
		useGetQuestionByIdQuery(questionId || '', { skip: !questionId });

	// Update mutation
	const [updateQuestion, { isLoading: isUpdating }] =
		useUpdateQuestionMutation();

	const category = categoryData?.data as QuestionCategory;

	// Update form when question data is loaded
	useEffect(() => {
		if (questionData?.data) {
			const question = questionData.data;
			const correctOption = question.options?.find((opt) => opt.isCorrect)
				?.value as string;

			setQuestionForm({
				question: question.question,
				options:
					question.options?.map((opt) => ({
						text: opt.text,
						value: opt.value as string,
						isCorrect: Boolean(opt.isCorrect),
					})) || initialQuestion().options,
				correctOption: correctOption || '',
				points: question.points || 1,
			});
		}
	}, [questionData]);

	const handleQuestionChange = (
		field: keyof QuestionForm,
		value: string | number | boolean,
	) => {
		if (field === 'correctOption' && typeof value === 'string') {
			// When changing the correct option, update both the correctOption and the isCorrect flags in options
			const updatedOptions = questionForm.options.map((option) => ({
				...option,
				isCorrect: option.value === value,
			}));

			setQuestionForm((prev) => ({
				...prev,
				correctOption: value,
				options: updatedOptions,
			}));
		} else {
			// Normal field update
			setQuestionForm((prev) => ({ ...prev, [field]: value }));
		}
	};

	const handleOptionChange = (optionValue: string, text: string) => {
		setQuestionForm((prev) => ({
			...prev,
			options: prev.options.map((option) =>
				option.value === optionValue ? { ...option, text } : option,
			),
		}));
	};

	const handleSubmit = async () => {
		// Validation
		if (!questionForm.question || !questionForm.correctOption) {
			dispatch(
				showError('Please fill out the question and select correct option'),
			);
			return;
		}

		// Check if options are filled out
		const invalidOptions = questionForm.options.some((opt) => !opt.text);
		if (invalidOptions) {
			dispatch(showError('Please fill out all options for the question'));
			return;
		}

		setIsSubmitting(true);

		try {
			const questionData: UpdateQuestionRequest = {
				question: questionForm.question,
				points: questionForm.points,
				options: questionForm.options,
			};

			await updateQuestion({
				id: questionId as string,
				data: questionData,
			}).unwrap();

			dispatch(showSuccess('Question updated successfully'));
			navigate(`/questions/${categoryId}`);
		} catch (error: unknown) {
			const errorMessage =
				error && typeof error === 'object' && 'data' in error
					? (error.data as { message?: string })?.message ||
					  'Failed to update question'
					: 'Failed to update question';
			dispatch(showError(errorMessage));
		} finally {
			setIsSubmitting(false);
		}
	};

	if (isCategoryLoading || isQuestionLoading) {
		return (
			<div className='min-h-screen bg-gray-100 p-8'>
				<div className='flex justify-center items-center h-64'>
					<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
				</div>
			</div>
		);
	}

	if (!category || !questionData?.data) {
		return (
			<div className='min-h-screen bg-gray-100 p-8'>
				<div className='flex justify-center items-center h-64'>
					<div className='text-red-600'>Category or question not found</div>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-gray-100 p-8'>
			{/* Header Section */}
			<div className='flex justify-between items-start mb-6'>
				<div className='flex items-start gap-4'>
					<button
						onClick={() => navigate(`/questions/${categoryId}`)}
						className='p-2 hover:bg-gray-200 rounded-lg transition-colors'
						title='Go Back'
					>
						<svg
							className='w-6 h-6'
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'
						>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M10 19l-7-7m0 0l7-7m-7 7h18'
							/>
						</svg>
					</button>
					<PageHeader
						path={`Dashboard / Questions / ${category.name} / Edit`}
						title={`Edit Question - ${category.name}`}
					/>
				</div>
			</div>

			{/* Question Form */}
			<div className='space-y-8 mb-8'>
				<div className='rounded-lg'>
					{/* Question Text */}
					<div className='mb-4'>
						<textarea
							value={questionForm.question}
							onChange={(e) => handleQuestionChange('question', e.target.value)}
							className='w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
							rows={3}
							placeholder='Enter question text...'
						/>
					</div>

					{/* Options */}
					<div className='mb-4 grid grid-cols-1 md:grid-cols-2 gap-4'>
						{questionForm.options.map((option) => (
							<div key={option.value} className='flex items-start space-x-2'>
								<textarea
									value={option.text}
									onChange={(e) =>
										handleOptionChange(option.value, e.target.value)
									}
									className='flex-1 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-yellow'
									rows={2}
									placeholder={`${option.value.toUpperCase()}.`}
								/>
							</div>
						))}
					</div>

					{/* Correct Option Selector */}
					<div className='flex justify-between mb-4'>
						<div className='flex items-center space-x-2'>
							<select
								value={questionForm.correctOption}
								onChange={(e) =>
									handleQuestionChange('correctOption', e.target.value)
								}
								className='px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500'
							>
								<option value='' disabled>
									Correct option
								</option>
								<option value='a'>A</option>
								<option value='b'>B</option>
								<option value='c'>C</option>
								<option value='d'>D</option>
							</select>
						</div>
					</div>
				</div>
			</div>

			{/* Submit Button */}
			<div className='flex justify-end'>
				<button
					onClick={handleSubmit}
					disabled={isSubmitting || isUpdating}
					className='px-6 py-3 bg-primary-yellow font-bold rounded-lg hover:bg-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
				>
					{isSubmitting || isUpdating ? (
						<span className='flex items-center'>
							<svg
								className='animate-spin -ml-1 mr-2 h-5 w-5 text-white'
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
							Updating...
						</span>
					) : (
						'Update Question'
					)}
				</button>
			</div>
		</div>
	);
};

export default EditQuestionPage;
