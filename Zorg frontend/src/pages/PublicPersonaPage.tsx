import React, { useRef, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useGetPublicPersonaQuery } from '../api/publicApiSlice';
import QRCodeGenerator from '../components/elements/QRCodeGenerator';
import html2pdf from 'html2pdf.js';
import ShareModal from '../components/ui/ShareModal';

// Utility function to format text with proper line breaks and bullet points
const formatTextContent = (text: string) => {
	if (!text) return null;

	// Split text by double newlines to get paragraphs
	const paragraphs = text.split('\n\n');

	return paragraphs.map((paragraph, paragraphIndex) => {
		// Check if paragraph contains bullet points
		if (paragraph.includes('*') || paragraph.includes('•')) {
			const lines = paragraph.split('\n');
			const titleLine = lines[0];
			const bulletPoints = lines
				.slice(1)
				.filter(
					(line) => line.trim().startsWith('*') || line.trim().startsWith('•'),
				);

			return (
				<div key={paragraphIndex} className='mb-4'>
					{titleLine &&
						!titleLine.trim().startsWith('*') &&
						!titleLine.trim().startsWith('•') && (
							<div className='text-base text-gray-800 mb-2'>{titleLine}</div>
						)}
					<ul className='space-y-1'>
						{bulletPoints.map((point, pointIndex) => (
							<li key={pointIndex} className='flex items-start'>
								<span className='text-yellow-600 mr-2 mt-0.5'>•</span>
								<span className='text-base text-gray-700'>
									{point.replace(/^[\s*•]+/, '').trim()}
								</span>
							</li>
						))}
					</ul>
				</div>
			);
		} else {
			// Regular paragraph - split by single newlines
			const lines = paragraph.split('\n').filter((line) => line.trim());
			return (
				<div key={paragraphIndex} className='mb-3'>
					{lines.map((line, lineIndex) => (
						<div
							key={lineIndex}
							className='text-base text-gray-700 leading-relaxed'
						>
							{line.trim()}
						</div>
					))}
				</div>
			);
		}
	});
};

// Star Rating Component
const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
	const totalStars = 5;
	return (
		<div className='flex gap-1'>
			{[...Array(totalStars)].map((_, index) => (
				<span
					key={index}
					className={`text-lg ${
						index < rating ? 'text-yellow-400' : 'text-gray-300'
					}`}
				>
					★
				</span>
			))}
		</div>
	);
};

// Progress Bar Component
const ProgressBar: React.FC<{ value: number; max: number; label: string }> = ({
	value,
	max,
	label,
}) => {
	const percentage = (value / max) * 100;
	return (
		<div className='mb-3'>
			<div className='flex justify-between items-center mb-1'>
				<span className='font-medium text-gray-700'>{label}</span>
				<span className='text-sm font-bold text-gray-900'>
					{value}/{max}
				</span>
			</div>
			<div className='w-full bg-gray-200 rounded-full h-2'>
				<div
					className='bg-yellow-400 h-2 rounded-full transition-all duration-300'
					style={{ width: `${percentage}%` }}
				></div>
			</div>
		</div>
	);
};

