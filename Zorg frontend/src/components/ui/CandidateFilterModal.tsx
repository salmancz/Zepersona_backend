import React, { useState, useEffect } from 'react';
import {
	FaTimes,
	FaFilter,
	FaBriefcase,
	FaClock,
	FaSort,
} from 'react-icons/fa';
import {
	useGetUniqueJobRolesQuery,
	useGetUniqueLanguagesQuery,
} from '@/api/employeeApiSlice';
import { IoPerson, IoPeopleSharp } from 'react-icons/io5';

// Custom styles for range slider
const sliderStyles = `
.slider-thumb::-webkit-slider-thumb {
	appearance: none;
	height: 20px;
	width: 20px;
	border-radius: 50%;
	background: #FDB940;
	cursor: pointer;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.slider-thumb::-moz-range-thumb {
	height: 20px;
	width: 20px;
	border-radius: 50%;
	background: #FDB940;
	cursor: pointer;
	border: none;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.slider-thumb {
	background: linear-gradient(to right, #FDB940 0%, #FDB940 50%, #e5e5e5 50%, #e5e5e5 100%);
}
`;

export interface FilterState {
	starRating: {
		min: number;
		max: number;
		order: 'lowToHigh' | 'highToLow' | null;
	};
	particularTestsRank: boolean;
	skills: string[];
	jobRole: string[];
	experience: string[];
	experienceRange: {
		min: number;
		max: number;
	};
	languages: string[];
	location: string[];
	maritalStatus: string[];
}

type FilterType =
	| 'starRating'
	| 'jobRole'
	| 'experience'
	| 'languages'
	| 'maritalStatus';

interface CandidateFilterModalProps {
	isOpen: boolean;
	onClose: () => void;
	onApply: (filters: FilterState) => void;
	initialFilters: FilterState;
}

