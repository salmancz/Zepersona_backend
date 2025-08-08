import React from 'react';
import moment from 'moment';

interface JobPostCardProps {
	createdAt?: Date;
	company: string;
	designation: string;
	jobType: string[];
	salary: number;
	location: string;
}

const JOB_TYPE_MAP: Record<string, string> = {
	FULL_TIME: 'Full-time',
	PART_TIME: 'Part-time',
	REMOTE: 'Remote',
	HYBRID: 'Hybrid',
	ONSITE: 'Onsite',
};

const JobPostCard: React.FC<JobPostCardProps> = ({
	createdAt,
	company,
	designation,
	jobType,
	salary,
	location,
}) => {
	return (
		<div className='rounded-xl p-3 sm:p-4 flex flex-col justify-between w-full border border-[#0000001A]'>
			<div className='bg-white p-3 sm:p-4 lg:p-5 rounded-lg h-full'>
				<span className='border p-1 sm:p-2 rounded-lg font-medium text-sm sm:text-base lg:text-lg text-neutral-800'>
					{moment(createdAt).format('DD MMM YYYY')}
				</span>
				<div className='mb-1 mt-3 sm:mt-4 lg:mt-5 text-gray-800 text-base sm:text-lg font-medium'>
					{company}
				</div>
				<div className='mb-4 sm:mb-5 lg:mb-6 text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 leading-tight'>
					{designation}
				</div>
				<div className='flex gap-2 sm:gap-3 flex-wrap'>
					{jobType.map((type) => (
						<span
							key={type}
							className='py-1 px-2 border border-gray-300 rounded-lg text-gray-700 text-sm sm:text-base lg:text-lg font-medium'
						>
							{/* make it lowercase with 1st work upper */}
							{JOB_TYPE_MAP[type]}
						</span>
					))}
				</div>
			</div>
			<div className='mt-4 sm:mt-5 lg:mt-6'>
				<div className='text-black text-lg sm:text-xl font-bold leading-none'>
					${salary}
					<span className='text-sm sm:text-base font-normal'>/year</span>
				</div>
				<div className='text-gray-500 text-base sm:text-lg mt-1'>
					{location}
				</div>
			</div>
		</div>
	);
};

export default JobPostCard;