const PublicPersonaPage: React.FC = () => {
	const { id } = useParams<{ id: string }>();
	const contentRef = useRef<HTMLDivElement>(null);
	const [profileImageBase64, setProfileImageBase64] = useState<string | null>(
		null,
	);
	const [imageError, setImageError] = useState<string | null>(null);
	const [isShareModalOpen, setIsShareModalOpen] = useState(false);

	const baseUrl = process.env.VITE_BASE_URL || window.location.origin;
	const shareUrl = `${baseUrl}/persona/${id}`;

	const {
		data: personaData,
		isLoading,
		error,
	} = useGetPublicPersonaQuery(id || '', {
		skip: !id,
	});

	const profile = personaData?.data?.profile;
	const testScores = personaData?.data?.testScores;
	const aboutMe = personaData?.data?.aboutMe;

	useEffect(() => {
		const loadProfileImage = async () => {
			if (!profile?.profilePicUrl) {
				setProfileImageBase64(null);
				return;
			}

			setImageError(null);
			try {
				// First try direct image loading
				const img = new Image();
				img.crossOrigin = 'anonymous';

				const loadImage = new Promise((resolve, reject) => {
					img.onload = () => {
						// Create canvas and convert to base64
						const canvas = document.createElement('canvas');
						canvas.width = img.width;
						canvas.height = img.height;
						const ctx = canvas.getContext('2d');
						if (!ctx) {
							reject(new Error('Failed to get canvas context'));
							return;
						}
						ctx.drawImage(img, 0, 0);
						try {
							const base64Data = canvas.toDataURL('image/jpeg');
							resolve(base64Data);
						} catch (e) {
							reject(e);
						}
					};
					img.onerror = () => reject(new Error('Failed to load image'));
				});

				// Add cache-busting query parameter
				const imageUrl = new URL(profile.profilePicUrl);
				imageUrl.searchParams.append('t', Date.now().toString());
				img.src = imageUrl.toString();

				const base64Data = await loadImage;
				setProfileImageBase64(base64Data as string);
			} catch (error) {
				console.error('Error loading profile image:', error);
				setImageError(
					error instanceof Error ? error.message : 'Failed to load image',
				);

				// Fallback: try fetching through fetch API
				try {
					const response = await fetch(profile.profilePicUrl, {
						mode: 'cors',
						credentials: 'include',
					});
					if (!response.ok)
						throw new Error(`HTTP error! status: ${response.status}`);
					const blob = await response.blob();
					const reader = new FileReader();
					reader.onloadend = () => {
						if (typeof reader.result === 'string') {
							setProfileImageBase64(reader.result);
							setImageError(null);
						} else {
							setImageError('Failed to convert image to base64');
						}
					};
					reader.onerror = () => {
						setImageError('Failed to convert image to base64');
					};
					reader.readAsDataURL(blob);
				} catch (fetchError) {
					console.error('Fallback fetch failed:', fetchError);
					setImageError(
						fetchError instanceof Error
							? fetchError.message
							: 'Failed to fetch image',
					);
				}
			}
		};

		loadProfileImage();
	}, [profile?.profilePicUrl]);

	const handleDownload = async () => {
		if (!contentRef.current) return;

		const element = contentRef.current;
		const opt = {
			margin: 10,
			filename: `${profile?.name || 'persona'}-profile.pdf`,
			image: { type: 'jpeg', quality: 0.98 },
			html2canvas: {
				scale: 2,
				useCORS: true,
				logging: true,
				allowTaint: true,
				foreignObjectRendering: true,
				imageTimeout: 0, // Disable timeout for image loading
			},
			jsPDF: { unit: 'mm', format: 'a2', orientation: 'portrait' },
		} as const;

		html2pdf().set(opt).from(element).save();
	};

	const formatDate = (dateString?: string): string => {
		if (!dateString) return 'Not specified';
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		});
	};

	const renderEducationHistory = () => {
		if (!profile?.educationHistory || profile.educationHistory.length === 0) {
			return (
				<div className='text-gray-500'>No education history available</div>
			);
		}

		return profile.educationHistory.map((entry, index) => (
			<div key={index} className=''>
				<div className='flex items-start'>
					<span className='mr-2'>•</span>
					<div>
						<div className='text-base text-gray-900'>{entry.level}</div>
						<div className='text-base text-gray-700'>
							{entry.institutionName} {entry.year} - {entry.percentage}%
						</div>
					</div>
				</div>
			</div>
		));
	};

	const renderEmploymentHistory = () => {
		if (!profile?.employmentHistory || profile.employmentHistory.length === 0) {
			return (
				<div className='text-gray-500'>No employment history available</div>
			);
		}

		return profile.employmentHistory.map((job, index) => (
			<div key={index} className='mb-4'>
				<h4 className='text-base text-gray-900'>{job.jobRole}</h4>
				<p className='text-sm text-gray-700 font-medium'>{job.companyName}</p>
				<p className='text-sm text-gray-600'>
					{job.yearsOfExperience} years of experience
				</p>
			</div>
		));
	};

	if (isLoading) {
		return (
			<div className='min-h-screen bg-gray-50 flex items-center justify-center'>
				<div className='text-lg text-gray-600'>Loading persona...</div>
			</div>
		);
	}

	if (error || !personaData?.data) {
		return (
			<div className='min-h-screen bg-gray-50 flex items-center justify-center'>
				<div className='text-lg text-red-600'>Error loading persona data</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-gray-50 mb-10'>
			{/* Header with Actions */}
			<div className=''>
				<div className='px-9 py-4'>
					<div className='flex justify-end items-center'>
						<div className='flex gap-3'>
							<button
								onClick={handleDownload}
								className='bg-yellow-400 hover:bg-yellow-500 text-black px-6 py-2 rounded-lg font-medium transition-colors'
							>
								Download
							</button>
							<button
								onClick={() => setIsShareModalOpen(true)}
								className='bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded-lg font-medium transition-colors'
							>
								<svg
									xmlns='http://www.w3.org/2000/svg'
									width='16'
									height='16'
									viewBox='0 0 24 24'
									fill='none'
									stroke='currentColor'
									strokeWidth='2'
									strokeLinecap='round'
									strokeLinejoin='round'
									className='inline-block'
								>
									<path d='M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8' />
									<polyline points='16 6 12 2 8 6' />
									<line x1='12' y1='2' x2='12' y2='15' />
								</svg>
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* Share Modal */}
			<ShareModal
				isOpen={isShareModalOpen}
				onClose={() => setIsShareModalOpen(false)}
				shareUrl={shareUrl}
			/>

			{/* Main Content */}
			<div className='px-2 md:px-9'>
				<div className='bg-white rounded-lg'>
					<div className='w-full overflow-x-auto'>
						<div
							ref={contentRef}
							className='grid grid-cols-12 gap-8 min-w-[1100px]'
						>
							{/* Column 1: Profile & Bio */}
							<div className='col-span-3 space-y-6 bg-[#EBEBEB] rounded-l-lg'>
								{/* Profile Photo & Basic Info */}
								<div className='text-center'>
									{profileImageBase64 ? (
										<img
											src={profileImageBase64}
											alt={profile?.name}
											className='h-48 mx-auto object-cover rounded-tl-lg border'
										/>
									) : profile?.profilePicUrl ? (
										<div className='h-48 mx-auto bg-gray-300 rounded-tl-lg flex items-center justify-center text-gray-600 flex-col'>
											<div className='mb-2'>Loading...</div>
											{imageError && (
												<div className='text-sm text-red-500 px-2'>
													{imageError}
												</div>
											)}
										</div>
									) : (
										<div className='h-48 mx-auto bg-gray-300 rounded-tl-lg flex items-center justify-center text-gray-600 text-4xl font-bold'>
											{profile?.name?.charAt(0)?.toUpperCase() || 'U'}
										</div>
									)}
									<h2 className='mt-4 text-xl font-bold text-gray-900'>
										{profile?.name}
									</h2>
									<p className='text-gray-600'>{profile?.role?.name}</p>
								</div>

								{/* Contact Info */}
								<div className='space-y-2 pl-8'>
									<div>{profile?.phoneNumber}</div>
									<div>{profile?.email}</div>
									<div className='text-gray-600'>{profile?.address}</div>
								</div>

								{/* Bio Section */}
								<div className='pl-8'>
									<h3 className='font-semibold text-gray-900 mb-3 pb-2 border-b-2 border-yellow-400 inline-block'>
										Bio:
									</h3>
									<div className='space-y-1 text-gray-700'>
										{profile?.dateOfBirth && (
											<div>
												• Date of Birth: {formatDate(profile.dateOfBirth)}
											</div>
										)}
										{profile?.gender && <div>• Gender: {profile.gender}</div>}
										{profile?.maritalStatus && (
											<div>• Marital Status: {profile.maritalStatus}</div>
										)}
									</div>
								</div>

								{/* Test Language Proficiency */}
								<div className='pl-8 pb-8'>
									<h3 className='font-semibold text-gray-900 mb-3 pb-2 border-b-2 border-yellow-400 inline-block'>
										Test Language Proficiency:
									</h3>
									<div className='space-y-1 text-gray-700'>
										{profile?.languages &&
											profile.languages.length > 0 &&
											profile.languages.map((lang, index) => {
												const abilities = [];
												if (lang.read) abilities.push('Read');
												if (lang.write) abilities.push('Write');
												if (lang.speak) abilities.push('Speak');
												const proficiencyText =
													abilities.length > 0 ? abilities.join(', ') : 'None';

												return (
													<div key={index}>
														• {lang.language}: {proficiencyText} - Tested
													</div>
												);
											})}
									</div>
								</div>
							</div>

							{/* Column 2: About Me & Education */}
							<div className='col-span-4 space-y-6 pt-8'>
								<div>
									<div className='flex items-top justify-between mb-4'>
										<h3 className='text-lg font-semibold text-gray-900 pb-2 border-b-2 border-yellow-400 inline-block'>
											About Me:
										</h3>
										{aboutMe && <StarRating rating={aboutMe.rating} />}
									</div>

									{aboutMe ? (
										<div className='space-y-4'>
											{formatTextContent(aboutMe.aboutMe)}
										</div>
									) : (
										<div className='text-sm text-gray-500 italic'>
											About Me will be generated once all tests are completed.
										</div>
									)}
								</div>

								{/* Education Details */}
								<div>
									<h3 className='text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-yellow-400 inline-block'>
										Education Details:
									</h3>
									<div className='space-y-3'>{renderEducationHistory()}</div>
								</div>
							</div>

							{/* Column 3: Personality Analysis & Test Analysis */}
							<div className='col-span-3 space-y-6 pt-8'>
								{/* Personality Analysis */}
								<div>
									<h3 className='text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-yellow-400 inline-block'>
										Personality Analysis:
									</h3>
									<div className='space-y-3'>
										{aboutMe?.personalityAnalysis ? (
											<div>
												{formatTextContent(aboutMe.personalityAnalysis)}
											</div>
										) : (
											<div className='text-sm text-gray-500 italic'>
												Complete all tests to get detailed personality analysis.
											</div>
										)}
									</div>
								</div>

								{/* Test Analysis */}
								<div>
									<h3 className='text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-yellow-400 inline-block'>
										Test Analysis:
									</h3>
									<div className='space-y-3'>
										{testScores?.emotional_intelligence && (
											<ProgressBar
												value={testScores.emotional_intelligence}
												max={150}
												label='Emotional Intelligence'
											/>
										)}
										{testScores?.practical_intelligence && (
											<ProgressBar
												value={testScores.practical_intelligence}
												max={100}
												label='Practical Intelligence'
											/>
										)}
										{testScores?.multiple_intelligence && (
											<ProgressBar
												value={testScores.multiple_intelligence}
												max={600}
												label='Multiple Intelligence'
											/>
										)}
										{testScores?.learnability && (
											<ProgressBar
												value={testScores.learnability}
												max={100}
												label='Big Five Personality (IPIP-50)'
											/>
										)}
										{testScores?.stress_management && (
											<ProgressBar
												value={testScores.stress_management}
												max={100}
												label='Stress Management'
											/>
										)}
									</div>
								</div>

								{/* Skills */}
								{profile?.employmentHistory &&
									profile.employmentHistory.length > 0 && (
										<div>
											<h3 className='text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-yellow-400 inline-block'>
												Skills:
											</h3>
											<div className='space-y-3'>
												{profile.employmentHistory
													.flatMap((job) => {
														if (!job.skills || job.skills.length === 0)
															return [];
														// Handle both string and array cases
														const skillsArray = Array.isArray(job.skills)
															? job.skills
															: job.skills
																	.split(/[,\s]+/)
																	.map((s) => s.trim())
																	.filter((s) => s.length > 0);
														return skillsArray;
													})
													.filter(
														(skill, index, array) =>
															skill && array.indexOf(skill) === index,
													)
													.map((skill, index) => (
														<div key={index}>• {skill}</div>
													))}
											</div>
										</div>
									)}
							</div>

							{/* Column 4: Experience */}
							<div className='col-span-2 space-y-6 pt-8 pr-8'>
								{/* Experience Header */}
								<div>
									<h3 className='text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-yellow-400 inline-block'>
										Experience:
									</h3>
								</div>

								{/* Experience Entries */}
								<div className='space-y-6 min-h-[300px]'>
									{profile?.employmentHistory &&
										profile.employmentHistory.length > 0 &&
										renderEmploymentHistory()}
								</div>

								{/* QR Code */}
								<div className='flex justify-start'>
									<QRCodeGenerator userId={id || ''} size={120} />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default PublicPersonaPage;
