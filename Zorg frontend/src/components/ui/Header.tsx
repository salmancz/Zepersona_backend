import { useLogoutMutation } from '@/api/authApiSlice';
import { RootState } from '@/store/store';
import { useSelector } from 'react-redux';
import { NavLink, Link } from 'react-router-dom';
import { useState } from 'react';
import { FaHome } from 'react-icons/fa';
import {
	MdOutlineArticle,
	MdOutlineLogout,
	MdMenu,
	MdClose,
} from 'react-icons/md';
import { RiUserSettingsLine } from 'react-icons/ri';
import ConfirmDialog from './ConfirmDialog';
import { Role } from '@/Routes';

const navItems = [
	{
		name: 'Home',
		to: '/dashboard',
		icon: FaHome,
		roles: ['ADMIN', 'INTERNAL_HR', 'EXTERNAL_HR', 'CANDIDATE'],
	},
	{
		name: 'Test Page',
		to: '/tests',
		icon: MdOutlineArticle,
		roles: ['CANDIDATE'],
	},
	{
		name: 'Persona',
		to: '/persona',
		icon: RiUserSettingsLine,
		roles: ['CANDIDATE'],
	},
];

const Header: React.FC = () => {
	const user = useSelector((state: RootState) => state.auth.user);
	const role: Role = useSelector(
		(state: RootState) => state.auth.role.name as Role,
	);
	const [logout] = useLogoutMutation();
	const [showConfirmDialog, setShowConfirmDialog] = useState(false);
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	const handleLogout = async () => {
		await logout({});
		localStorage.clear();
		window.location.href = '/login';
	};

	const closeMobileMenu = () => {
		setIsMobileMenuOpen(false);
	};

	return (
		<header className='bg-white shadow-sm relative'>
			<div className='flex items-center justify-between px-4 md:px-8 py-4 md:py-6'>
				{/* Logo */}
				<div>
					<Link
						to={user ? '/dashboard' : '/'}
						className='text-xl md:text-2xl font-bold text-gray-900'
					>
						Zorg Corp
					</Link>
				</div>

				{/* Desktop Navigation */}
				<nav className='hidden md:block'>
					<ul className='flex items-center space-x-8'>
						{navItems.map(
							({ name, to, icon: Icon, roles }) =>
								roles.includes(role) && (
									<li key={name}>
										<NavLink
											to={to}
											end={to === '/'}
											className={({ isActive }) =>
												[
													'text-base font-bold flex items-center gap-2 border-b-2 pb-1',
													isActive
														? 'border-yellow-500'
														: ' border-transparent',
												].join(' ')
											}
										>
											<Icon className='text-xl' />
											{name}
										</NavLink>
									</li>
								),
						)}
						{/* Desktop Profile Dropdown */}
						{user && (
							<div className='relative group'>
								<button className='focus:outline-none'>
									<img
										src={user.profilePicUrl || 'https://placehold.co/80'}
										alt='User avatar'
										className='w-10 h-10 rounded-full object-cover'
									/>
								</button>
								<div className='absolute opacity-0 invisible right-0 mt-2 w-64 bg-white rounded-lg shadow-lg py-7 z-10 group-hover:opacity-100 group-hover:visible transition-all duration-200 font-bold'>
									<div className='px-4 py-3 text-center'>
										<img
											src={user.profilePicUrl || 'https://placehold.co/80'}
											alt='Profile'
											className='w-24 h-24 rounded-full mx-auto mb-5 object-cover'
										/>
										<div>{user.name}</div>
									</div>
									<button
										onClick={() => setShowConfirmDialog(true)}
										className='w-full px-4 py-2 flex items-center justify-center'
									>
										<MdOutlineLogout className='h-5 w-5 mr-2' />
										Logout
									</button>
								</div>
							</div>
						)}
					</ul>
				</nav>

				{/* Mobile Menu Button */}
				<div className='md:hidden'>
					<button
						onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
						className='text-gray-700 hover:text-gray-900 focus:outline-none'
					>
						{isMobileMenuOpen ? (
							<MdClose className='h-6 w-6' />
						) : (
							<MdMenu className='h-6 w-6' />
						)}
					</button>
				</div>
			</div>

			{/* Mobile Navigation Menu */}
			{isMobileMenuOpen && (
				<div className='md:hidden bg-white border-t border-gray-200'>
					<div className='px-4 py-2 space-y-1'>
						{navItems.map(({ name, to, icon: Icon }) => (
							<NavLink
								key={name}
								to={to}
								end={to === '/'}
								onClick={closeMobileMenu}
								className={({ isActive }) =>
									[
										'flex items-center gap-3 px-3 py-3 rounded-md text-base font-medium',
										isActive
											? 'bg-yellow-50 text-yellow-600 border-l-4 border-yellow-500'
											: 'text-gray-700 hover:bg-gray-50',
									].join(' ')
								}
							>
								<Icon className='text-xl' />
								{name}
							</NavLink>
						))}

						{/* Mobile Logout Button */}
						{user && (
							<>
								<div className='border-t border-gray-200 my-2'></div>
								<div className='px-3 py-2'>
									<div className='flex items-center gap-3 mb-3'>
										<img
											src={user.profilePicUrl || 'https://placehold.co/80'}
											alt='Profile'
											className='w-12 h-12 rounded-full object-cover'
										/>
										<div className='font-medium text-gray-900'>{user.name}</div>
									</div>
									<button
										onClick={() => {
											setShowConfirmDialog(true);
											closeMobileMenu();
										}}
										className='w-full flex items-center justify-center gap-2 px-3 py-3 text-red-600 hover:bg-red-50 rounded-md font-medium'
									>
										<MdOutlineLogout className='h-5 w-5' />
										Logout
									</button>
								</div>
							</>
						)}
					</div>
				</div>
			)}

			{/* Confirm Logout Dialog */}
			<ConfirmDialog
				isOpen={showConfirmDialog}
				onConfirm={handleLogout}
				onCancel={() => setShowConfirmDialog(false)}
				title='Confirm Logout'
				message='Are you sure you want to logout?'
				confirmText='Logout'
				cancelText='Cancel'
			/>
		</header>
	);
};

export default Header;
