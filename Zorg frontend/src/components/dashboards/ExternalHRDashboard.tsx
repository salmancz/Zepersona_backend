import React, { useState } from 'react';
import JobPostCard from './JobPostCard';
import JobPostModal from './JobPostModal';
import { useGetMyJobPostsQuery } from '../../api/jobPostApiSlice';
import { FaTimes, FaFilter } from 'react-icons/fa';

const ExternalHRDashboard: React.FC = () => {
	const [showModal, setShowModal] = useState(false);
	const [page, setPage] = useState(1);
	const [filters, setFilters] = useState({
		salaryFrom: '',
		salaryTo: '',
		jobType: '',
		company: '',
		designation: '',
	});
	const [appliedFilters, setAppliedFilters] = useState({
		salaryFrom: '',
		salaryTo: '',
		jobType: '',
		company: '',
		designation: '',
	});
	const [isModalOpen, setIsModalOpen] = useState(false);

	const { data, isLoading, isError, refetch } = useGetMyJobPostsQuery({
		page,
		limit: 20,
		...appliedFilters,
	});

	const jobPosts = data?.jobs || [];
	const totalPages = data?.totalPages || 1;

	const handleAddJobPost = () => {
		refetch();
	};

	const handlePrev = () => setPage((p) => Math.max(1, p - 1));
	const handleNext = () => setPage((p) => Math.min(totalPages, p + 1));

	const handleFilterChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
	) => {
		const { name, value } = e.target;
		setFilters((prev) => ({ ...prev, [name]: value }));
	};

	const handleApplyFilters = () => {
		setAppliedFilters(filters);
		setIsModalOpen(false);
		setPage(1); // Reset to first page
	};

	const hasActiveFilters = Object.values(appliedFilters).some(
		(value) => value !== '',
	);

	return (
		<div className='min-h-screen bg-gray-100 p-3 sm:p-4 lg:p-8'>
			{/* Header */}
			<div className='flex flex-col sm:flex-row sm:items-center justify-between mt-3 sm:mt-5 mb-6 sm:mb-8 lg:mb-16 gap-3 sm:gap-4'>
				<span className='text-xl sm:text-2xl lg:text-3xl font-bold text-black'>
					Your Job Posts
				</span>
				<div className='flex flex-col sm:flex-row items-center gap-3 sm:gap-4'>
					<div
						className={`rounded-lg px-3 sm:px-4 lg:px-7 py-2 sm:py-3 text-sm sm:text-base flex justify-between items-center cursor-pointer select-none min-w-[180px] sm:min-w-[200px] lg:min-w-[250px] self-stretch ${
							hasActiveFilters
								? 'bg-primary-yellow text-black'
								: 'bg-gray-200 text-gray-600'
						}`}
						onClick={() => setIsModalOpen(true)}
					>
						<span className='mr-2'>Filter</span>
						<FaFilter className='inline-block align-middle' />
					</div>
					<button
						className='w-full sm:w-auto bg-primary-yellow hover:bg-primary-yellow text-black font-semibold rounded-lg px-3 sm:px-4 lg:px-7 py-2 sm:py-3 text-sm sm:text-base shadow-none focus:outline-none'
						onClick={() => setShowModal(true)}
					>
						Add Job Post
					</button>
				</div>
			</div>

			{/* Job posts grid */}
			<div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 px-1 sm:px-2 lg:px-4'>
				{isLoading ? (
					<div className='col-span-full text-center py-8 text-gray-600'>
						Loading...
					</div>
				) : isError ? (
					<div className='col-span-full text-center py-8 text-red-600'>
						Error loading job posts.
					</div>
				) : jobPosts.length === 0 ? (
					<div className='col-span-full text-center py-8 text-gray-600'>
						No job posts found.
					</div>
				) : (
					jobPosts.map((job, idx) => (
						<JobPostCard key={job._id || idx} {...job} />
					))
				)}
			</div>

			{/* Pagination Controls */}
			<div className='flex flex-col sm:flex-row justify-center items-center mt-6 sm:mt-8 gap-3 sm:gap-4 px-2 sm:px-4'>
				<button
					disabled={page === 1}
					onClick={handlePrev}
					className='w-full sm:w-auto px-3 sm:px-4 py-2 rounded bg-gray-200 disabled:opacity-50 text-sm sm:text-base hover:bg-gray-300 transition-colors'
				>
					Previous
				</button>
				<span className='font-semibold text-sm sm:text-base text-gray-700'>
					Page {page} of {totalPages}
				</span>
				<button
					disabled={page === totalPages}
					onClick={handleNext}
					className='w-full sm:w-auto px-3 sm:px-4 py-2 rounded bg-gray-200 disabled:opacity-50 text-sm sm:text-base hover:bg-gray-300 transition-colors'
				>
					Next
				</button>
			</div>

			<JobPostModal
				isOpen={showModal}
				onClose={() => setShowModal(false)}
				onSubmit={handleAddJobPost}
			/>

			{/* Filter Modal */}
			{isModalOpen && (
				<div className='fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-3 sm:p-4 z-50'>
					<div className='bg-white p-4 sm:p-6 lg:p-8 rounded-lg max-h-[90vh] overflow-y-auto shadow-xl w-full max-w-sm sm:max-w-md lg:max-w-lg'>
						<div className='flex items-center justify-between mb-4 sm:mb-6'>
							<h2 className='text-lg sm:text-xl font-bold'>Filter Job Posts</h2>
							<button
								className='bg-gray-200 p-2 rounded-lg hover:bg-gray-300 transition-colors'
								onClick={() => setIsModalOpen(false)}
							>
								<FaTimes />
							</button>
						</div>
						<div className='space-y-3 sm:space-y-4'>
							<div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4'>
								<input
									type='number'
									name='salaryFrom'
									value={filters.salaryFrom}
									onChange={handleFilterChange}
									placeholder='Salary From'
									className='w-full px-3 sm:px-4 py-2 border rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500'
								/>
								<input
									type='number'
									name='salaryTo'
									value={filters.salaryTo}
									onChange={handleFilterChange}
									placeholder='Salary To'
									className='w-full px-3 sm:px-4 py-2 border rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500'
								/>
							</div>
							<select
								name='jobType'
								value={filters.jobType}
								onChange={handleFilterChange}
								className='w-full px-3 sm:px-4 py-2 border rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500'
							>
								<option value=''>All Job Types</option>
								<option value='FULL_TIME'>Full Time</option>
								<option value='PART_TIME'>Part Time</option>
								<option value='REMOTE'>Remote</option>
								<option value='HYBRID'>Hybrid</option>
							</select>
							<input
								type='text'
								name='company'
								value={filters.company}
								onChange={handleFilterChange}
								placeholder='Company Name'
								className='w-full px-3 sm:px-4 py-2 border rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500'
							/>
							<input
								type='text'
								name='designation'
								value={filters.designation}
								onChange={handleFilterChange}
								placeholder='Job Title'
								className='w-full px-3 sm:px-4 py-2 border rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500'
							/>
						</div>
						<div className='flex justify-end mt-4 sm:mt-6'>
							<button
								className='px-4 py-2 bg-primary-yellow text-black rounded text-sm sm:text-base hover:bg-yellow-600 transition-colors'
								onClick={handleApplyFilters}
							>
								Apply Filters
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default ExternalHRDashboard;
