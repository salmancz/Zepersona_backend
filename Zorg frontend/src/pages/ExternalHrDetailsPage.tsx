import React, { useState, useEffect, DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
	FaUser,
	FaBuilding,
	FaPhone,
	FaFileAlt,
	FaImages,
	FaCertificate,
	FaBriefcase,
} from 'react-icons/fa';
import Button from '../components/elements/Button';
import { useCompleteExternalHrProfileMutation } from '../api/authApiSlice';
import { uploadApiSlice } from '@/api/uploadApiSlice';

const ExternalHrDetailsPage: React.FC = () => {
	const navigate = useNavigate();
	const [completeExternalHrProfile] = useCompleteExternalHrProfileMutation();
	const [trigger] = uploadApiSlice.useLazyUploadQuery();

	// Authorized Representative Details
	const [name, setName] = useState('');
	const [linkedInProfile, setLinkedInProfile] = useState('');
	const [designation, setDesignation] = useState('');
	const [phoneNumber, setPhoneNumber] = useState('');
	const [aboutYou, setAboutYou] = useState('');
	const [profilePicUrl, setProfilePicUrl] = useState<string>('');
	const [isUploading, setIsUploading] = useState(false);
	const [isDragging, setIsDragging] = useState(false);

	// Company Details
	const [companyDetails, setCompanyDetails] = useState({
		companyName: '',
		industryType: '',
		companyWebsite: '',
		fullOfficeAddress: '',
		yearOfEstablishment: '',
		companySize: '',
		companyLogo: '',
	});

	// Contact Information
	const [contactInformation, setContactInformation] = useState({
		officialEmail: '',
		phoneNumber: '',
		socialMediaLinks: {
			linkedIn: '',
			facebook: '',
			instagram: '',
		},
	});

	// Company Description
	const [companyDescription, setCompanyDescription] = useState('');

	// Media Uploads
	const [mediaUploads, setMediaUploads] = useState<string[]>([]);
	const [isMediaUploading, setIsMediaUploading] = useState(false);

	// Compliance & Verification
	const [complianceVerification, setComplianceVerification] = useState({
		panGstBusinessReg: '',
		msmeDppCertificate: '',
		proofOfCompanyExistence: '',
	});

	// Job Posting Preferences
	const [jobPostingPreferences, setJobPostingPreferences] = useState({
		candidateType: '',
		preferredJobLocation: '',
		department: '',
		salaryRange: '',
	});

	const [activeSection, setActiveSection] = useState('representative-details');

	const industryTypes = [
		'TECHNOLOGY',
		'HEALTHCARE',
		'FINANCE',
		'EDUCATION',
		'MANUFACTURING',
		'RETAIL',
		'CONSULTING',
		'MEDIA',
		'HOSPITALITY',
		'CONSTRUCTION',
		'AUTOMOTIVE',
		'AGRICULTURE',
		'ENERGY',
		'TELECOM',
		'REAL_ESTATE',
		'OTHER',
	];

	const candidateTypes = ['FRESHERS', 'PROFESSIONALS', 'INTERNS', 'SKILLED'];

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const payload = {
			name,
			linkedInProfile,
			designation,
			phoneNumber,
			aboutYou,
			profilePicUrl,
			companyDetails: {
				...companyDetails,
				yearOfEstablishment: companyDetails.yearOfEstablishment
					? parseInt(companyDetails.yearOfEstablishment)
					: undefined,
			},
			contactInformation,
			companyDescription,
			mediaUploads,
			complianceVerification,
			jobPostingPreferences,
		};

		try {
			await completeExternalHrProfile(payload).unwrap();
			setTimeout(() => {
				navigate('/dashboard');
			}, 100);
		} catch (error) {
			console.error('Error updating External HR profile:', error);
			alert('Failed to update profile. Please try again.');
		}
	};

	const handleFileUpload = async (
		file: File,
		type: 'profile' | 'logo' | 'media' | 'certificate' | 'proof',
		field?: string,
	) => {
		setIsUploading(true);
		if (type === 'media') setIsMediaUploading(true);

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

			switch (type) {
				case 'profile':
					setProfilePicUrl(uploadedUrl);
					break;
				case 'logo':
					setCompanyDetails((prev) => ({ ...prev, companyLogo: uploadedUrl }));
					break;
				case 'media':
					setMediaUploads((prev) => [...prev, uploadedUrl]);
					break;
				case 'certificate':
				case 'proof':
					if (field) {
						setComplianceVerification((prev) => ({
							...prev,
							[field]: uploadedUrl,
						}));
					}
					break;
			}
		} catch (error) {
			alert('Failed to upload file');
		} finally {
			setIsUploading(false);
			if (type === 'media') setIsMediaUploading(false);
		}
	};

	const handleDragAndDrop = (
		e: DragEvent<HTMLDivElement>,
		type: 'profile' | 'logo' | 'media' | 'certificate' | 'proof',
		field?: string,
	) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);

		const file = e.dataTransfer.files[0];
		if (!file) return;

		if (type === 'media' || type === 'profile' || type === 'logo') {
			if (!file.type.startsWith('image/')) {
				alert('Please drop an image file');
				return;
			}
		}

		handleFileUpload(file, type, field);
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
				'representative-details',
				'company-details',
				'contact-information',
				'company-description',
				'media-uploads',
				'compliance-verification',
				'job-posting-preferences',
			];

			for (const sectionId of sections) {
				const element = document.getElementById(sectionId);
				if (element) {
					const rect = element.getBoundingClientRect();
					if (rect.top <= window.innerHeight / 2 && rect.bottom >= 0) {
						setActiveSection(sectionId);
						break;
					}
				}
			}
		};

		window.addEventListener('scroll', handleScroll);
		handleScroll();

		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const navigationItems = [
		{
			id: 'representative-details',
			label: 'Representative Details',
			icon: FaUser,
		},
		{ id: 'company-details', label: 'Company Details', icon: FaBuilding },
		{ id: 'contact-information', label: 'Contact Information', icon: FaPhone },
		{
			id: 'company-description',
			label: 'Company Description',
			icon: FaFileAlt,
		},
		{ id: 'media-uploads', label: 'Media Upload', icon: FaImages },
		{
			id: 'compliance-verification',
			label: 'Compliance & Verification',
			icon: FaCertificate,
		},
		{
			id: 'job-posting-preferences',
			label: 'Job Posting Preferences',
			icon: FaBriefcase,
		},
	];

	return (
		<div className='flex min-h-screen bg-[#F7F7F7] p-2 sm:p-4 lg:p-10 xl:p-16'>
			{/* Navigation Sidebar */}
			<div className='hidden sm:block w-1/4 bg-white sticky top-0 h-full overflow-y-auto'>
				<h2 className='text-lg font-medium text-brand-black p-4 sm:p-5'>
					HR Account Setup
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
							{/* Authorized Representative Details Section */}
							<section id='representative-details' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Authorized Representative Details
								</h2>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>Full Name</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={name}
											placeholder='Enter your full name'
											onChange={(e) => setName(e.target.value)}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>
											LinkedIn Profile (Optional)
										</label>
										<input
											type='url'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={linkedInProfile}
											placeholder='https://linkedin.com/in/yourprofile'
											onChange={(e) => setLinkedInProfile(e.target.value)}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Designation</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={designation}
											placeholder='e.g., HR Manager, Talent Acquisition'
											onChange={(e) => setDesignation(e.target.value)}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Mobile Number</label>
										<input
											type='tel'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={phoneNumber}
											placeholder='Enter your mobile number'
											onChange={(e) => setPhoneNumber(e.target.value)}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>About You</label>
										<textarea
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={aboutYou}
											placeholder='Brief description about yourself'
											onChange={(e) => setAboutYou(e.target.value)}
											rows={3}
										/>
									</div>
									<div className='md:col-span-1'>
										<label className='mb-2 block'>Profile Image</label>
										<div
											className={`flex flex-col items-center justify-center border-[0.5px] border-gray-200 rounded-md bg-white p-6 ${
												isDragging ? 'border-primary-yellow' : ''
											}`}
											onDragEnter={(e) => {
												e.preventDefault();
												setIsDragging(true);
											}}
											onDragLeave={(e) => {
												e.preventDefault();
												setIsDragging(false);
											}}
											onDragOver={(e) => e.preventDefault()}
											onDrop={(e) => handleDragAndDrop(e, 'profile')}
										>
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
													<div className='border-dashed text-center px-8 py-4 border-2 border-gray-300 rounded-md text-gray-500 flex flex-col items-center justify-center'>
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
														onChange={(e) =>
															e.target.files?.[0] &&
															handleFileUpload(e.target.files[0], 'profile')
														}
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
							</section>

							{/* Company Details Section */}
							<section id='company-details' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Company Details
								</h2>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>Company Name</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={companyDetails.companyName}
											placeholder='Enter company name'
											onChange={(e) =>
												setCompanyDetails((prev) => ({
													...prev,
													companyName: e.target.value,
												}))
											}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Industry Type</label>
										<select
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={companyDetails.industryType}
											onChange={(e) =>
												setCompanyDetails((prev) => ({
													...prev,
													industryType: e.target.value,
												}))
											}
											required
										>
											<option value=''>Select Industry Type</option>
											{industryTypes.map((type) => (
												<option key={type} value={type}>
													{type.replace(/_/g, ' ')}
												</option>
											))}
										</select>
									</div>
									<div>
										<label className='mb-2 block'>Company Website</label>
										<input
											type='url'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={companyDetails.companyWebsite}
											placeholder='https://company.com'
											onChange={(e) =>
												setCompanyDetails((prev) => ({
													...prev,
													companyWebsite: e.target.value,
												}))
											}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Year of Establishment</label>
										<input
											type='number'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={companyDetails.yearOfEstablishment}
											placeholder='e.g., 2010'
											onChange={(e) =>
												setCompanyDetails((prev) => ({
													...prev,
													yearOfEstablishment: e.target.value,
												}))
											}
											min='1800'
											max={new Date().getFullYear()}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Company Size</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={companyDetails.companySize}
											placeholder='e.g., 50-100 employees'
											onChange={(e) =>
												setCompanyDetails((prev) => ({
													...prev,
													companySize: e.target.value,
												}))
											}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Full Office Address</label>
										<textarea
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={companyDetails.fullOfficeAddress}
											placeholder='Enter complete office address'
											onChange={(e) =>
												setCompanyDetails((prev) => ({
													...prev,
													fullOfficeAddress: e.target.value,
												}))
											}
											rows={3}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Company Logo</label>
										<div
											className='border-2 border-dashed border-gray-300 rounded-md p-4 text-center'
											onDragOver={(e) => e.preventDefault()}
											onDrop={(e) => handleDragAndDrop(e, 'logo')}
										>
											{companyDetails.companyLogo ? (
												<div>
													<img
														src={companyDetails.companyLogo}
														alt='Company Logo'
														className='w-20 h-20 object-cover mx-auto mb-2'
													/>
													<button
														type='button'
														onClick={() =>
															setCompanyDetails((prev) => ({
																...prev,
																companyLogo: '',
															}))
														}
														className='text-red-500 hover:text-red-700 text-sm'
													>
														Remove Logo
													</button>
												</div>
											) : (
												<>
													<p className='text-gray-500 mb-2'>
														Upload Company Logo
													</p>
													<input
														type='file'
														accept='image/*'
														onChange={(e) =>
															e.target.files?.[0] &&
															handleFileUpload(e.target.files[0], 'logo')
														}
														className='hidden'
														id='logo-upload'
													/>
													<label
														htmlFor='logo-upload'
														className='bg-primary-yellow hover:bg-primary-yellow/60 text-neutral-black text-center rounded-md cursor-pointer py-2 px-4 text-sm'
													>
														Browse
													</label>
												</>
											)}
										</div>
									</div>
								</div>
							</section>

							{/* Contact Information Section */}
							<section id='contact-information' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Contact Information
								</h2>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>Official Email ID</label>
										<input
											type='email'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={contactInformation.officialEmail}
											placeholder='official@company.com'
											onChange={(e) =>
												setContactInformation((prev) => ({
													...prev,
													officialEmail: e.target.value,
												}))
											}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Phone Number</label>
										<input
											type='tel'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={contactInformation.phoneNumber}
											placeholder='Enter phone number'
											onChange={(e) =>
												setContactInformation((prev) => ({
													...prev,
													phoneNumber: e.target.value,
												}))
											}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>LinkedIn</label>
										<input
											type='url'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={contactInformation.socialMediaLinks.linkedIn}
											placeholder='https://linkedin.com/company/yourcompany'
											onChange={(e) =>
												setContactInformation((prev) => ({
													...prev,
													socialMediaLinks: {
														...prev.socialMediaLinks,
														linkedIn: e.target.value,
													},
												}))
											}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Facebook</label>
										<input
											type='url'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={contactInformation.socialMediaLinks.facebook}
											placeholder='https://facebook.com/yourcompany'
											onChange={(e) =>
												setContactInformation((prev) => ({
													...prev,
													socialMediaLinks: {
														...prev.socialMediaLinks,
														facebook: e.target.value,
													},
												}))
											}
										/>
									</div>
									<div>
										<label className='mb-2 block'>Instagram</label>
										<input
											type='url'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={contactInformation.socialMediaLinks.instagram}
											placeholder='https://instagram.com/yourcompany'
											onChange={(e) =>
												setContactInformation((prev) => ({
													...prev,
													socialMediaLinks: {
														...prev.socialMediaLinks,
														instagram: e.target.value,
													},
												}))
											}
										/>
									</div>
								</div>
							</section>

							{/* Company Description Section */}
							<section id='company-description' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Company Description
								</h2>
								<div className='p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>
											Brief Description of the Company
										</label>
										<textarea
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={companyDescription}
											placeholder='Describe your company, its mission, vision, and what makes it unique...'
											onChange={(e) => setCompanyDescription(e.target.value)}
											rows={8}
											required
										/>
									</div>
								</div>
							</section>

							{/* Media Upload Section */}
							<section id='media-uploads' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Media Upload (Optional)
								</h2>
								<div className='p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>
											Add Photos/Videos of Team/Workplace/Events
										</label>
										<div
											className='border-2 border-dashed border-gray-300 rounded-md p-4 sm:p-8 text-center'
											onDragOver={(e) => e.preventDefault()}
											onDrop={(e) => handleDragAndDrop(e, 'media')}
										>
											{isMediaUploading ? (
												<div className='py-4'>
													<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary-yellow mx-auto mb-2'></div>
													<p className='text-gray-600'>Uploading media...</p>
												</div>
											) : (
												<>
													<p className='text-gray-500 mb-4'>
														Upload photos or videos
													</p>
													<input
														type='file'
														accept='image/*,video/*'
														multiple
														onChange={(e) => {
															const files = Array.from(e.target.files || []);
															files.forEach((file) =>
																handleFileUpload(file, 'media'),
															);
														}}
														className='hidden'
														id='media-upload'
													/>
													<label
														htmlFor='media-upload'
														className='bg-primary-yellow hover:bg-primary-yellow/60 text-neutral-black text-center rounded-md cursor-pointer py-2 px-4 text-sm'
													>
														Browse Files
													</label>
												</>
											)}
										</div>
										{mediaUploads.length > 0 && (
											<div className='mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4'>
												{mediaUploads.map((url, index) => (
													<div key={index} className='relative'>
														<img
															src={url}
															alt={`Media ${index + 1}`}
															className='w-full h-24 object-cover rounded-md'
														/>
														<button
															type='button'
															onClick={() =>
																setMediaUploads((prev) =>
																	prev.filter((_, i) => i !== index),
																)
															}
															className='absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs'
														>
															×
														</button>
													</div>
												))}
											</div>
										)}
									</div>
								</div>
							</section>

							{/* Compliance & Verification Section */}
							<section id='compliance-verification' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Compliance & Verification
								</h2>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>
											PAN / GST / Business Registration Number
										</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={complianceVerification.panGstBusinessReg}
											placeholder='Enter registration number'
											onChange={(e) =>
												setComplianceVerification((prev) => ({
													...prev,
													panGstBusinessReg: e.target.value,
												}))
											}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>
											MSME / DPP Certificate (Optional)
										</label>
										<div className='border-2 border-dashed border-gray-300 rounded-md p-4 text-center'>
											{complianceVerification.msmeDppCertificate ? (
												<div>
													<p className='text-green-600 mb-2'>
														Certificate uploaded
													</p>
													<button
														type='button'
														onClick={() =>
															setComplianceVerification((prev) => ({
																...prev,
																msmeDppCertificate: '',
															}))
														}
														className='text-red-500 hover:text-red-700 text-sm'
													>
														Remove Certificate
													</button>
												</div>
											) : (
												<>
													<p className='text-gray-500 mb-2'>
														Upload MSME/DPP Certificate
													</p>
													<input
														type='file'
														accept='image/*,.pdf'
														onChange={(e) =>
															e.target.files?.[0] &&
															handleFileUpload(
																e.target.files[0],
																'certificate',
																'msmeDppCertificate',
															)
														}
														className='hidden'
														id='msme-upload'
													/>
													<label
														htmlFor='msme-upload'
														className='bg-primary-yellow hover:bg-primary-yellow/60 text-neutral-black text-center rounded-md cursor-pointer py-2 px-4 text-sm'
													>
														Browse
													</label>
												</>
											)}
										</div>
									</div>
									<div className='md:col-span-2'>
										<label className='mb-2 block'>
											Proof of Company Existence
										</label>
										<div className='border-2 border-dashed border-gray-300 rounded-md p-4 text-center'>
											{complianceVerification.proofOfCompanyExistence ? (
												<div>
													<p className='text-green-600 mb-2'>Proof uploaded</p>
													<button
														type='button'
														onClick={() =>
															setComplianceVerification((prev) => ({
																...prev,
																proofOfCompanyExistence: '',
															}))
														}
														className='text-red-500 hover:text-red-700 text-sm'
													>
														Remove Proof
													</button>
												</div>
											) : (
												<>
													<p className='text-gray-500 mb-2'>
														Upload Proof of Company Existence
													</p>
													<input
														type='file'
														accept='image/*,.pdf'
														onChange={(e) =>
															e.target.files?.[0] &&
															handleFileUpload(
																e.target.files[0],
																'proof',
																'proofOfCompanyExistence',
															)
														}
														className='hidden'
														id='proof-upload'
													/>
													<label
														htmlFor='proof-upload'
														className='bg-primary-yellow hover:bg-primary-yellow/60 text-neutral-black text-center rounded-md cursor-pointer py-2 px-4 text-sm'
													>
														Browse
													</label>
												</>
											)}
										</div>
									</div>
								</div>
							</section>

							{/* Job Posting Preferences Section */}
							<section id='job-posting-preferences' className='scroll-mt-6'>
								<h2 className='text-xl sm:text-2xl text-left font-normal text-[#000000CC] border-b p-3 sm:p-5'>
									Job Posting Preferences
								</h2>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-3 sm:p-5 text-sm sm:text-base font-medium text-[#000000CC]'>
									<div>
										<label className='mb-2 block'>Type of Candidate</label>
										<select
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={jobPostingPreferences.candidateType}
											onChange={(e) =>
												setJobPostingPreferences((prev) => ({
													...prev,
													candidateType: e.target.value,
												}))
											}
											required
										>
											<option value=''>Select Candidate Type</option>
											{candidateTypes.map((type) => (
												<option key={type} value={type}>
													{type}
												</option>
											))}
										</select>
									</div>
									<div>
										<label className='mb-2 block'>Preferred Job Location</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={jobPostingPreferences.preferredJobLocation}
											placeholder='e.g., Bangalore, Mumbai, Remote'
											onChange={(e) =>
												setJobPostingPreferences((prev) => ({
													...prev,
													preferredJobLocation: e.target.value,
												}))
											}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Department</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={jobPostingPreferences.department}
											placeholder='e.g., Engineering, Marketing, Sales'
											onChange={(e) =>
												setJobPostingPreferences((prev) => ({
													...prev,
													department: e.target.value,
												}))
											}
											required
										/>
									</div>
									<div>
										<label className='mb-2 block'>Salary Range</label>
										<input
											type='text'
											className='w-full border border-[#0000001A] pl-3 py-2 rounded-md focus:border-none focus:outline-primary-yellow'
											value={jobPostingPreferences.salaryRange}
											placeholder='e.g., 5-10 LPA, 50k-80k per month'
											onChange={(e) =>
												setJobPostingPreferences((prev) => ({
													...prev,
													salaryRange: e.target.value,
												}))
											}
											required
										/>
									</div>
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

export default ExternalHrDetailsPage;
