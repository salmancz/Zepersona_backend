import React, { useState, useMemo } from 'react';
import { useGetCandidatesQuery } from '@/api/employeeApiSlice';
import PageHeader from '@/components/ui/PageHeader';
import CandidateFilterModal, {
	FilterState,
} from '@/components/ui/CandidateFilterModal';
import { FaSearch, FaFilter } from 'react-icons/fa';
import { StarRating } from '../components/ui/PersonaComponents';

interface CandidateCardProps {
	candidate: {
		_id: string;
		name: string;
		email: string;
		profilePicUrl?: string;
		designation?: string;
		about?: string;
		rating?: number;
	};
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate }) => {
	return (
		<div className='bg-white rounded-card px-4 sm:px-6 lg:px-9 py-4 sm:py-5 hover:shadow-lg transition-shadow duration-200'>
			<div className='flex flex-col sm:flex-row items-center sm:items-start gap-4'>
				{/* Profile Image */}
				<img
					src={candidate.profilePicUrl || 'https://placehold.co/80x80'}
					alt={candidate.name}
					className='w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full object-cover flex-shrink-0'
				/>

				<div className='flex flex-col gap-1 justify-center items-center sm:items-start text-center sm:text-left'>
					{/* Name */}
					<h3 className='text-lg sm:text-xl font-bold text-neutral-black truncate max-w-full'>
						{candidate.name}
					</h3>

					<div>
						<StarRating rating={candidate.rating || 0} />
					</div>

					{/* Designation */}
					<div className='text-sm font-normal pl-1'>
						{candidate.designation || ''}
					</div>
				</div>
			</div>

			{/* About Section */}
			<div className='mt-4 sm:mt-6 font-normal'>
				<h4 className='mb-2 text-sm sm:text-base font-medium'>About:</h4>
				<p
					className='leading-relaxed overflow-hidden text-sm sm:text-base'
					style={{
						display: '-webkit-box',
						WebkitLineClamp: 3,
						WebkitBoxOrient: 'vertical' as const,
					}}
				>
					{candidate.about ||
						'No additional information available about this candidate.'}
				</p>
			</div>
		</div>
	);
};

