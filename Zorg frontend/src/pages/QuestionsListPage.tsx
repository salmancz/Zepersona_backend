import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '@/components/ui/PageHeader';
import {
	useGetQuestionCategoryByIdQuery,
	QuestionCategory,
} from '@/api/questionCategoryApiSlice';
import {
	useGetQuestionsByCategoryQuery,
	useDeleteQuestionMutation,
} from '@/api/questionApiSlice';
import { useDispatch } from 'react-redux';
import { showSuccess } from '@/features/success/successSlice';
import { showError } from '@/features/error/errorSlice';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { FaEdit } from 'react-icons/fa';

const QuestionsListPage = () => {
	const { categoryId } = useParams<{ categoryId: string }>();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [page, setPage] = useState(1);
	const [searchQuery, setSearchQuery] = useState('');
	const [showConfirmDialog, setShowConfirmDialog] = useState(false);
	const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);

	// Get category details
	const { data: categoryData, isLoading: isCategoryLoading } =
		useGetQuestionCategoryByIdQuery(categoryId || '', { skip: !categoryId });

	// Get questions by category
	const {
		data: questionsData,
		isLoading: isQuestionsLoading,
		error: questionsError,
		refetch,
	} = useGetQuestionsByCategoryQuery(
		{
			categoryId: categoryId || '',
			page,
			limit: 10,
			search: searchQuery,
		},
		{ skip: !categoryId },
	);

	// Mutations
	const [deleteQuestion, { isLoading: isDeleting }] =
		useDeleteQuestionMutation();

	const category = categoryData?.data as QuestionCategory;
	const questions = questionsData?.data?.questions || [];
	const totalPages = questionsData?.data?.totalPages || 1;

	const handleEditQuestion = (questionId: string) => {
		navigate(`/questions/${categoryId}/edit/${questionId}`);
	};

	const handleDeleteQuestion = async (questionId: string) => {
		setQuestionToDelete(questionId);
		setShowConfirmDialog(true);
	};

	const confirmDelete = async () => {
		if (questionToDelete) {
			try {
				await deleteQuestion(questionToDelete).unwrap();
				dispatch(showSuccess('Question deleted successfully'));
				refetch();
			} catch (error: unknown) {
				const errorMessage =
					error && typeof error === 'object' && 'data' in error
						? (error.data as { message?: string })?.message
						: 'Failed to delete question';
				dispatch(showError(errorMessage || 'Failed to delete question'));
			} finally {
				setShowConfirmDialog(false);
				setQuestionToDelete(null);
			}
		}
	};

	const handleAddQuestion = () => {
		navigate(`/questions/${categoryId}/add`);
	};

	if (isCategoryLoading || isQuestionsLoading) {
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

	if (questionsError) {
		return (
			<div className='min-h-screen bg-gray-100 p-8'>
				<div className='flex justify-center items-center h-64'>
					<div className='text-red-600'>
						Error loading questions. Please try again.
					</div>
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
						onClick={() => navigate(-1)}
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
						path={`Dashboard / Question / ${category.name}`}
						title={`${category.name}`}
					/>
				</div>

				<div className='flex items-center gap-4'>
					{/* Search Bar */}
					<div className='relative'>
						<input
							type='text'
							placeholder='Search questions...'
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className='pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64'
						/>
						<svg
							className='absolute left-3 top-2.5 h-7 w-5 text-gray-400'
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'
						>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
							/>
						</svg>
					</div>

					{/* Add Button */}
					<button
						onClick={handleAddQuestion}
						className='font-bold bg-primary-yellow hover:bg-primary-yellow px-6 py-3 rounded-lg transition-colors'
					>
						Add Question
					</button>
				</div>
			</div>

			{/* Questions Table */}
			<div className='bg-white shadow-sm rounded-lg overflow-hidden'>
				<div className='overflow-x-auto'>
					<table className='min-w-full '>
						<thead className='bg-primary-yellow'>
							<tr>
								<th
									scope='col'
									className='px-6 py-3 w-44 text-left text-base font-bold uppercase tracking-wider border-r border-b border-[#0000001A]'
								>
									Question No
								</th>
								<th
									scope='col'
									className='px-6 py-3 text-left text-base font-bold uppercase tracking-wider border-r border-b border-[#0000001A]'
								>
									Question
								</th>
								<th
									scope='col'
									className='px-6 py-3 max-w-9 text-right text-base font-bold uppercase tracking-wider border-b border-[#0000001A]'
								>
									Actions
								</th>
							</tr>
						</thead>
						<tbody className='bg-white divide-y divide-gray-200'>
							{questions.length === 0 ? (
								<tr>
									<td
										colSpan={3}
										className='px-6 py-8 text-center text-gray-500'
									>
										{searchQuery
											? 'No questions found matching your search.'
											: 'No questions yet. Click "Add Question" to get started.'}
									</td>
								</tr>
							) : (
								questions.map((question) => (
									<tr key={question._id} className='hover:bg-gray-50'>
										<td className='px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-[#0000001A]'>
											{question.questionNo}
										</td>
										<td className='px-6 py-4 text-sm text-gray-900 border-r border-[#0000001A]'>
											{question.question}
										</td>
										<td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
											<div className='flex justify-end gap-2'>
												<button
													onClick={() => handleEditQuestion(question._id)}
													className=''
													title='Edit Question'
													disabled={isDeleting}
												>
													<FaEdit height={20} width={20} />
												</button>
												<button
													onClick={() => handleDeleteQuestion(question._id)}
													className='text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors'
													title='Delete Question'
													disabled={isDeleting}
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
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</div>

			{/* Pagination */}
			{questions.length > 0 && totalPages > 1 && (
				<div className='flex justify-center items-center mt-8 gap-4'>
					<button
						onClick={() => setPage((p) => Math.max(1, p - 1))}
						disabled={page === 1 || isQuestionsLoading}
						className='px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
					>
						Previous
					</button>
					<span className='px-4 py-2 font-medium text-gray-700'>
						Page {page} of {totalPages}
					</span>
					<button
						onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
						disabled={page === totalPages || isQuestionsLoading}
						className='px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
					>
						Next
					</button>
				</div>
			)}

			{/* Confirm Delete Dialog */}
			<ConfirmDialog
				isOpen={showConfirmDialog}
				onConfirm={confirmDelete}
				onCancel={() => setShowConfirmDialog(false)}
				title='Confirm Delete'
				message='Are you sure you want to delete this question?'
				confirmText='Delete'
				cancelText='Cancel'
			/>
		</div>
	);
};

export default QuestionsListPage;
