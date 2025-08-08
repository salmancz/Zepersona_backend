import { useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import QuestionCategoryCard from '@/components/ui/QuestionCategoryCard';
import AddCategoryModal from '@/components/ui/AddCategoryModal';
import {
	useGetQuestionCategoriesQuery,
	useCreateQuestionCategoryMutation,
	QuestionCategory,
	CreateQuestionCategoryRequest,
	GetQuestionCategoriesResponse,
} from '@/api/questionCategoryApiSlice';
import { useDispatch } from 'react-redux';
import { showSuccess } from '@/features/success/successSlice';
import { showError } from '@/features/error/errorSlice';

const QuestionCategoriesPage = () => {
	const dispatch = useDispatch();

	// State for pagination and filters
	const [page, setPage] = useState(1);

	// State for modals
	const [isAddModalOpen, setIsAddModalOpen] = useState(false);

	// API hooks
	const queryParams = {
		page,
		limit: 12,
	};

	const { data, isLoading, error, refetch } =
		useGetQuestionCategoriesQuery(queryParams);

	const [createCategory, { isLoading: isCreating }] =
		useCreateQuestionCategoryMutation();

	const categories =
		(data?.data as GetQuestionCategoriesResponse)?.categories || [];
	const totalPages =
		(data?.data as GetQuestionCategoriesResponse)?.totalPages || 1;

	// Handlers
	const handleAddCategory = () => {
		setIsAddModalOpen(true);
	};

	const handleSubmitCategory = async (data: CreateQuestionCategoryRequest) => {
		try {
			await createCategory(data).unwrap();
			dispatch(showSuccess('Category created successfully'));

			setIsAddModalOpen(false);
			refetch();
		} catch (error: unknown) {
			const errorMessage =
				error && typeof error === 'object' && 'data' in error
					? (error.data as { message?: string })?.message
					: 'Failed to save category';
			dispatch(showError(errorMessage || 'Failed to save category'));
		}
	};

	if (isLoading) {
		return (
			<div className='min-h-screen bg-gray-100 p-3 sm:p-4 lg:p-8'>
				<PageHeader
					path='Dashboard / Question Categories'
					title='Question Categories'
				/>
				<div className='flex justify-center items-center h-64'>
					<div className='animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600'></div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className='min-h-screen bg-gray-100 p-3 sm:p-4 lg:p-8'>
				<PageHeader
					path='Dashboard / Question Categories'
					title='Question Categories'
				/>
				<div className='flex justify-center items-center h-64'>
					<div className='text-red-600 text-center px-4'>
						Error loading categories. Please try again.
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-gray-100 p-3 sm:p-4 lg:p-8'>
			<div className='flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8'>
				<PageHeader
					path='Dashboard / Question Categories'
					title='Question Categories'
				/>

				<button
					onClick={handleAddCategory}
					className='w-full sm:w-auto font-bold bg-primary-yellow hover:bg-yellow-600 px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base'
				>
					Add Category
				</button>
			</div>

			{/* Categories Grid */}
			<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 px-2 sm:px-8 lg:px-16 py-3 sm:py-5'>
				{categories.length > 0 ? (
					categories.map((category: QuestionCategory) => (
						<QuestionCategoryCard key={category._id} {...category} />
					))
				) : (
					<div className='col-span-full text-center py-8 sm:py-12'>
						<div className='text-gray-500 text-base sm:text-lg'>
							No categories yet
						</div>
						<p className='text-gray-400 mt-2 text-sm sm:text-base px-4'>
							Create your first question category to get started
						</p>
					</div>
				)}
			</div>

			{/* Pagination */}
			{totalPages > 1 && (
				<div className='flex flex-col sm:flex-row justify-center items-center mt-8 sm:mt-12 gap-3 sm:gap-4 px-4'>
					<button
						onClick={() => setPage((p) => Math.max(1, p - 1))}
						disabled={page === 1}
						className='w-full sm:w-auto px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base transition-colors'
					>
						Previous
					</button>
					<span className='px-3 sm:px-4 py-2 font-medium text-gray-700 text-sm sm:text-base'>
						Page {page} of {totalPages}
					</span>
					<button
						onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
						disabled={page === totalPages}
						className='w-full sm:w-auto px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base transition-colors'
					>
						Next
					</button>
				</div>
			)}

			{/* Add/Edit Category Modal */}
			<AddCategoryModal
				isOpen={isAddModalOpen}
				onClose={() => {
					setIsAddModalOpen(false);
				}}
				onSubmit={handleSubmitCategory}
				isLoading={isCreating}
			/>
		</div>
	);
};

export default QuestionCategoriesPage;
