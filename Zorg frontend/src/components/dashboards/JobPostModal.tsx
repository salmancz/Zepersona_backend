import React, { useState } from 'react';
import Button from '../elements/Button';
import { useAddJobPostMutation } from '../../api/jobPostApiSlice';

interface JobPostModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: () => void;
}

export interface JobPostFormData {
	designation: string;
	location: string;
	salary: number;
	jobType: string[];
	company: string;
}

const JOB_TYPE_MAP: Record<string, string> = {
	'Full-time': 'FULL_TIME',
	'Part-time': 'PART_TIME',
	Remote: 'REMOTE',
	Hybrid: 'HYBRID',
	Onsite: 'ONSITE',
};

const JOB_TYPES = ['Full-time', 'Part-time', 'Remote', 'Hybrid', 'Onsite'];

const JobPostModal: React.FC<JobPostModalProps> = ({
	isOpen,
	onClose,
	onSubmit,
}) => {
	const [form, setForm] = useState<JobPostFormData>({
		designation: '',
		location: '',
		salary: 0,
		jobType: [],
		company: '',
	});
	const [showTypeDropdown, setShowTypeDropdown] = useState(false);
	const [addJobPost] = useAddJobPostMutation();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setForm((prev) => ({
			...prev,
			[name]: name === 'salary' ? Number(value) : value,
		}));
	};

	const handleTypeChange = (type: string) => {
		setForm((prev) => ({
			...prev,
			jobType: prev.jobType.includes(type)
				? prev.jobType.filter((t) => t !== type)
				: [...prev.jobType, type],
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const mappedTypes = form.jobType.map((t) => JOB_TYPE_MAP[t] || t);
		try {
			await addJobPost({ ...form, jobType: mappedTypes }).unwrap();
			onSubmit();
			onClose();
		} catch (err) {
			// Optionally handle error
		}
	};

	if (!isOpen) return null;

	return (
		<div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40'>
			<div className='bg-white rounded-xl shadow-lg w-full max-w-md p-8 relative'>
				<button
					className='absolute top-4 right-8 text-gray-400 hover:text-gray-700 text-4xl'
					onClick={onClose}
					aria-label='Close'
				>
					&times;
				</button>
				<form onSubmit={handleSubmit} className='space-y-5 mt-8'>
					<div>
						<input
							type='text'
							name='company'
							value={form.company}
							onChange={handleChange}
							placeholder='Company'
							className='w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-yellow'
							required
						/>
					</div>
					<div>
						<input
							type='text'
							name='designation'
							value={form.designation}
							onChange={handleChange}
							placeholder='Designation'
							className='w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-yellow'
							required
						/>
					</div>
					<div>
						<input
							type='text'
							name='location'
							value={form.location}
							onChange={handleChange}
							placeholder='Location'
							className='w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-yellow'
							required
						/>
					</div>
					<div>
						<input
							type='number'
							name='salary'
							value={form.salary}
							onChange={handleChange}
							placeholder='Salary (USD/year)'
							className='w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-yellow'
							min={0}
							required
						/>
					</div>
					<div className='relative'>
						<div
							className='w-full border border-gray-300 rounded-lg px-4 py-2 bg-white cursor-pointer flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-primary-yellow'
							onClick={() => setShowTypeDropdown((prev) => !prev)}
						>
							<span
								className={form.jobType.length ? 'text-black' : 'text-gray-400'}
							>
								{form.jobType.length
									? form.jobType.join(', ')
									: 'Select Job Type'}
							</span>
							<svg
								className={`w-4 h-4 ml-2 transition-transform ${
									showTypeDropdown ? 'rotate-180' : ''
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
						</div>
						{showTypeDropdown && (
							<div className='absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto'>
								{JOB_TYPES.map((type) => (
									<div
										key={type}
										onClick={() => handleTypeChange(type)}
										className={`px-4 py-2 cursor-pointer hover:bg-primary-yellow/20 flex items-center ${
											form.jobType.includes(type)
												? 'font-semibold text-primary-yellow'
												: ''
										}`}
									>
										<input
											type='checkbox'
											checked={form.jobType.includes(type)}
											readOnly
											className='accent-primary-yellow w-4 h-4 rounded mr-2'
										/>
										{type}
									</div>
								))}
							</div>
						)}
					</div>
					<Button text='Add Job Post' type='submit' fullWidth />
				</form>
			</div>
		</div>
	);
};

export default JobPostModal;
