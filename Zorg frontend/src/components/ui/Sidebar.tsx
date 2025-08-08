import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Logo from '@/assets/Images/Logo.svg';
import LogoFull from '@/assets/Images/Logo-full.svg';
import {
	MdHome,
	MdPerson,
	MdPeople,
	MdExitToApp,
	MdOutlineChat,
} from 'react-icons/md';
import { TbIcons } from 'react-icons/tb';
import { useSelector } from 'react-redux';
import { Role } from '@/Routes';
import { RootState } from '@/store/store';
import { useLogoutMutation } from '@/api/authApiSlice';

const sidebarMenuConfig = [
	{
		name: 'Dashboard',
		path: '/dashboard',
		roles: ['ADMIN', 'CANDIDATE', 'EXTERNAL_HR', 'INTERNAL_HR'],
		icon: <MdHome className='w-6 h-6' />,
	},
	{
		name: 'Questions',
		path: '/questionCategories',
		roles: ['INTERNAL_HR'],
		icon: <TbIcons className='w-6 h-6' />,
	},
	{
		name: 'Chat',
		path: '/chats',
		roles: ['EXTERNAL_HR', 'INTERNAL_HR'],
		icon: <MdOutlineChat className='w-6 h-6' />,
	},
	{
		name: 'Candidate Details',
		path: '/candidate-details',
		roles: ['ADMIN'],
		icon: <MdPerson className='w-6 h-6' />,
	},
	{
		name: 'Employee Details',
		path: '/employees',
		roles: ['ADMIN'],
		icon: <MdPeople className='w-6 h-6' />,
	},
];

const Sidebar: React.FC = () => {
	const [isHovered, setIsHovered] = useState(false);
	const navigate = useNavigate();
	const role: Role = useSelector(
		(state: RootState) => state.auth.role.name as Role,
	);
	const [logout] = useLogoutMutation();

	const handleLogout = async () => {
		logout({});
		localStorage.clear();
		window.location.href = '/login';
	};

	return (
		<motion.div
			className={`fixed left-0 top-0 h-full bg-white transition-all duration-300 z-50 ${
				isHovered ? 'w-[286px]' : 'w-[83px]'
			} flex flex-col justify-between`}
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}
		>
			<div>
				<div className='p-4 flex justify-center'>
					<img
						src={isHovered ? LogoFull : Logo}
						alt='Zorg'
						className={`transition-all duration-300`}
						onClick={() => {
							navigate('/dashboard');
						}}
					/>
				</div>

				<div className='flex flex-col space-y-4 mt-8'>
					{sidebarMenuConfig.map(
						(item) =>
							item.roles.includes(role) && (
								<NavLink
									key={item.name}
									to={item.path}
									className={({ isActive }) =>
										`flex items-center space-x-2 p-2 transition-colors duration-200 ${
											isActive
												? 'text-primary-yellow bg-white pr-2 border-r-4 border-primary-yellow'
												: 'hover:text-primary-yellow hover:bg-white'
										} ${isHovered ? 'ml-2' : 'justify-center'}`
									}
								>
									{item.icon}
									{isHovered && <span className='text-sm'>{item.name}</span>}
								</NavLink>
							),
					)}
				</div>
			</div>

			<div className='p-4 flex justify-center'>
				<button
					onClick={handleLogout}
					className='flex items-center justify-center space-x-2 w-full p-2 hover:text-primary-yellow'
				>
					<MdExitToApp className='w-6 h-6' />
					{isHovered && <span className='text-sm'>Logout</span>}
				</button>
			</div>
		</motion.div>
	);
};

export default Sidebar;
