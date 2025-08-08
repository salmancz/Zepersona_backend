import React, { useState, DragEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import PageHeader from '@/components/ui/PageHeader';
import {
	Employee,
	RoleCode,
	useAddEmployeeMutation,
	useGetEmployeesQuery,
	useGetCandidatesByDesignationQuery,
} from '@/api/employeeApiSlice';
import { uploadApiSlice } from '@/api/uploadApiSlice';
import moment from 'moment';
import { showSuccess } from '@/features/success/successSlice';
import uploadIcon from '@/assets/icons/Upload-Streamline.svg';

const AdminDashboard: React.FC = () => {
	const [page] = useState(1);
	const [limit] = useState(6);
	const [candidateSearchQuery, setCandidateSearchQuery] = useState('');

	const dispatch = useDispatch();
	const loggedInUser = useSelector((state: RootState) => state.auth.user);

	const [employeeData, setEmployeeData] = useState({
		firstName: '',
		lastName: '',
		email: '',
		roleCode: '' as RoleCode,
		password: '',
	});
	const [addEmployee] = useAddEmployeeMutation();

	const [profilePicUrl, setProfilePicUrl] = useState<string>('');
	const [isUploading, setIsUploading] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [trigger] = uploadApiSlice.useLazyUploadQuery();

	const queryParams = {
		page,
		limit,
		searchQuery: '',
		sortField: 'createdAt',
		sortOrder: 'desc' as 'asc' | 'desc',
	};

	const { data, isLoading, error, refetch } = useGetEmployeesQuery(queryParams);
	const { data: candidatesData, isLoading: candidatesLoading } =
		useGetCandidatesByDesignationQuery();

	const employees = data?.employees || [];
	const candidatesByDesignation = candidatesData?.data || [];

	// Filter candidates based on search query
	const filteredCandidates = candidatesByDesignation.filter((candidate) =>
		candidate.designation
			?.toLowerCase()
			.includes(candidateSearchQuery.toLowerCase()),
	);

	// Calculate total candidates count
	const totalCandidatesCount = candidatesByDesignation.reduce(
		(sum, candidate) => sum + candidate.count,
		0,
	);

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
	) => {
		setEmployeeData({ ...employeeData, [e.target.name]: e.target.value });
	};

	const handleFormSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const addedEmp = await addEmployee({
			name: `${employeeData.firstName} ${employeeData.lastName}`,
			email: employeeData.email,
			password: employeeData.password,
			roleCode: employeeData.roleCode as RoleCode,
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
			dispatch(showSuccess('Admin added successfully'));
			refetch();
		}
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

	return (
		<div className='min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8'>
			<PageHeader
				title='Dashboard'
				path='Pages / Dashboard'
				user={loggedInUser}
			/>

			<div className='bg-gray-100 min-h-screen flex flex-col gap-6 font-sans'>
				<div className='w-full flex flex-col lg:flex-row gap-6'>
					<div className='w-full lg:w-2/5 flex flex-col gap-6'>
						<div className='bg-white rounded-lg p-3'>
							<div className='bg-primary-yellow h-24 sm:h-36 rounded-lg flex justify-center items-center'>
								<img
									src={loggedInUser?.profilePicUrl || 'https://placehold.co/80'}
									alt='Admin'
									className='rounded-full h-24 w-24 sm:h-36 sm:w-36 border-4 sm:border-8 border-white -mb-12 sm:-mb-32'
								/>
							</div>
							<div className='text-center mt-12 sm:mt-16 mb-6 sm:mb-10'>
								<h2 className='text-lg sm:text-xl font-semibold'>
									{loggedInUser?.name}
								</h2>
								<div className='flex mt-2 sm:mt-4 text-sm sm:text-base justify-around flex-wrap gap-2'>
									<p className='text-neutral-400'>
										Last Login <br />
										<span className='text-black font-bold'>
											{loggedInUser?.loginAt
												? moment(loggedInUser?.loginAt).format('DD/MM/YYYY')
												: '-'}
										</span>
									</p>
									<p className='text-neutral-400'>
										Login Time <br />
										<span className='text-black font-bold'>
											{loggedInUser?.loginAt
												? moment(loggedInUser?.loginAt).format('hh:mma')
												: '-'}
										</span>
									</p>
									<p className='text-neutral-400'>
										Logout Time <br />
										<span className='text-black font-bold'>
											{loggedInUser?.loginAt
												? moment(loggedInUser?.logoutAt).format('hh:mma')
												: '-'}
										</span>
									</p>
								</div>
							</div>
						</div>

						<div className='bg-white rounded-xl py-4 px-4 sm:px-6'>
							<h3 className='text-2xl sm:text-3xl font-bold mb-5'>
								List of Admins
							</h3>
							{isLoading ? (
								<div className='flex justify-center items-center h-32'>
									<p className='text-gray-500'>Loading...</p>
								</div>
							) : error ? (
								<div className='flex justify-center items-center h-32'>
									<p className='text-red-500'>
										An error occurred while fetching data
									</p>
								</div>
							) : (
								<></>
							)}
							{employees.map((emp, index) => (
								<div
									key={index}
									style={{ boxShadow: '0px 18px 40px 0px #7090B01F' }}
									className='flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-2xl mb-4 sm:mb-6 p-4 sm:p-6 gap-3'
								>
									<div className='flex items-center gap-4'>
										<img
											src='https://placehold.co/40'
											className='rounded-full h-12 w-12 sm:h-14 sm:w-14 object-cover'
											alt={emp.name}
										/>
										<div className='flex flex-col gap-1'>
											<p className='font-bold text-base sm:text-lg'>
												{emp.name}
											</p>
											<p className='text-xs sm:text-sm text-neutral-400 capitalize'>
												{emp.role?.code
													? emp.role.code.replace('_', ' ')
													: 'Unknown Role'}
											</p>
										</div>
									</div>

									{emp.loginAt && (
										<div className='flex flex-row sm:flex-col items-end gap-1'>
											<p className='text-xs text-neutral-400'>Last Login</p>
											<p className='font-medium text-xs sm:text-sm text-neutral-600'>
												{moment(emp.loginAt).format('DD/MM/YYYY')}
											</p>
											<p className='font-medium text-xs sm:text-sm text-neutral-600'>
												{moment(emp.loginAt).format('hh:mma')}
											</p>
										</div>
									)}
								</div>
							))}
						</div>
					</div>

					<div className='w-full lg:flex-1 flex flex-col gap-6'>
						<div className='bg-white rounded-xl py-4 px-4 sm:px-6'>
							<div className='flex items-baseline mb-6'>
								<h3 className='text-2xl sm:text-3xl font-bold'>
									List of Candidates
								</h3>
								<span className='text-xs sm:text-sm ml-2 text-neutral-400'>
									Total users:{' '}
									<span className=''>
										{candidatesLoading ? '...' : totalCandidatesCount}
									</span>
								</span>
							</div>
							<div className='w-full sm:w-1/2 flex flex-col sm:flex-row gap-3 mb-6'>
								<input
									type='text'
									placeholder='Search by designation'
									className='flex-1 px-4 py-2 border rounded-lg bg-[#F2F2F2] font-normal text-base'
									value={candidateSearchQuery}
									onChange={(e) => setCandidateSearchQuery(e.target.value)}
								/>
								<button
									className='bg-primary-yellow hover:bg-primary-yellow/60 px-4 py-2 rounded-lg text-black font-bold text-base mt-2 sm:mt-0'
									onClick={() => setCandidateSearchQuery('')}
								>
									Clear
								</button>
							</div>
							<div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
								{candidatesLoading ? (
									// Loading skeleton
									Array.from({ length: 6 }, (_, index) => (
										<div
											key={index}
											className='bg-gray-100 px-4 py-2 rounded flex justify-between animate-pulse'
										>
											<div className='h-4 bg-gray-200 rounded w-3/4'></div>
											<div className='h-4 bg-gray-200 rounded w-8'></div>
										</div>
									))
								) : candidatesByDesignation.length > 0 ? (
									filteredCandidates.length > 0 ? (
										filteredCandidates.slice(0, 10).map((item, index) => (
											<div
												key={index}
												className='bg-gray-100 px-5 py-3 rounded-lg flex justify-between'
											>
												<span>{item.designation}</span>
												<span>{item.count}</span>
											</div>
										))
									) : (
										<div className='col-span-2 text-center text-gray-500 py-4'>
											No candidates found for "{candidateSearchQuery}"
										</div>
									)
								) : (
									<div className='text-center text-neutral-400 py-8'>
										<p>No candidate data available</p>
									</div>
								)}
							</div>
						</div>

						<div className='bg-white rounded-xl py-4 px-4 sm:px-6'>
							<h3 className='text-2xl sm:text-3xl font-bold mb-5'>
								Add Admins
							</h3>

							<form
								onSubmit={handleFormSubmit}
								className='flex flex-col lg:flex-row gap-6 lg:gap-10 rounded-lg'
							>
								<div className='flex flex-col gap-4 sm:gap-7 lg:w-1/2'>
									<input
										type='text'
										name='firstName'
										value={employeeData.firstName}
										onChange={handleInputChange}
										required
										placeholder='First Name'
										className='border px-4 py-2 rounded-lg bg-[#F2F2F2] font-normal text-base'
									/>
									<input
										type='text'
										name='lastName'
										value={employeeData.lastName}
										onChange={handleInputChange}
										required
										placeholder='Last Name'
										className='border px-4 py-2 rounded-lg bg-[#F2F2F2] font-normal text-base'
									/>
									<input
										type='email'
										name='email'
										value={employeeData.email}
										onChange={handleInputChange}
										required
										placeholder='Email'
										className='border px-4 py-2 rounded-lg bg-[#F2F2F2] font-normal text-base'
									/>
									<input
										type='password'
										name='password'
										value={employeeData.password}
										onChange={handleInputChange}
										required
										placeholder='Password'
										className='border px-4 py-2 rounded-lg bg-[#F2F2F2] font-normal text-base'
									/>
									<select
										name='roleCode'
										value={employeeData.roleCode}
										onChange={handleInputChange}
										required
										className='border px-3 py-2 rounded-lg bg-[#F2F2F2] font-normal text-base'
									>
										<option value=''>Select Role</option>
										<option value={RoleCode.ADMIN}>Admin</option>
										<option value={RoleCode.INTERNAL_HR}>Internal HR</option>
									</select>
								</div>

								<div className='lg:w-1/2 flex flex-col justify-between'>
									<div
										className={`flex flex-col items-center justify-center border-[0.5px] border-gray-200 rounded-md bg-white p-4 sm:p-8 w-full ${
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
														className={`border-dashed text-center border-2 ${
															isDragging
																? 'border-primary-yellow bg-primary-yellow/10'
																: 'border-gray-300'
														} rounded-md text-gray-500 flex flex-col items-center justify-center px-6 py-4`}
													>
														<img
															src={uploadIcon}
															alt='Upload icon'
															className='w-8 h-8 mb-2'
														/>
														<span className='mt-2'>Drag your image here</span>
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
														className='bg-primary-yellow hover:bg-primary-yellow/60 text-neutral-black text-center rounded-md cursor-pointer py-2 px-9 text-base'
													>
														Browse
													</label>
												</>
											)}
										</div>
									</div>
									<button className='bg-primary-yellow rounded-lg py-2 text-black font-bold text-base w-full lg:w-1/2 mt-4 lg:mt-0 self-center lg:self-auto'>
										Add Admin
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default AdminDashboard;
