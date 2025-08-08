import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { SwitchTransition, CSSTransition } from 'react-transition-group';
import {
	useGetQuestionCategoryByIdQuery,
	QuestionCategory,
} from '@/api/questionCategoryApiSlice';
import {
	useGetQuestionsByCategoryQuery,
	useSubmitCategoryTestMutation,
} from '@/api/questionApiSlice';
import { useGetUserTestScoresQuery } from '@/api/testApiSlice';
import { showSuccess } from '@/features/success/successSlice';
import { showError } from '@/features/error/errorSlice';

interface CategoryTestPageProps {}

const CategoryTestPage: React.FC<CategoryTestPageProps> = () => {
	const { categoryId } = useParams<{ categoryId: string }>();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [responses, setResponses] = useState<
		Record<string, string | number | boolean>
	>({});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [alreadySubmitted, setAlreadySubmitted] = useState(false);
	const [isForceRetake, setIsForceRetake] = useState(false);
	const [isQuestionPaletteOpen, setIsQuestionPaletteOpen] = useState(false);

	const user = useSelector((state: RootState) => state.auth.user);

	// Submit category test mutation
	const [submitCategoryTest, { isLoading: isSubmittingTest }] =
		useSubmitCategoryTestMutation();

	// Fetch user test scores to check if this category test has been taken
	const { data: scoresData } = useGetUserTestScoresQuery(user?._id || '', {
		skip: !user?._id,
	});

	// Fetch category details
	const {
		data: categoryData,
		isLoading: categoryLoading,
		error: categoryError,
	} = useGetQuestionCategoryByIdQuery(categoryId || '', { skip: !categoryId });

	// Fetch questions for this category
	const {
		data: questionsData,
		isLoading: questionsLoading,
		error: questionsError,
	} = useGetQuestionsByCategoryQuery(
		{
			categoryId: categoryId || '',
			page: 1,
			limit: 100, // Get all questions for the test
		},
		{ skip: !categoryId },
	);

	const category = categoryData?.data as QuestionCategory | undefined;
	const questions = useMemo(
		() => questionsData?.data?.questions || [],
		[questionsData],
	);

	// Check if this category test has already been submitted
	useEffect(() => {
		if (scoresData?.data?.categoryTests && categoryId) {
			const hasSubmitted = !!scoresData.data.categoryTests[categoryId];
			setAlreadySubmitted(hasSubmitted);

			// If already submitted and not force retaking, show message and option to retake
			if (hasSubmitted && !isForceRetake) {
				const score = scoresData.data.categoryTests[categoryId].score;
				dispatch(
					showSuccess(
						`You have already completed this test with a score of ${score}. You can retake it if you wish.`,
					),
				);
			}
		}
	}, [scoresData, categoryId, dispatch, isForceRetake]);

	const handleResponse = useCallback(
		(questionId: string, response: string | number | boolean) => {
			setResponses((prev) => ({
				...prev,
				[questionId]: response,
			}));
		},
		[],
	);

	const handleNext = useCallback(() => {
		if (currentQuestionIndex < questions.length - 1) {
			setCurrentQuestionIndex((prev) => prev + 1);
		}
	}, [currentQuestionIndex, questions.length]);

	const handlePrevious = useCallback(() => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex((prev) => prev - 1);
		}
	}, [currentQuestionIndex]);

	const handleSubmit = useCallback(async () => {
		if (!category || !user || !categoryId) return;

		// Check if all questions have been answered
		const unansweredQuestions = questions.filter(
			(question) => !responses[question._id],
		);

		if (unansweredQuestions.length > 0) {
			dispatch(
				showError(
					`Please answer all questions before submitting. ${unansweredQuestions.length} question(s) remaining.`,
				),
			);
			return;
		}

		// Show confirmation dialog
		const confirmSubmit = window.confirm(
			'Are you sure you want to submit your test? You will not be able to change your answers after submission.',
		);

		if (!confirmSubmit) return;

		setIsSubmitting(true);
		try {
			// Prepare responses for submission
			const submissionResponses = questions.map((question) => ({
				questionId: question._id,
				answer: responses[question._id],
			}));

			// Submit the test
			await submitCategoryTest({
				categoryId,
				responses: submissionResponses,
			}).unwrap();

			dispatch(showSuccess('Test completed successfully!'));
			navigate('/dashboard');
		} catch (error: unknown) {
			let errorMessage = 'Failed to submit test results. Please try again.';
			if (error && typeof error === 'object' && 'data' in error) {
				const errorData = error.data as { message?: string };
				errorMessage = errorData?.message || errorMessage;
			}
			dispatch(showError(errorMessage));
		} finally {
			setIsSubmitting(false);
		}
	}, [
		category,
		user,
		categoryId,
		questions,
		responses,
		submitCategoryTest,
		dispatch,
		navigate,
	]);

	if (categoryLoading || questionsLoading) {
		return (
			<div className='min-h-screen bg-gray-100 flex items-center justify-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary-yellow'></div>
			</div>
		);
	}

	if (categoryError || questionsError || !category) {
		return (
			<div className='min-h-screen bg-gray-100 flex items-center justify-center p-4'>
				<div className='text-center'>
					<h1 className='text-xl md:text-2xl font-bold text-gray-800 mb-4'>
						Test Not Available
					</h1>
					<p className='text-gray-600 mb-4'>
						The requested test category could not be found or has no questions.
					</p>
					<button
						onClick={() => navigate('/dashboard')}
						className='px-4 md:px-6 py-2 bg-primary-yellow rounded-lg hover:opacity-90 text-sm md:text-base'
					>
						Back to Dashboard
					</button>
				</div>
			</div>
		);
	}

	if (questions.length === 0) {
		return (
			<div className='min-h-screen bg-gray-100 flex items-center justify-center p-4'>
				<div className='text-center'>
					<h1 className='text-xl md:text-2xl font-bold text-gray-800 mb-4'>
						No Questions Available
					</h1>
					<p className='text-gray-600 mb-4'>
						This test category doesn't have any questions yet.
					</p>
					<button
						onClick={() => navigate('/dashboard')}
						className='px-4 md:px-6 py-2 bg-primary-yellow rounded-lg hover:opacity-90 text-sm md:text-base'
					>
						Back to Dashboard
					</button>
				</div>
			</div>
		);
	}

	// If already submitted and not forcing a retake, show completion page with option to retake
	if (alreadySubmitted && !isForceRetake) {
		const categoryScore =
			scoresData?.data?.categoryTests?.[categoryId || '']?.score || 0;

		return (
			<div className='min-h-screen bg-gray-100 flex items-center justify-center p-4'>
				<div className='bg-white rounded-lg shadow-sm p-8 max-w-md w-full text-center'>
					<div className='mb-6'>
						<div className='w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4'>
							<svg
								xmlns='http://www.w3.org/2000/svg'
								className='h-10 w-10 text-green-600'
								fill='none'
								viewBox='0 0 24 24'
								stroke='currentColor'
							>
								<path
									strokeLinecap='round'
									strokeLinejoin='round'
									strokeWidth={2}
									d='M5 13l4 4L19 7'
								/>
							</svg>
						</div>
						<h2 className='text-2xl font-bold mb-2 text-gray-800'>
							Test Already Completed
						</h2>
						<p className='text-gray-600 mb-4'>
							You have already completed the {category.name} test with a score
							of {categoryScore}.
						</p>
					</div>

					<div className='flex flex-col md:flex-row gap-4 justify-center'>
						<button
							onClick={() => navigate('/dashboard')}
							className='px-6 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-800'
						>
							Back to Dashboard
						</button>
						<button
							onClick={() => setIsForceRetake(true)}
							className='px-6 py-2 bg-primary-yellow rounded-lg hover:opacity-90'
						>
							Retake Test
						</button>
					</div>
				</div>
			</div>
		);
	}

	const currentQuestion = questions[currentQuestionIndex];

	return (
		<div className='min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-14 pb-24 lg:pb-14'>
			{/* Top Navigation Bar */}
			<div className='mb-6 lg:mb-16 flex items-center gap-2 sm:gap-4'>
				<button
					onClick={() => {
						if (
							window.confirm(
								'Are you sure you want to leave the test? Your progress will be lost.',
							)
						) {
							navigate('/dashboard');
						}
					}}
					className='w-10 h-10 flex items-center justify-center bg-primary-yellow rounded-lg hover:opacity-90 transition-opacity flex-shrink-0'
					title='Back to Dashboard'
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
							d='M10 19l-7-7m0 0l7-7m-7 7h18'
						/>
					</svg>
				</button>
				<h1 className='text-lg sm:text-xl font-semibold flex-1 truncate'>
					{category.name}
				</h1>
				<div className='text-gray-600 bg-white py-2 px-3 sm:px-5 rounded-lg font-medium text-sm sm:text-base flex-shrink-0'>
					<span className='hidden sm:inline'>No of Questions Completed: </span>
					<span className='sm:hidden'>Q: </span>
					{currentQuestionIndex + 1}/{questions.length}
				</div>
			</div>

			{/* Main Content */}
			<div className='flex flex-col lg:flex-row gap-6 lg:gap-14'>
				{/* Left Section: Question and Options */}
				<div className='flex-1 bg-white rounded-lg shadow-sm p-4 sm:p-6 order-1'>
					<SwitchTransition mode='out-in'>
						<CSSTransition
							key={currentQuestionIndex}
							addEndListener={(node: HTMLElement, done: () => void) => {
								node.addEventListener('transitionend', done, false);
							}}
							classNames='question-slide'
						>
							<div className='mb-6 sm:mb-8'>
								<p className='text-gray-800 text-base sm:text-lg mb-4 sm:mb-6'>
									{currentQuestionIndex + 1}: {currentQuestion.question}
								</p>

								{/* Render options */}
								{currentQuestion.options &&
									currentQuestion.options.length > 0 && (
										<div className='space-y-3 sm:space-y-4'>
											{currentQuestion.options.map(
												(
													option: {
														text: string;
														value: string | number;
														isCorrect?: boolean;
													},
													index: number,
												) => (
													<button
														key={index}
														onClick={() =>
															handleResponse(currentQuestion._id, option.value)
														}
														className={`w-full p-3 sm:p-4 text-left rounded-lg transition-colors border text-sm sm:text-base ${
															responses[currentQuestion._id] === option.value
																? 'bg-primary-yellow text-white border-primary-yellow'
																: 'bg-white hover:bg-gray-50 border-gray-200'
														}`}
													>
														<span
															className={`inline-block w-6 h-6 sm:w-8 sm:h-8 rounded-full border text-center leading-6 sm:leading-8 mr-2 sm:mr-3 text-xs sm:text-sm ${
																responses[currentQuestion._id] === option.value
																	? 'bg-white text-primary-yellow border-white'
																	: 'border-gray-300'
															}`}
														>
															{String.fromCharCode(65 + index)}
														</span>
														{option.text}
													</button>
												),
											)}
										</div>
									)}
							</div>
						</CSSTransition>
					</SwitchTransition>

					<div className='flex gap-3 sm:gap-6 mt-4 sm:mt-6 pt-4 sm:pt-6'>
						<button
							onClick={handlePrevious}
							disabled={currentQuestionIndex === 0}
							className='px-4 sm:px-6 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base'
						>
							Previous
						</button>
						{currentQuestionIndex === questions.length - 1 ? (
							<button
								onClick={handleSubmit}
								disabled={isSubmitting || isSubmittingTest}
								className='px-4 sm:px-6 py-2 rounded-lg bg-primary-yellow text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base'
							>
								{isSubmitting || isSubmittingTest ? (
									<>
										<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
										Submitting...
									</>
								) : (
									'Submit Test'
								)}
							</button>
						) : (
							<button
								onClick={handleNext}
								className='px-4 sm:px-6 py-2 rounded-lg bg-primary-yellow text-white hover:opacity-90 text-sm sm:text-base'
							>
								Next
							</button>
						)}
					</div>
				</div>

				{/* Desktop: Right Section - Question Palette Only */}
				<div className='hidden lg:block w-80 space-y-8 order-2'>
					{/* Question Palette */}
					<div className='bg-white rounded-lg shadow-sm p-4'>
						<h3 className='text-lg font-medium mb-3'>Question Palette</h3>
						<div className='grid grid-cols-6 gap-4'>
							{questions.map((_, index) => {
								const isAnswered =
									responses[questions[index]._id] !== undefined;
								const isCurrent = currentQuestionIndex === index;

								let buttonClasses =
									'w-full aspect-square rounded-md text-xs font-medium transition-all duration-200 ';

								if (isCurrent) {
									// Current question: black text, white background, green border
									buttonClasses +=
										'text-black bg-white border-2 border-[#13AC2A]';
								} else if (isAnswered) {
									// Answered: white text, green background
									buttonClasses += 'text-white bg-[#13AC2A] hover:opacity-90';
								} else {
									// Not answered: white text, red background
									buttonClasses += 'text-white bg-[#F30000] hover:opacity-90';
								}

								return (
									<button
										key={index}
										onClick={() => setCurrentQuestionIndex(index)}
										className={buttonClasses}
									>
										{index + 1}
									</button>
								);
							})}
						</div>
						<div className='mt-12 space-y-2'>
							<div className='flex items-center text-sm'>
								<div className='w-8 h-8 bg-[#13AC2A] rounded-md mr-2'></div>
								<span>Answered</span>
							</div>
							<div className='flex items-center text-sm'>
								<div className='w-8 h-8 bg-[#F30000] rounded-md mr-2'></div>
								<span>Not Answered</span>
							</div>
							<div className='flex items-center text-sm'>
								<div className='w-8 h-8 bg-white border-2 border-[#13AC2A] rounded-md mr-2'></div>
								<span>Current Question</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Mobile: Collapsible Question Palette */}
			<div className='lg:hidden mt-8 mb-24'>
				{/* Toggle Button */}
				<div className='flex justify-center mb-4'>
					<button
						onClick={() => setIsQuestionPaletteOpen(!isQuestionPaletteOpen)}
						className='bg-white rounded-lg shadow-sm p-3 border border-gray-200 hover:bg-gray-50 transition-all duration-200 flex items-center gap-2'
					>
						<svg
							className={`w-5 h-5 transition-transform duration-200 ${
								isQuestionPaletteOpen ? 'rotate-180' : ''
							}`}
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'
						>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M19 9l-7 7-7-7'
							/>
						</svg>
						<span className='text-sm font-medium'>
							{isQuestionPaletteOpen
								? 'Hide All Questions'
								: 'View All Questions'}
						</span>
						<span className='text-xs text-gray-500'>
							({Object.keys(responses).length}/{questions.length} answered)
						</span>
					</button>
				</div>

				{/* Collapsible Content */}
				<div
					className={`overflow-hidden transition-all duration-300 ease-in-out ${
						isQuestionPaletteOpen
							? 'max-h-[600px] opacity-100'
							: 'max-h-0 opacity-0'
					}`}
				>
					<div className='bg-white rounded-lg shadow-sm p-4'>
						<h3 className='text-base font-medium mb-4 text-center'>
							All Questions
						</h3>
						<div className='grid grid-cols-6 sm:grid-cols-8 gap-3'>
							{questions.map((_, index) => {
								const isAnswered =
									responses[questions[index]._id] !== undefined;
								const isCurrent = currentQuestionIndex === index;

								let buttonClasses =
									'w-full aspect-square rounded-md text-xs font-medium transition-all duration-200 ';

								if (isCurrent) {
									// Current question: black text, white background, green border
									buttonClasses +=
										'text-black bg-white border-2 border-[#13AC2A]';
								} else if (isAnswered) {
									// Answered: white text, green background
									buttonClasses += 'text-white bg-[#13AC2A] hover:opacity-90';
								} else {
									// Not answered: white text, red background
									buttonClasses += 'text-white bg-[#F30000] hover:opacity-90';
								}

								return (
									<button
										key={index}
										onClick={() => {
											setCurrentQuestionIndex(index);
											setIsQuestionPaletteOpen(false); // Close palette after selection
											// Scroll back to question
											window.scrollTo({ top: 0, behavior: 'smooth' });
										}}
										className={buttonClasses}
									>
										{index + 1}
									</button>
								);
							})}
						</div>
						<div className='mt-6 flex justify-center space-x-6 text-sm'>
							<div className='flex items-center'>
								<div className='w-4 h-4 bg-[#13AC2A] rounded-md mr-2'></div>
								<span>Answered</span>
							</div>
							<div className='flex items-center'>
								<div className='w-4 h-4 bg-[#F30000] rounded-md mr-2'></div>
								<span>Not Answered</span>
							</div>
							<div className='flex items-center'>
								<div className='w-4 h-4 bg-white border-2 border-[#13AC2A] rounded-md mr-2'></div>
								<span>Current</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CategoryTestPage;