const CandidateDetailsPage: React.FC = () => {
	const [searchQuery, setSearchQuery] = useState('');
	const [submittedSearchQuery, setSubmittedSearchQuery] = useState('');
	const [page, setPage] = useState(1);
	const [limit] = useState(12); // 12 cards to show 4 rows of 3 cards each
	const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

	// Filter state
	const [filters, setFilters] = useState<FilterState>({
		starRating: { min: 0, max: 5, order: null },
		particularTestsRank: false,
		skills: [],
		jobRole: [],
		experience: [],
		experienceRange: { min: 0, max: 20 },
		languages: [],
		location: [],
		maritalStatus: [],
	});

	const queryParams = useMemo(() => {
		const params: {
			page: number;
			limit: number;
			searchQuery: string;
			sortField?: string;
			sortOrder?: 'asc' | 'desc';
			particularTestsRank?: boolean;
			skills?: string[];
			jobRole?: string[];
			experience?: string[];
			languages?: string[];
			location?: string[];
			maritalStatus?: string[];
		} = {
			page,
			limit,
			searchQuery: submittedSearchQuery,
		};

		// Add sorting based on star rating order
		if (filters.starRating.order === 'lowToHigh') {
			params.sortField = 'rating';
			params.sortOrder = 'asc';
		} else if (filters.starRating.order === 'highToLow') {
			params.sortField = 'rating';
			params.sortOrder = 'desc';
		}

		// Add other filters
		if (filters.particularTestsRank) {
			params.particularTestsRank = true;
		}
		if (filters.skills.length > 0) {
			params.skills = filters.skills;
		}
		if (filters.jobRole.length > 0) {
			params.jobRole = filters.jobRole;
		}
		if (filters.experience.length > 0) {
			params.experience = filters.experience;
		}
		if (filters.languages.length > 0) {
			params.languages = filters.languages;
		}
		if (filters.location.length > 0) {
			params.location = filters.location;
		}
		if (filters.maritalStatus.length > 0) {
			params.maritalStatus = filters.maritalStatus;
		}

		return params;
	}, [page, limit, submittedSearchQuery, filters]);

	const { data, isLoading, error } = useGetCandidatesQuery(queryParams, {
		refetchOnMountOrArgChange: false,
	});

	const candidates = data?.candidates || [];
	const totalPages = data?.totalPages || 1;

	const handleSearch = () => {
		setSubmittedSearchQuery(searchQuery);
		setPage(1); // Reset to first page when searching
	};

	const handlePageChange = (newPage: number) => {
		setPage(newPage);
	};

	const handleFilterApply = (newFilters: FilterState) => {
		setFilters(newFilters);
		setPage(1); // Reset to first page when filtering
	};

	if (isLoading) {
		return (
			<div className='min-h-screen bg-primary-coral p-4 sm:p-6'>
				<div className='max-w-7xl mx-auto'>
					<PageHeader path='Dashboard / Candidates' title='Candidate Details' />
					<div className='flex justify-center items-center py-12'>
						<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary-yellow'></div>
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className='min-h-screen bg-primary-coral p-4 sm:p-6'>
				<div className='max-w-7xl mx-auto'>
					<PageHeader path='Dashboard / Candidates' title='Candidate Details' />
					<div className='bg-red-50 border border-red-200 rounded-card p-4 text-red-700 text-center'>
						Error loading candidates. Please try again.
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-primary-coral p-4 sm:p-6'>
			<div className='max-w-7xl mx-auto'>
				{/* Page Header */}
				<PageHeader path='Dashboard / Candidates' title='Candidate Details' />

				{/* Filter and Search Section */}
				<div className='flex flex-col sm:flex-row gap-4 mb-6'>
					{/* Filter Button */}
					<button
						onClick={() => setIsFilterModalOpen(true)}
						className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-white flex items-center justify-center sm:justify-start gap-2 w-full sm:w-auto`}
						style={{ boxShadow: '0px 4px 4px 0px #0000000A' }}
					>
						<FaFilter />
						Filter
					</button>

					{/* Search Section */}
					<div className='flex-1 flex flex-col sm:flex-row gap-3 sm:gap-4'>
						<div className='relative flex-1'>
							<input
								type='text'
								placeholder='Search candidates...'
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className='w-full input-field border-0 pl-10 py-2 sm:py-2.5'
								style={{ boxShadow: '0px 4px 4px 0px #0000000A' }}
							/>
							<FaSearch className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400' />
						</div>
						<button
							onClick={handleSearch}
							className='btn-primary flex justify-center items-center gap-2 rounded-lg py-2 sm:py-2.5 px-4 sm:px-6'
						>
							<FaSearch className='sm:hidden' />
							<span>Search</span>
						</button>
					</div>
				</div>

				{/* Filter Modal */}
				<CandidateFilterModal
					isOpen={isFilterModalOpen}
					onClose={() => setIsFilterModalOpen(false)}
					onApply={handleFilterApply}
					initialFilters={filters}
				/>

				{/* Candidates Grid */}
				{candidates.length === 0 ? (
					<div className='bg-white rounded-card shadow-sm p-6 sm:p-12 text-center border border-neutral-light'>
						<div className='text-gray-500 mb-4'>
							<FaSearch className='mx-auto text-3xl sm:text-4xl mb-4' />
							<h3 className='text-base sm:text-lg font-medium text-neutral-black'>
								No candidates found
							</h3>
							<p className='text-xs sm:text-sm text-gray-600'>
								Try adjusting your search criteria
							</p>
						</div>
					</div>
				) : (
					<>
						{/* Cards Grid */}
						<div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8'>
							{candidates.map((candidate) => (
								<CandidateCard
									key={candidate._id}
									candidate={{
										...candidate,
										designation: candidate.designation,
										about:
											candidate.aboutMeData?.aboutMe ||
											'No additional information available about this candidate.',
										rating:
											candidate.aboutMeData?.rating || candidate.rating || 0,
									}}
								/>
							))}
						</div>

						{/* Pagination */}
						{totalPages > 1 && (
							<div className='flex flex-wrap justify-center items-center gap-2'>
								<button
									onClick={() => handlePageChange(page - 1)}
									disabled={page === 1}
									className='btn-secondary text-sm sm:text-base px-3 sm:px-4 py-1.5 sm:py-2 disabled:opacity-50 disabled:cursor-not-allowed'
								>
									Previous
								</button>

								{[...Array(totalPages)].map((_, index) => {
									const pageNumber = index + 1;
									const isCurrentPage = pageNumber === page;

									return (
										<button
											key={pageNumber}
											onClick={() => handlePageChange(pageNumber)}
											className={`px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-card transition-colors duration-200 ${
												isCurrentPage
													? 'bg-primary-yellow text-neutral-black'
													: 'border border-neutral-light hover:bg-neutral-light'
											}`}
										>
											{pageNumber}
										</button>
									);
								})}

								<button
									onClick={() => handlePageChange(page + 1)}
									disabled={page === totalPages}
									className='btn-secondary text-sm sm:text-base px-3 sm:px-4 py-1.5 sm:py-2 disabled:opacity-50 disabled:cursor-not-allowed'
								>
									Next
								</button>
							</div>
						)}
					</>
				)}
			</div>
		</div>
	);
};

export default CandidateDetailsPage;
