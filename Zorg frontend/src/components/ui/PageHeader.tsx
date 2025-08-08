import { User } from '@/features/authentication/userModel';
import React from 'react';

interface PageHeaderProps {
	path: string;
	title: string;
	user?: User | null;
}

const PageHeader: React.FC<PageHeaderProps> = ({ path, title, user }) => {
	return (
		<header className='mb-6 sm:mb-8 lg:mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 sm:gap-6'>
			<div className='flex-1'>
				<p className='text-sm sm:text-base font-medium text-gray-600'>{path}</p>
				<h1 className='text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mt-1'>
					{title}
				</h1>
			</div>
			{user && (
				<div className='flex items-center gap-3 sm:gap-6 lg:gap-8 w-full sm:w-auto'>
					<h1 className='text-lg sm:text-xl lg:text-3xl font-bold flex-1 sm:flex-none'>
						Welcome!, {user.name}
					</h1>
					<img
						src={user.profilePicUrl || 'https://placehold.co/80'}
						alt='Employee Avatar'
						className='rounded-full w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 object-cover flex-shrink-0'
					/>
				</div>
			)}
		</header>
	);
};

export default PageHeader;