const CandidateFilterModal: React.FC<CandidateFilterModalProps> = ({
	isOpen,
	onClose,
	onApply,
	initialFilters,
}) => {
	// Fetch dynamic data for job roles and languages
	const { data: jobRolesData, isLoading: jobRolesLoading } =
		useGetUniqueJobRolesQuery();
	const { data: languagesData, isLoading: languagesLoading } =
		useGetUniqueLanguagesQuery();

	// Extract the arrays from the API response
	const jobRoleOptions = jobRolesData?.data || [];
	const languageOptions = languagesData?.data || [];

	// Ensure filters have all required properties with defaults
	const getDefaultFilters = (): FilterState => ({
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

	const [filters, setFilters] = useState<FilterState>(() => ({
		...getDefaultFilters(),
		...initialFilters,
		experienceRange: initialFilters.experienceRange || { min: 0, max: 20 },
	}));
	const [selectedFilterType, setSelectedFilterType] =
		useState<FilterType>('starRating');

	useEffect(() => {
		setFilters({
			...getDefaultFilters(),
			...initialFilters,
			experienceRange: initialFilters.experienceRange || { min: 0, max: 20 },
		});
	}, [initialFilters]);

	const handleApply = () => {
		onApply(filters);
		onClose();
	};

	if (!isOpen) return null;

	const maritalStatusOptions = ['Single', 'Married', 'Divorced', 'Widowed'];

	const filterOptions = [
		{
			id: 'starRating' as FilterType,
			label: 'Star Rating',
			icon: <FaSort />,
		},
		{
			id: 'jobRole' as FilterType,
			label: 'Job Role',
			icon: <FaBriefcase />,
		},
		{
			id: 'experience' as FilterType,
			label: 'Experience',
			icon: <FaClock />,
		},
		{
			id: 'languages' as FilterType,
			label: 'Language Known',
			icon: <IoPerson />,
		},
		{
			id: 'maritalStatus' as FilterType,
			label: 'Marital Status',
			icon: <IoPeopleSharp />,
		},
	];

	const handleStarRatingFilter = (order: 'lowToHigh' | 'highToLow') => {
		setFilters((prev) => ({
			...prev,
			starRating: { ...prev.starRating, order },
		}));
	};

	const handleExperienceRangeChange = (min: number, max: number) => {
		// Ensure min doesn't exceed max and max doesn't go below min
		if (min > max) {
			setFilters((prev) => ({
				...prev,
				experienceRange: { min: max, max },
			}));
		} else {
			setFilters((prev) => ({
				...prev,
				experienceRange: { min, max },
			}));
		}
	};

	const renderRightSection = () => {
		switch (selectedFilterType) {
			case 'starRating':
				return (
					<div className='space-y-4'>
						<h3 className='font-semibold text-neutral-black mb-4'>
							Star Rating Order
						</h3>
						<div className='flex flex-col gap-3'>
							<button
								onClick={() => {
									handleStarRatingFilter('lowToHigh');
								}}
								className={`p-4 rounded-lg border text-left transition-colors ${
									filters.starRating.order === 'lowToHigh'
										? 'bg-primary-yellow border-primary-yellow text-neutral-black'
										: 'border-neutral-light hover:bg-neutral-light'
								}`}
							>
								<div className='flex items-center gap-3'>
									<span className='text-xl'>⬆️</span>
									<div>
										<div className='font-medium'>Low to High</div>
										<div className='text-sm text-gray-600'>
											Sort candidates from lowest to highest rating
										</div>
									</div>
								</div>
							</button>
							<button
								onClick={() => {
									handleStarRatingFilter('highToLow');
								}}
								className={`p-4 rounded-lg border text-left transition-colors ${
									filters.starRating.order === 'highToLow'
										? 'bg-primary-yellow border-primary-yellow text-neutral-black'
										: 'border-neutral-light hover:bg-neutral-light'
								}`}
							>
								<div className='flex items-center gap-3'>
									<span className='text-xl'>⬇️</span>
									<div>
										<div className='font-medium'>High to Low</div>
										<div className='text-sm text-gray-600'>
											Sort candidates from highest to lowest rating
										</div>
									</div>
								</div>
							</button>
						</div>
					</div>
				);

			case 'jobRole':
				return (
					<div className='space-y-4'>
						<h3 className='font-semibold text-neutral-black mb-4'>
							Select Job Roles
						</h3>
						<div className='grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 max-h-[60vh] lg:max-h-96 overflow-y-auto'>
							{jobRolesLoading ? (
								<div className='col-span-1 sm:col-span-2 text-center py-4'>
									<div className='animate-spin rounded-full h-6 w-6 border-b-2 border-primary-yellow mx-auto'></div>
									<p className='text-sm text-gray-500 mt-2'>
										Loading job roles...
									</p>
								</div>
							) : jobRoleOptions.length === 0 ? (
								<div className='col-span-1 sm:col-span-2 text-center py-4 text-gray-500'>
									No job roles available
								</div>
							) : (
								jobRoleOptions.map((role) => (
									<label
										key={role}
										className='flex items-center gap-2 sm:gap-3 cursor-pointer p-2 hover:bg-gray-50 rounded'
									>
										<input
											type='checkbox'
											checked={filters.jobRole.includes(role)}
											onChange={(e) => {
												const newRoles = e.target.checked
													? [...filters.jobRole, role]
													: filters.jobRole.filter((r) => r !== role);
												setFilters((prev) => ({ ...prev, jobRole: newRoles }));
											}}
											className='w-4 h-4 text-primary-yellow bg-gray-100 border-gray-300 rounded focus:ring-primary-yellow focus:ring-2'
										/>
										<span className='text-sm text-neutral-black'>{role}</span>
									</label>
								))
							)}
						</div>
					</div>
				);

			case 'experience': {
				const experienceRange = filters.experienceRange || { min: 0, max: 20 };
				return (
					<div className='space-y-4'>
						<h3 className='font-semibold text-neutral-black mb-4'>
							Experience Range (Years)
						</h3>
						<div className='space-y-6'>
							<div className='px-4'>
								<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
									<div>
										<label className='block text-sm font-medium text-gray-700 mb-2'>
											Minimum Experience (Years)
										</label>
										<input
											type='number'
											min='0'
											max='50'
											value={experienceRange.min}
											onChange={(e) => {
												const value = parseInt(e.target.value) || 0;
												handleExperienceRangeChange(
													Math.max(0, value),
													Math.max(experienceRange.max, value),
												);
											}}
											className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-yellow focus:border-primary-yellow'
											placeholder='0'
										/>
									</div>
									<div>
										<label className='block text-sm font-medium text-gray-700 mb-2'>
											Maximum Experience (Years)
										</label>
										<input
											type='number'
											min='0'
											max='50'
											value={experienceRange.max}
											onChange={(e) => {
												const value = parseInt(e.target.value) || 0;
												handleExperienceRangeChange(
													Math.min(experienceRange.min, value),
													Math.max(0, value),
												);
											}}
											className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-yellow focus:border-primary-yellow'
											placeholder='20'
										/>
									</div>
								</div>
							</div>
						</div>
					</div>
				);
			}

			case 'languages':
				return (
					<div className='space-y-4'>
						<h3 className='font-semibold text-neutral-black mb-4'>
							Select Languages
						</h3>
						<div className='grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 max-h-[60vh] lg:max-h-96 overflow-y-auto'>
							{languagesLoading ? (
								<div className='col-span-1 sm:col-span-2 text-center py-4'>
									<div className='animate-spin rounded-full h-6 w-6 border-b-2 border-primary-yellow mx-auto'></div>
									<p className='text-sm text-gray-500 mt-2'>
										Loading languages...
									</p>
								</div>
							) : languageOptions.length === 0 ? (
								<div className='col-span-1 sm:col-span-2 text-center py-4 text-gray-500'>
									No languages available
								</div>
							) : (
								languageOptions.map((language) => (
									<label
										key={language}
										className='flex items-center gap-2 sm:gap-3 cursor-pointer p-2 hover:bg-gray-50 rounded'
									>
										<input
											type='checkbox'
											checked={filters.languages.includes(language)}
											onChange={(e) => {
												const newLanguages = e.target.checked
													? [...filters.languages, language]
													: filters.languages.filter((l) => l !== language);
												setFilters((prev) => ({
													...prev,
													languages: newLanguages,
												}));
											}}
											className='w-4 h-4 text-primary-yellow bg-gray-100 border-gray-300 rounded focus:ring-primary-yellow focus:ring-2'
										/>
										<span className='text-sm text-neutral-black'>
											{language}
										</span>
									</label>
								))
							)}
						</div>
					</div>
				);

			case 'maritalStatus':
				return (
					<div className='space-y-4'>
						<h3 className='font-semibold text-neutral-black mb-4'>
							Select Marital Status
						</h3>
						<div className='space-y-3'>
							{maritalStatusOptions.map((status) => (
								<label
									key={status}
									className='flex items-center gap-3 cursor-pointer p-3 hover:bg-gray-50 rounded-lg border'
								>
									<input
										type='checkbox'
										checked={filters.maritalStatus.includes(status)}
										onChange={(e) => {
											const newStatus = e.target.checked
												? [...filters.maritalStatus, status]
												: filters.maritalStatus.filter((s) => s !== status);
											setFilters((prev) => ({
												...prev,
												maritalStatus: newStatus,
											}));
										}}
										className='w-4 h-4 text-primary-yellow bg-gray-100 border-gray-300 rounded focus:ring-primary-yellow focus:ring-2'
									/>
									<span className='text-sm text-neutral-black'>{status}</span>
								</label>
							))}
						</div>
					</div>
				);

			default:
				return null;
		}
	};

	return (
		<>
			<style>{sliderStyles}</style>
			<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-start z-50'>
				<div className='bg-[#F7F7F7] p-4 sm:p-6 rounded-lg w-[95%] sm:w-[90%] lg:w-[80%] max-w-[900px] max-h-[90vh] overflow-hidden shadow-xl mx-auto'>
					{/* Header */}
					<div className='flex items-center justify-between mb-4 sm:mb-6'>
						<div className='flex items-center gap-2 sm:gap-3'>
							<FaFilter className='text-sm sm:text-base' />
							<h2 className='text-lg sm:text-xl font-semibold text-neutral-black'>
								Filter by:
							</h2>
						</div>
						<button
							onClick={onClose}
							className='bg-primary-yellow hover:bg-primary-yellow/80 p-1.5 sm:p-2 rounded-lg transition-colors'
						>
							<FaTimes className='text-sm sm:text-base' />
						</button>
					</div>

					{/* Responsive Layout */}
					<div className='flex flex-col lg:flex-row gap-4 sm:gap-6 h-[calc(90vh-120px)] overflow-hidden'>
						{/* Filter Categories */}
						<div className='lg:border-r lg:border-neutral-light lg:pr-6 flex-shrink-0 overflow-y-auto'>
							<div className='flex lg:flex-col gap-2 sm:gap-4 overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0'>
								{filterOptions.map((option) => (
									<button
										key={option.id}
										onClick={() => setSelectedFilterType(option.id)}
										className={`flex-shrink-0 lg:w-full flex items-center justify-between gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg text-left border border-[#0000001A] transition-colors whitespace-nowrap ${
											selectedFilterType === option.id
												? 'bg-primary-yellow text-neutral-black'
												: 'bg-[#FFFFFF] text-neutral-black'
										}`}
									>
										<span className='text-sm sm:text-base font-medium'>
											{option.label}
										</span>
										{option.icon}
									</button>
								))}
							</div>
						</div>

						{/* Filter Options */}
						<div className='flex-1 flex flex-col justify-between overflow-y-auto min-h-0'>
							<div className='overflow-y-auto pr-2'>{renderRightSection()}</div>
							<div className='mt-4 pt-4 border-t lg:border-t-0'>
								<button
									onClick={handleApply}
									className='w-full lg:w-auto bg-primary-yellow hover:bg-primary-yellow/80 text-neutral-black px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg transition-colors font-bold lg:max-w-fit lg:self-end'
								>
									Apply
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default CandidateFilterModal;
