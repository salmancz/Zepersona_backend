import React, { useState, useEffect, DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAddCircleOutline, MdRemoveCircleOutline } from 'react-icons/md';
import {
	FaUser,
	FaGraduationCap,
	FaUsers,
	FaLanguage,
	FaBriefcase,
} from 'react-icons/fa';
import Button from '../components/elements/Button';
import { useCompleteProfileMutation } from '../api/authApiSlice';
import { uploadApiSlice } from '@/api/uploadApiSlice';

const PersonalDetailsPage: React.FC = () => {
	const navigate = useNavigate();
	const [completeProfile] = useCompleteProfileMutation();
	const [trigger] = uploadApiSlice.useLazyUploadQuery();

	const [name, setName] = useState('');
	const [dob, setDob] = useState('');
	const [gender, setGender] = useState('');
	const [aadhar, setAadhar] = useState('');
	const [maritalStatus, setMaritalStatus] = useState('');
	const [address, setAddress] = useState('');
	const [designation, setDesignation] = useState('');
	// const [addressConfirmed, setAddressConfirmed] = useState(false);
	const [phoneNumber, setPhoneNumber] = useState('');
	const [profilePicUrl, setProfilePicUrl] = useState<string>('');
	const [isUploading, setIsUploading] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [educationHistory, setEducationHistory] = useState({
		SSLC: [{ institutionName: '', year: '', percentage: '', level: 'SSLC' }],
		HSC: [{ institutionName: '', year: '', percentage: '', level: 'HSC' }],
		UG: [{ institutionName: '', year: '', percentage: '', level: 'UG' }],
		PG: [] as {
			institutionName: string;
			year: string;
			percentage: string;
			level: string;
		}[],
	});
	const [familyDetails, setFamilyDetails] = useState({
		fatherDetails: { occupation: '', age: '', location: '' },
		motherDetails: { occupation: '', age: '', location: '' },
		siblings: [{ occupation: '', age: '', location: '' }],
	});
	const [languagesKnown, setLanguagesKnown] = useState([
		{ language: '', read: false, write: false, speak: false },
	]);
	const [workExperience, setWorkExperience] = useState<
		'FRESHER' | 'EXPERIENCED'
	>('FRESHER');
	const [workExperiences, setWorkExperiences] = useState([
		{ companyName: '', jobRole: '', yearsOfExperience: '', skills: '' },
	]);
	const [activeSection, setActiveSection] = useState('personal-details');

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const flattenedEducationHistory = [
			...educationHistory.SSLC,
			...educationHistory.HSC,
			...educationHistory.UG,
			...educationHistory.PG.filter(
				(pg) => pg.institutionName || pg.year || pg.percentage,
			),
		];

		const payload = {
			name,
			dateOfBirth: dob,
			gender,
			aadharNumber: aadhar,
			maritalStatus,
			address,
			designation,
			phoneNumber,
			profilePicUrl,
			educationHistory: flattenedEducationHistory,
			familyDetails,
			languages: languagesKnown,
			experienceLevel: workExperience,
			employmentHistory:
				workExperience === 'EXPERIENCED' ? workExperiences : [],
		};

		try {
			await completeProfile(payload).unwrap();

			navigate('/phasedtests');
		} catch (error) {
			console.error('Error updating profile:', error);
		}
	};

	const addEducationRow = (level: keyof typeof educationHistory) => {
		setEducationHistory((prev) => ({
			...prev,
			[level]: [
				...prev[level],
				{ institutionName: '', year: '', percentage: '', level },
			],
		}));
	};

	const removeEducationRow = (
		level: keyof typeof educationHistory,
		index: number,
	) => {
		setEducationHistory((prev) => ({
			...prev,
			[level]: prev[level].filter((_, i) => i !== index),
		}));
	};

	const handleEducationChange = (
		level: keyof typeof educationHistory,
		index: number,
		field: string,
		value: string,
	) => {
		const updatedHistory = { ...educationHistory };
		(
			updatedHistory[level] as {
				institutionName: string;
				year: string;
				percentage: string;
			}[]
		)[index][field as 'institutionName' | 'year' | 'percentage'] = value;
		setEducationHistory(updatedHistory);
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

	const scrollToSection = (sectionId: string) => {
		const element = document.getElementById(sectionId);
		if (element) {
			element.scrollIntoView({ behavior: 'smooth', block: 'start' });
			setActiveSection(sectionId);
		}
	};

	useEffect(() => {
		const handleScroll = () => {
			const sections = [
				'personal-details',
				'education-details',
				'family-details',
				'language-details',
				'work-experience',
			];

			for (const sectionId of sections) {
				const element = document.getElementById(sectionId);
				if (element) {
					const rect = element.getBoundingClientRect();
					// Check if section is in the upper half of the viewport
					if (rect.top <= window.innerHeight / 2 && rect.bottom >= 0) {
						setActiveSection(sectionId);
						break;
					}
				}
			}
		};

		window.addEventListener('scroll', handleScroll);
		// Check initial position
		handleScroll();

		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const navigationItems = [
		{ id: 'personal-details', label: 'Personal Details', icon: FaUser },
		{
			id: 'education-details',
			label: 'Education Details',
			icon: FaGraduationCap,
		},
		{ id: 'family-details', label: 'Family Details', icon: FaUsers },
		{ id: 'language-details', label: 'Language Details', icon: FaLanguage },
		{ id: 'work-experience', label: 'Work Experience', icon: FaBriefcase },
	];

	return (
		<div className='flex min-h-screen bg-[#F7F7F7] p-2 sm:p-4 lg:p-10 xl:p-16'>
			{/* Navigation Sidebar */}
			<div className='hidden sm:block w-1/4 bg-white sticky top-0 h-full overflow-y-auto'>
				<h2 className='text-lg font-medium text-brand-black p-4 sm:p-5'>
					Account
				</h2>
				<nav>
					{navigationItems.map((item) => {
						const IconComponent = item.icon;
						return (
							<button
								key={item.id}
								onClick={() => scrollToSection(item.id)}
								className={`w-full text-left pl-4 sm:pl-8 px-2 sm:px-4 py-2 sm:py-3 text-base sm:text-lg font-medium text-brand-black transition-colors duration-200 flex border-l-4 items-center gap-2 sm:gap-3 ${
									activeSection === item.id
										? 'bg-[#F4CC661A] border-primary-yellow'
										: 'border-white'
								}`}
							>
								<IconComponent className='text-sm sm:text-base' />
								{item.label}
							</button>
						);
					})}
				</nav>
			</div>

			{/* Main Content */}
			<div className='flex-1 overflow-y-auto w-full sm:w-3/4'>
				<div className='max-w-4xl mx-auto'>
					<div className='bg-white'>
						<form onSubmit={handleSubmit} className='space-y-8 sm:space-y-12'>
							{/* Personal Details Section */}
							<section id='personal-details' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Personal Details
								</h2>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>Name</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={name}
											placeholder='Enter your full name'
											onChange={(e) => setName(e.target.value)}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Date of Birth</label>
										<input
											type='date'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={dob}
											placeholder='Enter your date of birth'
											onChange={(e) => setDob(e.target.value)}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Gender</label>
										<select
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={gender}
											onChange={(e) => setGender(e.target.value)}
										>
											<option value=''>Select Gender</option>
											<option value='MALE'>Male</option>
											<option value='FEMALE'>Female</option>
											<option value='OTHER'>Other</option>
											<option value='PREFER_NOT_TO_SAY'>
												Prefer not to say
											</option>
										</select>
									</div>
									<div>
										<label className='mb-2 block'>Aadhar ID</label>
										<input
											type='number'
											pattern='\d{12}'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={aadhar}
											placeholder='Enter your Aadhar ID'
											onChange={(e) => setAadhar(e.target.value)}
											maxLength={12}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Marital Status</label>
										<select
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={maritalStatus}
											onChange={(e) => setMaritalStatus(e.target.value)}
										>
											<option value=''>Select Marital Status</option>
											<option value='SINGLE'>Single</option>
											<option value='MARRIED'>Married</option>
											<option value='DIVORCED'>Divorced</option>
											<option value='WIDOWED'>Widowed</option>
										</select>
									</div>
									<div>
										<label className='mb-2 block'>Phone Number</label>
										<input
											type='text'
											pattern='\d{10}'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={phoneNumber}
											placeholder='Enter your phone number'
											onChange={(e) => setPhoneNumber(e.target.value)}
											maxLength={10}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Designation</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={designation}
											placeholder='e.g., Software Engineer, Project Manager'
											onChange={(e) => setDesignation(e.target.value)}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Address</label>
										<textarea
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={address}
											placeholder='Enter your address'
											onChange={(e) => setAddress(e.target.value)}
											rows={4}
										/>
									</div>
									<div className='md:col-span-1'>
										<label className='mb-2 block'>Profile Picture</label>
										<div
											className={`flex flex-col items-center justify-center border-[0.5px] border-gray-200 rounded-md bg-white p-6 ${
												isDragging ? 'border-primary-yellow' : ''
											}`}
											onDragEnter={handleDragEnter}
											onDragLeave={handleDragLeave}
											onDragOver={handleDragOver}
											onDrop={handleDrop}
										>
											<div className='w-full flex flex-col items-center justify-center'>
												{isUploading ? (
													<div className='text-center py-4'>
														<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary-yellow mx-auto mb-2'></div>
														<p className='text-gray-600 text-sm'>
															Uploading image...
														</p>
													</div>
												) : profilePicUrl ? (
													<div className='text-center'>
														<img
															src={profilePicUrl}
															alt='Profile Preview'
															className='w-20 h-20 rounded-full object-cover mx-auto mb-2'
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
															className={`border-dashed text-center px-8 py-4 border-2 ${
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
																className='w-6 h-6 mb-1'
															/>
															<span className='text-sm'>
																Drag your image here
															</span>
														</div>
														<span className='my-2 text-sm'>or</span>
														<input
															type='file'
															accept='image/*'
															onChange={handleFileChange}
															className='hidden'
															id='profile-file-upload'
														/>
														<label
															htmlFor='profile-file-upload'
															className='bg-primary-yellow hover:bg-primary-yellow/60 text-neutral-black text-center rounded-md cursor-pointer py-2 px-4 text-sm'
														>
															Browse
														</label>
													</>
												)}
											</div>
										</div>
									</div>
								</div>
							</section>

							{/* Education Details Section */}
							<section id='education-details' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Education Details
								</h2>
								<div className='space-y-4 sm:space-y-6 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<h3 className='text-base sm:text-lg font-medium text-[#000000CC] mb-3 sm:mb-4'>
											SSLC
										</h3>
										{educationHistory.SSLC.map((education, index) => (
											<div
												key={index}
												className='flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4'
											>
												<div className='flex flex-col sm:flex-row gap-4 w-full'>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															School Name
														</label>
														<input
															type='text'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.institutionName}
															onChange={(e) =>
																handleEducationChange(
																	'SSLC',
																	index,
																	'institutionName',
																	e.target.value,
																)
															}
														/>
													</div>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															Year of Completion
														</label>
														<input
															type='number'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.year}
															onChange={(e) =>
																handleEducationChange(
																	'SSLC',
																	index,
																	'year',
																	e.target.value,
																)
															}
															min={1900}
															max={new Date().getFullYear()}
														/>
													</div>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															Percentage
														</label>
														<input
															type='number'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.percentage}
															onChange={(e) =>
																handleEducationChange(
																	'SSLC',
																	index,
																	'percentage',
																	e.target.value,
																)
															}
														/>
													</div>
												</div>
												{educationHistory.SSLC.length > 1 && (
													<button
														type='button'
														onClick={() => removeEducationRow('SSLC', index)}
														className='text-red-500 hover:underline mt-2 sm:mt-0 sm:ml-3'
														aria-label='Remove education detail'
													>
														<MdRemoveCircleOutline size={20} />
													</button>
												)}
											</div>
										))}
										<button
											type='button'
											onClick={() => addEducationRow('SSLC')}
											className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
											aria-label='Add education detail'
										>
											<MdAddCircleOutline size={20} />
											<span className='text-sm'>
												Add another education detail
											</span>
										</button>
									</div>

									<div>
										<h3 className='text-base sm:text-lg font-medium text-[#000000CC] mb-3 sm:mb-4'>
											HSC
										</h3>
										{educationHistory.HSC.map((education, index) => (
											<div
												key={index}
												className='flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4'
											>
												<div className='flex flex-col sm:flex-row gap-4 w-full'>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															School Name
														</label>
														<input
															type='text'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.institutionName}
															onChange={(e) =>
																handleEducationChange(
																	'HSC',
																	index,
																	'institutionName',
																	e.target.value,
																)
															}
														/>
													</div>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															Year of Completion
														</label>
														<input
															type='number'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.year}
															onChange={(e) =>
																handleEducationChange(
																	'HSC',
																	index,
																	'year',
																	e.target.value,
																)
															}
															min={1900}
															max={new Date().getFullYear()}
														/>
													</div>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															Percentage
														</label>
														<input
															type='number'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.percentage}
															onChange={(e) =>
																handleEducationChange(
																	'HSC',
																	index,
																	'percentage',
																	e.target.value,
																)
															}
														/>
													</div>
												</div>
												{educationHistory.HSC.length > 1 && (
													<button
														type='button'
														onClick={() => removeEducationRow('HSC', index)}
														className='text-red-500 hover:underline mt-2 sm:mt-0 sm:ml-3'
														aria-label='Remove education detail'
													>
														<MdRemoveCircleOutline size={20} />
													</button>
												)}
											</div>
										))}
										<button
											type='button'
											onClick={() => addEducationRow('HSC')}
											className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
											aria-label='Add education detail'
										>
											<MdAddCircleOutline size={20} />
											<span className='text-sm'>
												Add another education detail
											</span>
										</button>
									</div>

									<div>
										<h3 className='text-base sm:text-lg font-medium text-[#000000CC] mb-3 sm:mb-4'>
											UG
										</h3>
										{educationHistory.UG.map((education, index) => (
											<div
												key={index}
												className='flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4'
											>
												<div className='flex flex-col sm:flex-row gap-4 w-full'>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															College Name
														</label>
														<input
															type='text'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.institutionName}
															onChange={(e) =>
																handleEducationChange(
																	'UG',
																	index,
																	'institutionName',
																	e.target.value,
																)
															}
														/>
													</div>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															Year of Completion
														</label>
														<input
															type='number'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.year}
															onChange={(e) =>
																handleEducationChange(
																	'UG',
																	index,
																	'year',
																	e.target.value,
																)
															}
															min={1900}
															max={new Date().getFullYear()}
														/>
													</div>
													<div className='w-full'>
														<label className='mb-1 sm:mb-2 block'>
															Percentage
														</label>
														<input
															type='number'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={education.percentage}
															onChange={(e) =>
																handleEducationChange(
																	'UG',
																	index,
																	'percentage',
																	e.target.value,
																)
															}
														/>
													</div>
												</div>
												{educationHistory.UG.length > 1 && (
													<button
														type='button'
														onClick={() => removeEducationRow('UG', index)}
														className='text-red-500 hover:underline mt-2 sm:mt-0 sm:ml-3'
														aria-label='Remove education detail'
													>
														<MdRemoveCircleOutline size={20} />
													</button>
												)}
											</div>
										))}
										<button
											type='button'
											onClick={() => addEducationRow('UG')}
											className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
											aria-label='Add education detail'
										>
											<MdAddCircleOutline size={20} />
											<span className='text-sm'>
												Add another education detail
											</span>
										</button>
									</div>

									<div>
										<h3 className='text-base sm:text-lg font-medium text-[#000000CC] mb-3 sm:mb-4'>
											PG (Optional)
										</h3>
										{educationHistory.PG.length === 0 ? (
											<div className='mb-4'>
												<p className='text-sm text-gray-600 mb-3'>
													Post Graduate education is optional. Click below to
													add if applicable.
												</p>
												<button
													type='button'
													onClick={() => addEducationRow('PG')}
													className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
													aria-label='Add PG education detail'
												>
													<MdAddCircleOutline size={20} />
													<span className='text-sm'>Add PG Education</span>
												</button>
											</div>
										) : (
											<>
												{educationHistory.PG.map((education, index) => (
													<div
														key={index}
														className='flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4'
													>
														<div className='flex flex-col sm:flex-row gap-4 w-full'>
															<div className='w-full'>
																<label className='mb-1 sm:mb-2 block'>
																	College Name
																</label>
																<input
																	type='text'
																	className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
																	value={education.institutionName}
																	onChange={(e) =>
																		handleEducationChange(
																			'PG',
																			index,
																			'institutionName',
																			e.target.value,
																		)
																	}
																/>
															</div>
															<div className='w-full'>
																<label className='mb-1 sm:mb-2 block'>
																	Year of Completion
																</label>
																<input
																	type='number'
																	className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
																	value={education.year}
																	onChange={(e) =>
																		handleEducationChange(
																			'PG',
																			index,
																			'year',
																			e.target.value,
																		)
																	}
																	min={1900}
																	max={new Date().getFullYear()}
																/>
															</div>
															<div className='w-full'>
																<label className='mb-1 sm:mb-2 block'>
																	Percentage
																</label>
																<input
																	type='number'
																	className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
																	value={education.percentage}
																	onChange={(e) =>
																		handleEducationChange(
																			'PG',
																			index,
																			'percentage',
																			e.target.value,
																		)
																	}
																/>
															</div>
														</div>
														<button
															type='button'
															onClick={() => removeEducationRow('PG', index)}
															className='text-red-500 hover:underline mt-2 sm:mt-0 sm:ml-3'
															aria-label='Remove education detail'
														>
															<MdRemoveCircleOutline size={20} />
														</button>
													</div>
												))}
												<button
													type='button'
													onClick={() => addEducationRow('PG')}
													className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
													aria-label='Add education detail'
												>
													<MdAddCircleOutline size={20} />
													<span className='text-sm'>
														Add another PG education detail
													</span>
												</button>
											</>
										)}
									</div>
								</div>
							</section>

							{/* Family Details Section */}
							<section id='family-details' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Family Details
								</h2>
								<div className='space-y-4 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<h3 className='text-base sm:text-lg font-medium text-[#000000CC] mb-3 sm:mb-4'>
											Father's Details
										</h3>
										<div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
											<div>
												<label className='mb-2 block'>Occupation</label>
												<input
													type='text'
													className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
													value={familyDetails.fatherDetails.occupation}
													onChange={(e) =>
														setFamilyDetails((prev) => ({
															...prev,
															fatherDetails: {
																...prev.fatherDetails,
																occupation: e.target.value,
															},
														}))
													}
												/>
											</div>
											<div>
												<label className='mb-2 block'>Age</label>
												<input
													type='number'
													className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
													value={familyDetails.fatherDetails.age}
													onChange={(e) =>
														setFamilyDetails((prev) => ({
															...prev,
															fatherDetails: {
																...prev.fatherDetails,
																age: e.target.value,
															},
														}))
													}
												/>
											</div>
											<div>
												<label className='mb-2 block'>Location</label>
												<input
													type='text'
													className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
													value={familyDetails.fatherDetails.location}
													onChange={(e) =>
														setFamilyDetails((prev) => ({
															...prev,
															fatherDetails: {
																...prev.fatherDetails,
																location: e.target.value,
															},
														}))
													}
												/>
											</div>
										</div>
									</div>
									<div>
										<h3 className='text-base sm:text-lg font-medium text-[#000000CC] mb-3 sm:mb-4'>
											Mother's Details
										</h3>
										<div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
											<div>
												<label className='mb-2 block'>Occupation</label>
												<input
													type='text'
													className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
													value={familyDetails.motherDetails.occupation}
													onChange={(e) =>
														setFamilyDetails((prev) => ({
															...prev,
															motherDetails: {
																...prev.motherDetails,
																occupation: e.target.value,
															},
														}))
													}
												/>
											</div>
											<div>
												<label className='mb-2 block'>Age</label>
												<input
													type='number'
													className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
													value={familyDetails.motherDetails.age}
													onChange={(e) =>
														setFamilyDetails((prev) => ({
															...prev,
															motherDetails: {
																...prev.motherDetails,
																age: e.target.value,
															},
														}))
													}
												/>
											</div>
											<div>
												<label className='mb-2 block'>Location</label>
												<input
													type='text'
													className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
													value={familyDetails.motherDetails.location}
													onChange={(e) =>
														setFamilyDetails((prev) => ({
															...prev,
															motherDetails: {
																...prev.motherDetails,
																location: e.target.value,
															},
														}))
													}
												/>
											</div>
										</div>
									</div>
									<div>
										<h3 className='text-base sm:text-lg font-medium text-[#000000CC] mb-3 sm:mb-4'>
											Siblings
										</h3>
										{familyDetails.siblings.map((sibling, index) => (
											<div
												key={index}
												className='flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4'
											>
												<div className='grid grid-cols-1 sm:grid-cols-3 gap-4 w-full'>
													<div>
														<label className='mb-2 block'>Occupation</label>
														<input
															type='text'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={sibling.occupation}
															onChange={(e) => {
																const updatedSiblings = [
																	...familyDetails.siblings,
																];
																updatedSiblings[index].occupation =
																	e.target.value;
																setFamilyDetails((prev) => ({
																	...prev,
																	siblings: updatedSiblings,
																}));
															}}
														/>
													</div>
													<div>
														<label className='mb-2 block'>Age</label>
														<input
															type='number'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={sibling.age}
															onChange={(e) => {
																const updatedSiblings = [
																	...familyDetails.siblings,
																];
																updatedSiblings[index].age = e.target.value;
																setFamilyDetails((prev) => ({
																	...prev,
																	siblings: updatedSiblings,
																}));
															}}
														/>
													</div>
													<div>
														<label className='mb-2 block'>Location</label>
														<input
															type='text'
															className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
															value={sibling.location}
															onChange={(e) => {
																const updatedSiblings = [
																	...familyDetails.siblings,
																];
																updatedSiblings[index].location =
																	e.target.value;
																setFamilyDetails((prev) => ({
																	...prev,
																	siblings: updatedSiblings,
																}));
															}}
														/>
													</div>
												</div>
												{familyDetails.siblings.length > 1 && (
													<button
														type='button'
														onClick={() => {
															const updatedSiblings =
																familyDetails.siblings.filter(
																	(_, i) => i !== index,
																);
															setFamilyDetails({
																...familyDetails,
																siblings: updatedSiblings,
															});
														}}
														className='text-red-500 hover:underline mt-2 sm:mt-0 sm:ml-3'
														aria-label='Remove sibling'
													>
														<MdRemoveCircleOutline size={20} />
													</button>
												)}
											</div>
										))}
										<button
											type='button'
											onClick={() =>
												setFamilyDetails({
													...familyDetails,
													siblings: [
														...familyDetails.siblings,
														{ occupation: '', age: '', location: '' },
													],
												})
											}
											className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
											aria-label='Add sibling'
										>
											<MdAddCircleOutline size={20} />
											<span className='text-sm'>Add another sibling</span>
										</button>
									</div>
								</div>
							</section>

							{/* Language Details Section */}
							<section id='language-details' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Language Details
								</h2>
								<div className='space-y-4 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									{languagesKnown.map((lang, index) => (
										<div
											key={index}
											className='flex flex-col sm:flex-row items-start sm:items-center gap-4'
										>
											<div className='flex-1 w-full'>
												<input
													type='text'
													placeholder='Language'
													className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
													value={lang.language}
													onChange={(e) => {
														const updatedLanguages = [...languagesKnown];
														updatedLanguages[index].language = e.target.value;
														setLanguagesKnown(updatedLanguages);
													}}
												/>
											</div>
											<div className='flex flex-wrap sm:flex-nowrap items-center gap-4'>
												<label className='flex items-center gap-1'>
													<input
														type='checkbox'
														className='h-4 w-4 text-brand-coral'
														checked={lang.read}
														onChange={(e) => {
															const updatedLanguages = [...languagesKnown];
															updatedLanguages[index].read = e.target.checked;
															setLanguagesKnown(updatedLanguages);
														}}
													/>
													<span className='text-sm'>Read</span>
												</label>
												<label className='flex items-center gap-1'>
													<input
														type='checkbox'
														className='h-4 w-4 text-brand-coral'
														checked={lang.write}
														onChange={(e) => {
															const updatedLanguages = [...languagesKnown];
															updatedLanguages[index].write = e.target.checked;
															setLanguagesKnown(updatedLanguages);
														}}
													/>
													<span className='text-sm'>Write</span>
												</label>
												<label className='flex items-center gap-1'>
													<input
														type='checkbox'
														className='h-4 w-4 text-brand-coral'
														checked={lang.speak}
														onChange={(e) => {
															const updatedLanguages = [...languagesKnown];
															updatedLanguages[index].speak = e.target.checked;
															setLanguagesKnown(updatedLanguages);
														}}
													/>
													<span className='text-sm'>Speak</span>
												</label>
											</div>
											{languagesKnown.length > 1 && (
												<button
													type='button'
													onClick={() => {
														const updatedLanguages = languagesKnown.filter(
															(_, i) => i !== index,
														);
														setLanguagesKnown(updatedLanguages);
													}}
													className='text-red-500 hover:text-red-600'
													aria-label='Remove language'
												>
													<MdRemoveCircleOutline size={20} />
												</button>
											)}
										</div>
									))}
									<button
										type='button'
										onClick={() =>
											setLanguagesKnown([
												...languagesKnown,
												{
													language: '',
													read: false,
													write: false,
													speak: false,
												},
											])
										}
										className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
										aria-label='Add language'
									>
										<MdAddCircleOutline size={20} />
										<span className='text-sm font-medium'>
											Add another language
										</span>
									</button>
								</div>
							</section>

							{/* Work Experience Section */}
							<section id='work-experience' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Work Experience
								</h2>
								<div className='space-y-4 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div className='flex items-center gap-4 sm:gap-8'>
										<label className='flex items-center gap-2 cursor-pointer'>
											<input
												type='radio'
												name='workExperience'
												checked={workExperience === 'FRESHER'}
												onChange={() => setWorkExperience('FRESHER')}
												className='cursor-pointer'
											/>
											<span className='font-medium'>Fresher</span>
										</label>
										<label className='flex items-center gap-2 cursor-pointer'>
											<input
												type='radio'
												name='workExperience'
												checked={workExperience === 'EXPERIENCED'}
												onChange={() => setWorkExperience('EXPERIENCED')}
												className='cursor-pointer'
											/>
											<span className='font-medium'>Experienced</span>
										</label>
									</div>
									{workExperience === 'EXPERIENCED' && (
										<div className='space-y-4'>
											{workExperiences.map((experience, index) => (
												<div
													key={index}
													className='flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4'
												>
													<div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full'>
														<div>
															<label className='mb-2 block'>Company Name</label>
															<input
																type='text'
																className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
																value={experience.companyName}
																onChange={(e) => {
																	const updatedExperiences = [
																		...workExperiences,
																	];
																	updatedExperiences[index].companyName =
																		e.target.value;
																	setWorkExperiences(updatedExperiences);
																}}
															/>
														</div>
														<div>
															<label className='mb-2 block'>Job Role</label>
															<input
																type='text'
																className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
																value={experience.jobRole}
																onChange={(e) => {
																	const updatedExperiences = [
																		...workExperiences,
																	];
																	updatedExperiences[index].jobRole =
																		e.target.value;
																	setWorkExperiences(updatedExperiences);
																}}
															/>
														</div>
														<div>
															<label className='mb-2 block'>
																Years of Experience
															</label>
															<input
																type='text'
																className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
																value={experience.yearsOfExperience}
																onChange={(e) => {
																	const updatedExperiences = [
																		...workExperiences,
																	];
																	updatedExperiences[index].yearsOfExperience =
																		e.target.value;
																	setWorkExperiences(updatedExperiences);
																}}
															/>
														</div>
														<div>
															<label className='mb-2 block'>Skills</label>
															<input
																type='text'
																className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
																value={experience.skills}
																onChange={(e) => {
																	const updatedExperiences = [
																		...workExperiences,
																	];
																	updatedExperiences[index].skills =
																		e.target.value;
																	setWorkExperiences(updatedExperiences);
																}}
															/>
														</div>
													</div>
													{workExperiences.length > 1 && (
														<button
															type='button'
															onClick={() => {
																const updatedExperiences =
																	workExperiences.filter((_, i) => i !== index);
																setWorkExperiences(updatedExperiences);
															}}
															className='text-red-500 hover:underline mt-2 sm:mt-0 sm:ml-3'
															aria-label='Remove work experience'
														>
															<MdRemoveCircleOutline size={20} />
														</button>
													)}
												</div>
											))}
											<button
												type='button'
												onClick={() =>
													setWorkExperiences([
														...workExperiences,
														{
															companyName: '',
															jobRole: '',
															yearsOfExperience: '',
															skills: '',
														},
													])
												}
												className='flex items-center gap-1 text-brand-coral hover:text-brand-coral-dark'
												aria-label='Add work experience'
											>
												<MdAddCircleOutline size={20} />
												<span className='text-sm font-medium'>
													Add another work experience
												</span>
											</button>
										</div>
									)}
								</div>
							</section>

							<div className='pb-6 sm:pb-8 px-3 sm:pr-6 flex justify-end'>
								<Button
									text='Save & Continue'
									variant='primary'
									size='medium'
									type='submit'
									className='w-full sm:w-auto'
								/>
							</div>
						</form>
					</div>
				</div>
			</div>
		</div>
	);
};

export default PersonalDetailsPage;
