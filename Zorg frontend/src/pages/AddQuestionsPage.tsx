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
	useCreateQuestionMutation,
	CreateQuestionRequest,
} from '@/api/questionApiSlice';

interface QuestionForm {
	id: string;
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
	id: crypto.randomUUID(),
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

const AddQuestionsPage = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { categoryId } = useParams<{ categoryId: string }>();
	const [questions, setQuestions] = useState<QuestionForm[]>([
		initialQuestion(),
	]);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const { data: categoryData, isLoading: isCategoryLoading } =
		useGetQuestionCategoryByIdQuery(categoryId || '', { skip: !categoryId });

	const [createQuestion, { isLoading: isCreating }] =
		useCreateQuestionMutation();

	const category = categoryData?.data as QuestionCategory;

	// Update the correctOption in the options array
	useEffect(() => {
		questions.forEach((q) => {
			if (q.correctOption) {
				q.options.forEach((option) => {
					option.isCorrect = option.value === q.correctOption;
				});
			}
		});
	}, [questions]);

	const handleQuestionChange = (
		id: string,
		field: keyof QuestionForm,
		value: string | number | boolean,
	) => {
		setQuestions((prevQuestions) =>
			prevQuestions.map((q) => (q.id === id ? { ...q, [field]: value } : q)),
		);
	};

	const handleOptionChange = (
		questionId: string,
		optionValue: string,
		text: string,
	) => {
		setQuestions((prevQuestions) =>
			prevQuestions.map((q) =>
				q.id === questionId
					? {
							...q,
							options: q.options.map((option) =>
								option.value === optionValue ? { ...option, text } : option,
							),
					  }
					: q,
			),
		);
	};

	const addNewQuestion = () => {
		setQuestions((prev) => [...prev, initialQuestion()]);
	};

	const removeQuestion = (id: string) => {
		if (questions.length === 1) {
			// Reset first question instead of removing it
			setQuestions([initialQuestion()]);
			return;
		}
		setQuestions((prev) => prev.filter((q) => q.id !== id));
	};

	const handleSubmit = async () => {
		// Validation
		const invalidQuestions = questions.filter(
			(q) => !q.question || !q.correctOption,
		);
		if (invalidQuestions.length > 0) {
			dispatch(
				showError('Please fill out all questions and select correct options'),
			);
			return;
		}

		// Check if options are filled out
		const invalidOptions = questions.some((q) =>
			q.options.some((opt) => !opt.text),
		);

		if (invalidOptions) {
			dispatch(showError('Please fill out all options for each question'));
			return;
		}

		setIsSubmitting(true);

		try {
			// Submit each question one by one
			for (const question of questions) {
				const questionData: CreateQuestionRequest = {
					question: question.question,
					category: categoryId as string,
					points: question.points,
					options: question.options,
				};

				await createQuestion(questionData).unwrap();
			}

			dispatch(showSuccess('Questions added successfully'));
			navigate(`/questions/${categoryId}`);
		} catch (error: unknown) {
			const errorMessage =
				error && typeof error === 'object' && 'data' in error
					? (error.data as { message?: string })?.message ||
					  'Failed to add questions'
					: 'Failed to add questions';
			dispatch(showError(errorMessage));
		} finally {
			setIsSubmitting(false);
		}
	};

	if (isCategoryLoading) {
		return (
			<div className='min-h-screen bg-gray-100 p-8'>
				<div className='flex justify-center items-center h-64'>
					<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
				</div>
			</div>
		);
	}

	if (!category) {
		return (
			<div className='min-h-screen bg-gray-100 p-8'>
				<div className='flex justify-center items-center h-64'>
					<div className='text-red-600'>Category not found</div>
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
						path={`Dashboard / Questions / ${category.name}`}
						title={`${category.name}`}
					/>
				</div>
			</div>

			{/* Questions Form */}
			<div className='space-y-8 mb-8'>
				{questions.map((question, index) => (
					<div key={question.id} className='rounded-lg'>
						<div className='flex justify-between items-center mb-4'>
							<h3 className='text-lg font-semibold'>Q {index + 1}</h3>
							<button
								onClick={() => removeQuestion(question.id)}
								className='text-red-600 hover:text-red-800'
								title='Remove Question'
							>
								<svg
									className='w-5 h-5'
									fill='none'
									stroke='currentColor'
									viewBox='0 0 24 24'
								>
									<path
										strokeLinecap='round'
										strokeLinejoin='round'
										strokeWidth={2}
										d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
									/>
								</svg>
							</button>
						</div>

						{/* Question Text */}
						<div className='mb-4'>
							<textarea
								value={question.question}
								onChange={(e) =>
									handleQuestionChange(question.id, 'question', e.target.value)
								}
								className='w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
								rows={3}
								placeholder='Enter question text...'
							/>
						</div>

						{/* Options */}
						<div className='mb-4 grid grid-cols-1 md:grid-cols-2 gap-4'>
							{question.options.map((option) => (
								<div key={option.value} className='flex items-start space-x-2'>
									<textarea
										value={option.text}
										onChange={(e) =>
											handleOptionChange(
												question.id,
												option.value,
												e.target.value,
											)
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
									id={`correctOption_${question.id}`}
									value={question.correctOption}
									onChange={(e) =>
										handleQuestionChange(
											question.id,
											'correctOption',
											e.target.value,
										)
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
							{index === questions.length - 1 && (
								<button
									onClick={addNewQuestion}
									className='px-4 py-2 font-bold bg-primary-yellow rounded-md text-gray-700'
									disabled={isSubmitting}
								>
									Add New Question
								</button>
							)}
						</div>
					</div>
				))}
			</div>

			{/* Submit Button */}
			<div className='flex justify-end'>
				<button
					onClick={handleSubmit}
					disabled={isSubmitting || isCreating}
					className='px-6 py-3 bg-primary-yellow font-bold rounded-lg hover:bg-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
				>
					{isSubmitting || isCreating ? (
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
							Submitting...
						</span>
					) : (
						'Submit'
					)}
				</button>
			</div>
		</div>
	);
};

export default AddQuestionsPage;
