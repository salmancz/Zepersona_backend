import {
	Employee,
	RoleCode,
	useAddEmployeeMutation,
	useDeleteEmployeeMutation,
	useGetEmployeesQuery,
} from '@/api/employeeApiSlice';
import { uploadApiSlice } from '@/api/uploadApiSlice';
import React, { useMemo, useState, DragEvent } from 'react';
import { FaTrashAlt } from 'react-icons/fa';
import { FaXmark } from 'react-icons/fa6';
import moment from 'moment';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import PageHeader from '@/components/ui/PageHeader';

const EmployeePage: React.FC = () => {
	const [isFormVisible, setIsFormVisible] = useState(false);
	const [employeeData, setEmployeeData] = useState({
		firstName: '',
		lastName: '',
		email: '',
		roleCode: '' as RoleCode,
		password: '',
	});
	const [profilePicUrl, setProfilePicUrl] = useState<string>('');
	const [isUploading, setIsUploading] = useState(false);
	const [searchQuery, setSearchQuery] = useState('');
	const [submittedSearchQuery, setSubmittedSearchQuery] = useState('');
	const [addEmployee] = useAddEmployeeMutation();
	const [deleteEmployee] = useDeleteEmployeeMutation();
	const [page, setPage] = useState(1);
	const [limit] = useState(10);
	const [trigger] = uploadApiSlice.useLazyUploadQuery();

	const [isDialogOpen, setDialogOpen] = useState(false);
	const [toDeleteId, setToDeleteId] = useState<string | null>(null);
	const [isDragging, setIsDragging] = useState(false);

	const queryParams = useMemo(
		() => ({ page, limit, searchQuery: submittedSearchQuery }),
		[page, limit, submittedSearchQuery],
	);

	const { data, isLoading, error, refetch } = useGetEmployeesQuery(
		queryParams,
		{
			refetchOnMountOrArgChange: false,
		},
	);
	const employees = data?.employees || [];
	const totalCount = data?.totalCount || 0;

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
	) => {
		setEmployeeData({ ...employeeData, [e.target.name]: e.target.value });
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		setIsUploading(true);

		try {
			const extension = file.name.split('.').pop() || '';

			const result = await trigger({
				type: 'ASSET',
				extension,
				mimeType: file.type,
			});

			if (!result.data?.data?.presignedUrl) {
				throw new Error('Failed to get presigned URL');
			}

			const response = await fetch(result.data.data.presignedUrl, {
				method: 'PUT',
				body: file,
				headers: {
					'Content-Type': file.type,
				},
			});

			if (!response.ok) {
				throw new Error('Failed to upload file');
			}

			const uploadedUrl = result.data.data.presignedUrl.split('?')[0];

			setProfilePicUrl(uploadedUrl);
		} catch (error) {
			alert('Failed to upload profile picture');
		} finally {
			setIsUploading(false);
		}
	};

	const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(true);
	};

	const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);
	};

	const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
	};

	const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);

		const file = e.dataTransfer.files[0];
		if (!file || !file.type.startsWith('image/')) {
			alert('Please drop an image file');
			return;
		}

		setIsUploading(true);

		try {
			const extension = file.name.split('.').pop() || '';

			const result = await trigger({
				type: 'ASSET',
				extension,
				mimeType: file.type,
			});

			if (!result.data?.data?.presignedUrl) {
				throw new Error('Failed to get presigned URL');
			}

			const response = await fetch(result.data.data.presignedUrl, {
				method: 'PUT',
				body: file,
				headers: {
					'Content-Type': file.type,
				},
			});

			if (!response.ok) {
				throw new Error('Failed to upload file');
			}

			const uploadedUrl = result.data.data.presignedUrl.split('?')[0];
			setProfilePicUrl(uploadedUrl);
		} catch (error) {
			alert('Failed to upload profile picture');
		} finally {
			setIsUploading(false);
		}
	};

	const handleFormSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (
			!employeeData.firstName ||
			!employeeData.lastName ||
			!employeeData.roleCode
		) {
			alert('Please fill in all fields');
			return;
		}

		const addedEmp = await addEmployee({
			name: `${employeeData.firstName} ${employeeData.lastName}`,
			email: employeeData.email,
			password: employeeData.password,
			roleCode: employeeData.roleCode,
			profilePicUrl,
		} as Employee);

		if ('data' in addedEmp) {
			setEmployeeData({
				firstName: '',
				lastName: '',
				email: '',
				roleCode: '' as RoleCode,
				password: '',
			});
			setProfilePicUrl('');
			setIsFormVisible(false);
		}

		refetch();
	};

	// Delete Employee
	const openDeleteDialog = (id: string) => {
		setToDeleteId(id);
		setDialogOpen(true);
	};

	const confirmDelete = async () => {
		if (toDeleteId) {
			await deleteEmployee(toDeleteId);
			refetch();
		}
		setDialogOpen(false);
		setToDeleteId(null);
	};

	const cancelDelete = () => {
		setDialogOpen(false);
		setToDeleteId(null);
	};

	const handleNextPage = () => {
		setPage((prevPage) => prevPage + 1);
	};

	const handlePreviousPage = () => {
		if (page > 1) {
			setPage((prevPage) => prevPage - 1);
		}
	};

	if (isLoading) {
		return <div>Loading...</div>;
	}

	if (error) {
		const errorMessage =
			(error as { message: string }).message || 'Unknown error';
		return <div>Error fetching employees: {errorMessage}</div>;
	}

	return (
		<div className='min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8'>
			<PageHeader path='Dashboard / Employees' title='Employees' />

			<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8'>
				<div className='flex flex-col sm:flex-row gap-3 w-full sm:w-auto'>
					<input
						type='text'
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className='shadow p-3 pl-5 rounded-md w-full sm:w-auto'
						placeholder='Search'
					/>

					<button
						className='btn-primary rounded-md h-[47px] px-3 w-full sm:w-auto'
						onClick={() => {
							setSubmittedSearchQuery(searchQuery);
						}}
					>
						Search
					</button>
				</div>

				<button
					className={`btn-primary rounded-md h-[47px] px-3 w-full sm:w-auto ${
						isFormVisible ? 'w-10 text-center p-3' : ''
					}`}
					onClick={() => {
						setIsFormVisible(!isFormVisible);
						setEmployeeData({
							firstName: '',
							lastName: '',
							email: '',
							roleCode: '' as RoleCode,
							password: '',
						});
						setProfilePicUrl('');
					}}
				>
					{isFormVisible ? <FaXmark /> : 'Add Employee'}
				</button>
			</div>

			{isFormVisible && (
				<div className='mt-4'>
					<form
						onSubmit={handleFormSubmit}
						className='flex flex-col lg:flex-row gap-6 lg:gap-10 rounded-lg'
					>
						<div className='flex flex-col gap-7 w-full lg:w-1/2'>
							<input
								type='text'
								name='firstName'
								value={employeeData.firstName}
								onChange={handleInputChange}
								className='w-full p-3 pl-5 rounded-md'
								placeholder='first name'
								required
							/>
							<input
								type='text'
								name='lastName'
								value={employeeData.lastName}
								onChange={handleInputChange}
								className='w-full p-3 pl-5 rounded-md'
								placeholder='last name'
								required
							/>
							<input
								type='text'
								name='email'
								value={employeeData.email}
								onChange={handleInputChange}
								className='w-full p-3 pl-5 rounded-md'
								placeholder='email'
								required
							/>
							<input
								type='password'
								name='password'
								value={employeeData.password}
								onChange={handleInputChange}
								className='w-full p-3 pl-5 rounded-md'
								placeholder='password'
								required
							/>
							<select
								name='roleCode'
								value={employeeData.roleCode}
								onChange={handleInputChange}
								className='w-full p-3 pl-4 rounded-md'
								required
							>
								<option value=''>Select Role</option>
								<option value={RoleCode.ADMIN}>Admin</option>
								<option value={RoleCode.INTERNAL_HR}>Internal HR</option>
							</select>
						</div>

						<div className='w-full lg:w-1/2 flex flex-col justify-between gap-6'>
							<div
								className={`flex flex-col items-center justify-center border-[0.5px] border-gray-200 rounded-md bg-white px-4 sm:px-8 lg:px-28 py-8 ${
									isDragging ? 'border-primary-yellow' : ''
								}`}
								onDragEnter={handleDragEnter}
								onDragLeave={handleDragLeave}
								onDragOver={handleDragOver}
								onDrop={handleDrop}
							>
								<div className='w-full flex flex-col items-center justify-center'>
									{isUploading ? (
										<div className='text-center py-8'>
											<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary-yellow mx-auto mb-4'></div>
											<p className='text-gray-600'>Uploading image...</p>
										</div>
									) : profilePicUrl ? (
										<div className='text-center'>
											<img
												src={profilePicUrl}
												alt='Profile Preview'
												className='w-28 h-28 rounded-full object-cover mx-auto mb-4'
											/>
											<button
												type='button'
												onClick={() => setProfilePicUrl('')}
												className='text-red-500 hover:text-red-700 text-sm'
											>
												Remove Image
											</button>
										</div>
									) : (
										<>
											<div
												className={`border-dashed text-center px-4 sm:px-12 lg:px-20 py-6 border-2 ${
													isDragging
														? 'border-primary-yellow bg-primary-yellow/10'
														: 'border-gray-300'
												} rounded-md text-gray-500 flex flex-col items-center justify-center`}
												onDragEnter={handleDragEnter}
												onDragOver={handleDragOver}
												onDragLeave={handleDragLeave}
												onDrop={handleDrop}
											>
												<img
													src='/src/assets/icons/Upload-Streamline.svg'
													alt='Upload icon'
													className='w-8 h-8 mb-2'
												/>
												<span className='mt-2 text-sm sm:text-base'>
													Drag your image here
												</span>
											</div>
											<span className='my-2'>or</span>
											<input
												type='file'
												accept='image/*'
												onChange={handleFileChange}
												className='hidden'
												id='file-upload'
											/>
											<label
												htmlFor='file-upload'
												className='bg-primary-yellow hover:bg-primary-yellow/60 text-neutral-black text-center rounded-md cursor-pointer py-4 px-6 sm:px-9 text-sm sm:text-base'
											>
												Browse
											</label>
										</>
									)}
								</div>
							</div>

							<div className=''>
								<button
									className='btn-primary rounded-md h-[47px] w-full'
									onClick={() => {}}
								>
									Add Employee
								</button>
							</div>
						</div>
					</form>
				</div>
			)}

			<div className='mt-12'>
				<div className='font-medium text-lg sm:text-xl mb-6 sm:mb-10'>
					Total Employees: {totalCount}
				</div>

				{(employees.length ?? 0) === 0 ? (
					<div className='text-center text-gray-500'>No employees found.</div>
				) : (
					<div className='space-y-4 sm:space-y-6'>
						{employees.map((employee, index) => (
							<div
								key={index}
								className='bg-white rounded-lg shadow-md p-4 sm:p-6 flex flex-col sm:grid sm:grid-cols-[100px_1fr_1fr_1fr_1fr_auto] items-start sm:items-center gap-4 overflow-hidden'
							>
								<div className='flex items-center gap-3 sm:col-span-1'>
									<img
										src={employee.profilePicUrl || 'https://placehold.co/80'}
										alt='Employee Avatar'
										className='rounded-full w-16 h-16 sm:w-20 sm:h-20 object-cover'
									/>
									<div className='sm:hidden'>
										<h3 className='text-lg font-semibold text-brand-black'>
											{employee.name}
										</h3>
									</div>
								</div>

								<div className='hidden sm:block'>
									<h3 className='text-lg font-semibold text-brand-black truncate'>
										{employee.name}
									</h3>
								</div>

								<div className='text-gray-600 text-sm min-w-0 w-full sm:col-span-1'>
									<div className='grid grid-cols-[max-content_1fr] gap-x-1 gap-y-1 sm:gap-y-0'>
										<span className='font-bold'>Email</span>
										<span className='truncate'>: {employee.email}</span>

										<span className='font-bold'>Password</span>
										<span className='truncate'>: {employee.password}</span>
									</div>
								</div>

								<div className='text-gray-600 text-sm text-left sm:text-center truncate w-full sm:col-span-1'>
									<p className='font-bold'>Last Login</p>
									<p className='text-xs sm:text-sm'>
										{employee.loginAt
											? moment(employee.loginAt).format('DD/MM/YYYY - hh:mma')
											: ''}
									</p>
								</div>

								<div className='text-gray-600 text-sm text-left sm:text-center truncate w-full sm:col-span-1'>
									<p className='font-bold'>Last Logout</p>
									<p className='text-xs sm:text-sm'>
										{employee.logoutAt
											? moment(employee.logoutAt).format('DD/MM/YYYY - hh:mma')
											: ''}
									</p>
								</div>

								<button
									onClick={() => openDeleteDialog(employee._id)}
									className='justify-self-end self-end sm:self-center'
								>
									<FaTrashAlt className='text-red-500 text-xl hover:text-red-700' />
								</button>
							</div>
						))}
					</div>
				)}
			</div>

			<div className='flex justify-center items-center mt-8 gap-4'>
				<button
					className='btn-secondary rounded-md px-3 sm:px-4 py-2 text-sm sm:text-base'
					onClick={handlePreviousPage}
					disabled={page === 1}
				>
					Previous
				</button>
				<span className='text-gray-600 text-sm sm:text-base'>Page {page}</span>
				<button
					className='btn-secondary rounded-md px-3 sm:px-4 py-2 text-sm sm:text-base'
					onClick={handleNextPage}
					disabled={(employees.length ?? 0) < limit}
				>
					Next
				</button>
			</div>

			<ConfirmDialog
				isOpen={isDialogOpen}
				title='Delete Employee?'
				message='This action cannot be undone. Are you sure you want to delete this employee?'
				onConfirm={confirmDelete}
				onCancel={cancelDelete}
			/>
		</div>
	);
};

export default EmployeePage;
