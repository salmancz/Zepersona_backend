import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const navigate = useNavigate();

	return (
		<div className='bg-white min-h-screen flex flex-col'>
			{/* Hero Section */}
			<section id='hero' className='relative min-h-screen bg-neutral-100'>
				{/* Header */}
				<div className='absolute w-full z-10 px-4 sm:px-6 pt-8 sm:pt-12'>
					<div className='max-w-6xl mx-auto'>
						<div className='lg:bg-white rounded-lg lg:rounded-full p-1.5 sm:p-2'>
							<nav className='flex items-center px-3 sm:px-6 py-2 sm:py-3 bg-white border rounded-full'>
								{/* Left Side - Logo */}
								<div className='flex-1'>
									<div className='text-black/80 text-lg sm:text-xl md:text-2xl font-bold font-["DM_Sans"]'>
										Zorg Corp
									</div>
								</div>

								{/* Center - Navigation Links */}
								<ul className='hidden md:flex items-center gap-3 lg:gap-5'>
									<li>
										<a
											href='#home'
											className='text-black/80 text-sm md:text-base font-bold font-["DM_Sans"] hover:text-black'
										>
											Home
										</a>
									</li>
									<li>
										<a
											href='#about'
											className='text-black/80 text-sm md:text-base font-bold font-["DM_Sans"] hover:text-black'
										>
											About
										</a>
									</li>
								</ul>

								{/* Right Side - Auth Buttons */}
								<div className='flex-1 flex justify-end'>
									<div className='hidden md:flex items-center gap-3 lg:gap-5'>
										<button
											className='text-black/80 text-sm md:text-base font-bold font-["DM_Sans"] hover:text-black'
											onClick={() => navigate('/login')}
										>
											Sign In
										</button>
										<button
											className='px-3 py-1.5 md:px-4 md:py-2 rounded-[50px] border border-black/10 text-black/80 text-sm md:text-base font-bold font-["DM_Sans"] hover:bg-black/5'
											onClick={() => navigate('/register')}
										>
											Sign Up for Free
										</button>
									</div>
								</div>

								{/* Mobile menu button */}
								<div className='md:hidden'>
									<button
										type='button'
										className='p-2'
										aria-label='Toggle mobile menu'
										onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
									>
										<svg
											className='h-6 w-6'
											xmlns='http://www.w3.org/2000/svg'
											fill='none'
											viewBox='0 0 24 24'
											stroke='currentColor'
										>
											<path
												strokeLinecap='round'
												strokeLinejoin='round'
												strokeWidth='2'
												d='M4 6h16M4 12h16M4 18h16'
											/>
										</svg>
									</button>
								</div>
							</nav>

							{/* Mobile menu */}
							{mobileMenuOpen && (
								<div className='md:hidden px-4 sm:px-6 pb-3 sm:pb-4'>
									<div className='flex flex-col gap-2 sm:gap-3 border-t border-black/10 pt-3 sm:pt-4'>
										<a
											href='#home'
											className='text-black/80 text-sm sm:text-base font-bold font-["DM_Sans"]'
										>
											Home
										</a>
										<a
											href='#about'
											className='text-black/80 text-sm sm:text-base font-bold font-["DM_Sans"]'
										>
											About
										</a>
										<button
											className='text-left text-black/80 text-sm sm:text-base font-bold font-["DM_Sans"]'
											onClick={() => navigate('/login')}
										>
											Sign In
										</button>
										<button
											className='text-left px-3 py-2 sm:px-4 sm:py-2 rounded-[50px] border border-black/10 text-black/80 text-sm sm:text-base font-bold font-["DM_Sans"]'
											onClick={() => navigate('/register')}
										>
											Sign Up for Free
										</button>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>

				{/* Main Hero Content */}
				<div className='flex items-center h-screen justify-center pt-24 sm:pt-28 md:pt-32 px-4 sm:px-6 mt-8 sm:mt-12 md:mt-14 relative'>
					{/* Left Side Floating Cards */}
					<div className='hidden lg:flex flex-col items-end gap-20 absolute left-8 xl:left-60 top-3/4 transform -translate-y-1/2 z-10'>
						<div className='w-52 h-48 p-5 bg-white rounded-[10px] border border-black/10 flex flex-col gap-3 shadow-lg hover:shadow-xl transition-shadow duration-300'>
							<div className='text-black text-base font-medium font-["DM_Sans"]'>
								Success Stories
							</div>
							<div className='w-full h-px bg-slate-200'></div>
							<div className='text-black/60 text-base font-normal font-["DM_Sans"] leading-7'>
								Candidate who got top
								<br />
								hiring
							</div>
							<div className='flex items-center gap-1'>
								<div className='w-7 h-7 rounded-full'></div>
								<div className='w-7 h-7 rounded-full'></div>
								<div className='w-7 h-7 rounded-full'></div>
							</div>
						</div>

						<div className='w-72 h-52 p-5 bg-white rounded-[10px] border border-black/10 flex flex-col gap-4 shadow-lg hover:shadow-xl transition-shadow duration-300'>
							<div className='text-black text-base font-semibold font-["DM_Sans"]'>
								About
							</div>
							<div className='w-full h-px bg-slate-200'></div>
							<div className='text-black/60 text-base font-normal font-["DM_Sans"] leading-tight'>
								Zorg Corp is an online hiring platform that connects top talent
								with job opportunities through performance-based assessments.
							</div>
						</div>
					</div>

					{/* Center Content */}
					<div className='flex flex-col items-center gap-3 sm:gap-4 text-center max-w-4xl mx-auto'>
						<div className='flex flex-col gap-3 sm:gap-4'>
							<div className='text-black/80 text-xs sm:text-sm font-normal font-["DM_Sans"]'>
								Lorem ipsum dolor
							</div>
							<div className='text-black/80 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold font-["DM_Sans"] leading-tight sm:leading-tight md:leading-[58px]'>
								Get your perfect job and start your career at
								<span className='px-3 sm:px-4 md:px-5 ml-2 sm:ml-3 md:ml-5 py-1.5 sm:py-2 md:py-2.5 bg-primary-yellow text-2xl sm:text-3xl md:text-4xl font-medium rounded-full'>
									Zorg Corp
								</span>
							</div>
							<div className='inline-flex justify-center'></div>
						</div>
						<div className='text-black/80 text-sm sm:text-base font-normal font-["DM_Sans"] leading-tight text-center max-w-xs sm:max-w-sm md:max-w-md px-2'>
							Lorem ipsum dolor sit consectetur.
							<br />
							Curabitur nunc facilisi et platea proin nibh
						</div>

						{/* Phone Mockup - Hidden on mobile */}
						<div className='mt-4 sm:mt-6 md:mt-8 relative'>
							<img
								src='/hero-center-phone.png'
								alt='Zorg Corp Mobile App'
								className='h-64 sm:h-80 md:h-96 w-auto object-contain'
							/>
						</div>
					</div>

					{/* Right Side Floating Cards */}
					<div className='hidden lg:flex flex-col gap-20 absolute right-8 xl:right-60 top-3/4 transform -translate-y-1/2 z-10'>
						<div className='w-52 h-48 p-5 bg-white rounded-[10px] border border-black/10 flex flex-col gap-3 shadow-lg hover:shadow-xl transition-shadow duration-300'>
							<div className='text-black text-base font-medium font-["DM_Sans"]'>
								Services
							</div>
							<div className='text-black/60 text-base font-normal font-["DM_Sans"] leading-7'>
								Candidate Evaluation
								<br />
								Smart Hiring Support
							</div>
						</div>

						<div className='w-72 h-52 p-5 bg-white rounded-[10px] border border-black/10 flex flex-col gap-4 shadow-lg hover:shadow-xl transition-shadow duration-300'>
							<div className='text-black text-base font-semibold font-["DM_Sans"]'>
								How does it work?
							</div>
							<div className='text-black/60 text-base font-normal font-["DM_Sans"] leading-tight'>
								Job seekers take online assessments, and internal HRs shortlist
								top performers. External HRs post jobs and hire from the
								pre-qualified candidate pool.
							</div>
						</div>
					</div>
				</div>
			</section>
			{/* About Section */}
			<section id='about' className='py-16 sm:py-20 md:py-24 bg-white'>
				<div className='max-w-6xl mx-auto px-4 sm:px-6'>
					<div className='flex flex-col items-center gap-12 sm:gap-16 md:gap-24'>
						{/* Section Title */}
						<div className='text-center text-black/80 text-3xl sm:text-4xl md:text-5xl font-semibold font-["DM_Sans"] leading-tight md:leading-[58px]'>
							About Us
						</div>

						{/* Content */}
						<div className='grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 md:gap-16 items-center'>
							{/* Left: Illustration */}
							<div className='flex justify-center lg:justify-start'>
								<div className='w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 relative overflow-hidden'>
									<img
										src='/about-us-icon.svg'
										alt='About Us'
										className='w-full h-full object-contain'
									/>
								</div>
							</div>

							{/* Right: Text Content */}
							<div className='flex flex-col justify-center items-start gap-6 sm:gap-8 md:gap-12'>
								<div className='text-black/60 text-lg sm:text-xl md:text-2xl lg:text-3xl font-normal font-["DM_Sans"] leading-relaxed md:leading-10 tracking-wide'>
									Zorg Corp is an online hiring platform that connects skilled
									job seekers with opportunities through performance-based
									tests. Internal HRs shortlist top candidates, while external
									HRs post jobs and hire from the vetted talent pool for faster,
									smarter recruitment.
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			{/* Services Section */}
			<section id='services' className='py-16 sm:py-20 md:py-24 bg-neutral-100'>
				<div className='max-w-6xl mx-auto px-4 sm:px-6'>
					<div className='flex flex-col items-center gap-8 sm:gap-12 md:gap-16'>
						{/* Section Header */}
						<div className='text-center'>
							<div className='text-black/80 text-3xl sm:text-4xl md:text-5xl font-semibold font-["DM_Sans"] leading-tight md:leading-[58px] mb-3 sm:mb-4'>
								Services
							</div>
							<div className='text-black/60 text-lg sm:text-xl md:text-2xl font-normal font-["DM_Sans"] leading-relaxed md:leading-8 px-2'>
								Comprehensive hiring solutions designed to streamline your
								recruitment process
							</div>
						</div>

						{/* Services Grid */}
						<div className='grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 w-full'>
							{/* Online Assessments */}
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col items-start text-center gap-4 sm:gap-6'>
								<div className='w-12 h-12 sm:w-16 sm:h-16'>
									<svg
										width='44'
										height='44'
										viewBox='0 0 44 44'
										fill='none'
										xmlns='http://www.w3.org/2000/svg'
										className='w-full h-full'
									>
										<path
											d='M9.96222 12.4756C16.6444 13.5356 20.6267 15.7536 22 17.0276C23.3733 15.7536 27.3556 13.5356 34.04 12.4756C37.4244 11.9376 39.1178 11.6696 40.5578 12.6996C42 13.7276 42 15.3996 42 18.7437V30.7578C42 33.8159 42 35.3439 41.0756 36.2979C40.1489 37.2519 38.1133 37.5759 34.04 38.2219C30.4067 38.798 27.5733 39.716 25.5222 40.638C23.5022 41.546 22.4933 42 22 42M22 42C21.5067 42 20.4956 41.546 18.4778 40.64C16.4267 39.716 13.5933 38.798 9.96222 38.2199C5.88667 37.5759 3.85111 37.2519 2.92444 36.2979C1.99778 35.3439 2 33.8159 2 30.7578V18.7437C2 15.3996 2 13.7276 3.44222 12.6996C4.88222 11.6696 6.57556 11.9396 9.96 12.4756M22 42V15.9996M14.2222 4.11747C16.5256 2.73344 19.2339 1.99645 22.0034 2.00001C24.7729 2.00357 27.4788 2.74753 29.7778 4.13747M25.6044 8.99954C24.5187 8.4059 23.2735 8.0903 22.0031 8.08677C20.7327 8.08325 19.4853 8.39193 18.3956 8.97953'
											stroke='black'
											stroke-width='4'
											stroke-linecap='round'
											stroke-linejoin='round'
										/>
									</svg>
								</div>
								<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
									Online Assessments
								</div>
								<div className='text-black/60 text-left text-base sm:text-lg font-normal font-["DM_Sans"] leading-relaxed sm:leading-7'>
									Comprehensive skill-based tests to evaluate candidates'
									technical and soft skills effectively
								</div>
							</div>

							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col items-start text-center gap-4 sm:gap-6'>
								<div className='w-12 h-12 sm:w-16 sm:h-16'>
									<svg
										width='40'
										height='40'
										viewBox='0 0 40 40'
										fill='none'
										xmlns='http://www.w3.org/2000/svg'
										className='w-full h-full'
									>
										<path
											fill-rule='evenodd'
											clip-rule='evenodd'
											d='M12.8571 2.85714C12.8571 2.09938 12.5561 1.37266 12.0203 0.836838C11.4845 0.30102 10.7578 0 10 0C9.24224 0 8.51551 0.30102 7.97969 0.836838C7.44388 1.37266 7.14286 2.09938 7.14286 2.85714V7.14286H2.85714C2.09938 7.14286 1.37266 7.44388 0.836838 7.97969C0.30102 8.51551 0 9.24224 0 10C0 10.7578 0.30102 11.4845 0.836838 12.0203C1.37266 12.5561 2.09938 12.8571 2.85714 12.8571H7.14286V25.7143C7.14286 26.6523 7.32761 27.5811 7.68657 28.4477C8.04554 29.3144 8.57168 30.1018 9.23495 30.765C10.5745 32.1046 12.3913 32.8571 14.2857 32.8571H27.1429V37.1429C27.1429 37.9006 27.4439 38.6273 27.9797 39.1632C28.5155 39.699 29.2422 40 30 40C30.7578 40 31.4845 39.699 32.0203 39.1632C32.5561 38.6273 32.8571 37.9006 32.8571 37.1429V32.8571H37.1429C37.9006 32.8571 38.6273 32.5561 39.1632 32.0203C39.699 31.4845 40 30.7578 40 30C40 29.2422 39.699 28.5155 39.1632 27.9797C38.6273 27.4439 37.9006 27.1429 37.1429 27.1429H14.2857C13.9068 27.1429 13.5435 26.9923 13.2756 26.7244C13.0077 26.4565 12.8571 26.0932 12.8571 25.7143V2.85714ZM17.1429 10C17.1429 9.24224 17.4439 8.51551 17.9797 7.97969C18.5155 7.44388 19.2422 7.14286 20 7.14286H25.7143C26.6523 7.14286 27.5811 7.32761 28.4477 7.68657C29.3144 8.04554 30.1018 8.57168 30.765 9.23495C31.4283 9.89823 31.9545 10.6857 32.3134 11.5523C32.6724 12.4189 32.8571 13.3477 32.8571 14.2857V20C32.8571 20.7578 32.5561 21.4845 32.0203 22.0203C31.4845 22.5561 30.7578 22.8571 30 22.8571C29.2422 22.8571 28.5155 22.5561 27.9797 22.0203C27.4439 21.4845 27.1429 20.7578 27.1429 20V14.2857C27.1429 13.9068 26.9923 13.5435 26.7244 13.2756C26.4565 13.0077 26.0932 12.8571 25.7143 12.8571H20C19.2422 12.8571 18.5155 12.5561 17.9797 12.0203C17.4439 11.4845 17.1429 10.7578 17.1429 10Z'
											fill='black'
										/>
									</svg>
								</div>
								<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
									Candidate Shortlisting
								</div>
								<div className='text-black/60 text-left text-base sm:text-lg font-normal font-["DM_Sans"] leading-relaxed sm:leading-7'>
									Internal HRs curate a list of qualified candidates based on
									test results.
								</div>
							</div>

							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col items-start text-center gap-4 sm:gap-6'>
								<div className='w-12 h-12 sm:w-16 sm:h-16'>
									<svg
										width='32'
										height='40'
										viewBox='0 0 32 40'
										fill='none'
										xmlns='http://www.w3.org/2000/svg'
										className='w-full h-full'
									>
										<path
											d='M21.9992 37.506C22.0792 38.1726 21.8792 38.8836 21.4192 39.3502C21.2342 39.5562 21.0145 39.7196 20.7726 39.8311C20.5307 39.9426 20.2713 40 20.0094 40C19.7475 40 19.4882 39.9426 19.2463 39.8311C19.0044 39.7196 18.7846 39.5562 18.5996 39.3502L10.5807 30.4403C10.3628 30.2033 10.197 29.9136 10.0964 29.5937C9.99584 29.2738 9.96312 28.9324 10.0008 28.5961V17.2199L0.422157 3.59951C0.0974182 3.13631 -0.0491103 2.54912 0.0145891 1.96624C0.0782885 1.38337 0.347037 0.85221 0.76211 0.488823C1.14206 0.177754 1.562 0 2.00194 0H29.9981C30.438 0 30.8579 0.177754 31.2379 0.488823C31.653 0.85221 31.9217 1.38337 31.9854 1.96624C32.0491 2.54912 31.9026 3.13631 31.5778 3.59951L21.9992 17.2199V37.506ZM6.08137 4.44384L14.0003 15.6868V27.9518L17.9997 32.3956V15.6645L25.9186 4.44384H6.08137Z'
											fill='black'
										/>
									</svg>
								</div>
								<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
									Job Posting & Filtering
								</div>
								<div className='text-black/60 text-left text-base sm:text-lg font-normal font-["DM_Sans"] leading-relaxed sm:leading-7'>
									External HRs post jobs and hire from a pre-vetted talent pool.
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			{/* How does it work Section */}
			<section id='how-it-works' className='py-16 sm:py-20 md:py-24 bg-white'>
				<div className='max-w-6xl mx-auto px-4 sm:px-6'>
					<div className='flex flex-col items-center gap-8 sm:gap-12 md:gap-16'>
						{/* Section Header */}
						<div className='text-center'>
							<div className='text-black/80 text-3xl sm:text-4xl md:text-5xl font-semibold font-["DM_Sans"] leading-tight md:leading-[58px] mb-4 sm:mb-6'>
								How does it work?
							</div>
							<div className='text-black/60 text-lg sm:text-xl md:text-2xl font-normal font-["DM_Sans"] leading-relaxed md:leading-8 px-2'>
								Simple, efficient process that connects talent with
								opportunities
							</div>
						</div>

						{/* Process Grid */}
						<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 w-full'>
							{/* Step 1: Sign up */}
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Sign up
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Candidates and HRs create their profiles to get started on the
									platform.
								</div>
							</div>

							{/* Step 2: Take Assessments */}
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Take Assessments
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Job seekers complete role-specific online tests to showcase
									their skills.
								</div>
							</div>

							{/* step 3: Evaluation by Internal HR */}
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Evaluation by Internal HR
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Internal HRs review test results and shortlist top-performing
									candidates.
								</div>
							</div>

							{/* Step 4: Create Candidate Pool */}
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Create Candidate Pool
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									A vetted list of qualified candidates is compiled for hiring
									purposes.
								</div>
							</div>

							{/* Step 5: Job Posting by External HR */}
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Job Posting by External HR
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									External HRs post job openings based on specific skill or role
									needs.
								</div>
							</div>

							{/* Step 6: Smart Hiring */}
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Smart Hiring
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Perfect matches are made between qualified candidates and job
									opportunities for efficient hiring
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			{/* Why choose us */}
			<section id='why-choose-us' className='py-16 sm:py-20 md:py-24 bg-white'>
				<div className='max-w-6xl mx-auto px-4 sm:px-6'>
					<div className='flex flex-col items-center gap-8 sm:gap-12 md:gap-16'>
						{/* Section Header */}
						<div className='text-center'>
							<div className='text-black/80 text-3xl sm:text-4xl md:text-5xl font-semibold font-["DM_Sans"] leading-tight md:leading-[58px] mb-4 sm:mb-6'>
								Why Choose Us
							</div>
							<div className='text-black/60 text-lg sm:text-xl md:text-2xl font-normal font-["DM_Sans"] leading-relaxed md:leading-8 px-2'>
								Zorg Corp offers a faster, smarter, and skill-driven hiring
								experience through a unique dual-HR workflow and pre-vetted
								talent pool.
							</div>
						</div>

						{/* Process Grid */}
						<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 w-full'>
							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Performance-Based Hiring
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Shortlists candidates based on real skills through online
									assessments.
								</div>
							</div>

							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Faster Selection Process
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Reduces time-to-hire with automated evaluations and
									pre-screening.
								</div>
							</div>

							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Pre-Vetted Talent Pool
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Provides access to candidates already evaluated by internal
									HR.
								</div>
							</div>

							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										Dual HR Workflow
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Enables internal and external HRs to collaborate for smarter
									hiring.
								</div>
							</div>

							<div className='border rounded-[20px] p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								<div className='flex items-center gap-4'>
									<div className='text-black/80 text-xl sm:text-2xl font-semibold font-["DM_Sans"]'>
										All-in-One Platform{' '}
									</div>
								</div>
								<div className='text-black/60 text-lg sm:text-xl font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Manages assessments, shortlisting, and hiring in one seamless
									system.
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			{/* Success Stories Section */}
			<section id='success-stories' className='py-16 sm:py-20 md:py-24'>
				<div className='max-w-6xl mx-auto px-4 sm:px-6'>
					<div className='flex flex-col items-center gap-8 sm:gap-12 md:gap-16'>
						{/* Section Header */}
						<div className='text-center'>
							<div className='text-black/80 text-3xl sm:text-4xl md:text-5xl font-semibold font-["DM_Sans"] leading-tight md:leading-[58px] mb-4 sm:mb-6'>
								Success Stories
							</div>
							<div className='text-black/60 text-lg sm:text-xl md:text-2xl font-normal font-["DM_Sans"] leading-relaxed md:leading-8 px-2'>
								Real stories from candidates and HRs who found success through
								Zorg Corp's efficient
								<br className='hidden sm:block' />
								and reliable hiring process.
							</div>
						</div>

						{/* Success Stories Grid */}
						<div className='grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 w-full'>
							{/* Story 1 */}
							<div className='bg-neutral-100 rounded-2xl border p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								{/* Profile Header */}
								<div className='flex items-center gap-3 sm:gap-4'>
									<div className='w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center'>
										<div className='w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-black font-bold text-base sm:text-lg font-["DM_Sans"]'>
											SA
										</div>
									</div>
									<div className='flex flex-col'>
										<div className='text-black/80 text-base sm:text-lg font-semibold font-["DM_Sans"]'>
											Salman Ansari
										</div>
										<div className='text-black/60 text-xs sm:text-sm font-normal font-["DM_Sans"]'>
											Performance Lead
										</div>
									</div>
								</div>

								{/* Job Details */}
								<div className='grid grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm'>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Company
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Cognizant
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Package
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											7 - 8 LPA
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Job Title
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Developer
										</div>
									</div>
								</div>

								<div className='grid grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm'>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Location
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Bangalore
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Seniority
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Executive
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Company Type
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Service Based
										</div>
									</div>
								</div>

								{/* Testimonial */}
								<div className='text-black/60 text-xs sm:text-sm font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Thanks to Zorg Corp, I landed a role at Cognizant with a
									package of 7.5 LPA! The assessment process was smooth, and it
									really helped highlight my skills beyond just a resume. I was
									shortlisted quickly, and the internal HR team guided me
									throughout. I'm truly grateful for how efficient and
									transparent the platform is — Zorg Corp made my job search
									stress-free and successful.
								</div>
							</div>

							{/* Story 2 */}
							<div className='bg-neutral-100 rounded-2xl border p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								{/* Profile Header */}
								<div className='flex items-center gap-3 sm:gap-4'>
									<div className='w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center'>
										<div className='w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-black font-bold text-base sm:text-lg font-["DM_Sans"]'>
											SA
										</div>
									</div>
									<div className='flex flex-col'>
										<div className='text-black/80 text-base sm:text-lg font-semibold font-["DM_Sans"]'>
											Salman Ansari
										</div>
										<div className='text-black/60 text-xs sm:text-sm font-normal font-["DM_Sans"]'>
											Performance Lead
										</div>
									</div>
								</div>

								{/* Job Details */}
								<div className='grid grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm'>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Company
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Cognizant
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Package
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											7 - 8 LPA
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Job Title
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Developer
										</div>
									</div>
								</div>

								<div className='grid grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm'>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Location
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Bangalore
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Seniority
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Executive
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Company Type
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Service Based
										</div>
									</div>
								</div>

								{/* Testimonial */}
								<div className='text-black/60 text-xs sm:text-sm font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Thanks to Zorg Corp, I landed a role at Cognizant with a
									package of 7.5 LPA! The assessment process was smooth, and it
									really helped highlight my skills beyond just a resume. I was
									shortlisted quickly, and the internal HR team guided me
									throughout. I'm truly grateful for how efficient and
									transparent the platform is — Zorg Corp made my job search
									stress-free and successful.
								</div>
							</div>

							{/* Story 3 */}
							<div className='bg-neutral-100 rounded-2xl border p-6 sm:p-8 flex flex-col gap-4 sm:gap-6'>
								{/* Profile Header */}
								<div className='flex items-center gap-3 sm:gap-4'>
									<div className='w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center'>
										<div className='w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-black font-bold text-base sm:text-lg font-["DM_Sans"]'>
											SA
										</div>
									</div>
									<div className='flex flex-col'>
										<div className='text-black/80 text-base sm:text-lg font-semibold font-["DM_Sans"]'>
											Salman Ansari
										</div>
										<div className='text-black/60 text-xs sm:text-sm font-normal font-["DM_Sans"]'>
											Performance Lead
										</div>
									</div>
								</div>

								{/* Job Details */}
								<div className='grid grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm'>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Company
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Cognizant
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Package
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											7 - 8 LPA
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Job Title
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Developer
										</div>
									</div>
								</div>

								<div className='grid grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm'>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Location
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Bangalore
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Seniority
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Executive
										</div>
									</div>
									<div className='flex flex-col gap-1'>
										<div className='text-black/60 font-normal font-["DM_Sans"]'>
											Company Type
										</div>
										<div className='text-black/80 font-semibold font-["DM_Sans"]'>
											Service Based
										</div>
									</div>
								</div>

								{/* Testimonial */}
								<div className='text-black/60 text-xs sm:text-sm font-normal font-["DM_Sans"] leading-relaxed sm:leading-6'>
									Thanks to Zorg Corp, I landed a role at Cognizant with a
									package of 7.5 LPA! The assessment process was smooth, and it
									really helped highlight my skills beyond just a resume. I was
									shortlisted quickly, and the internal HR team guided me
									throughout. I'm truly grateful for how efficient and
									transparent the platform is — Zorg Corp made my job search
									stress-free and successful.
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			{/* CTA Section */}
			<section id='cta' className='py-16 sm:py-20 md:py-24 bg-white'>
				<div className='max-w-4xl mx-auto px-4 sm:px-6'>
					<div className='flex flex-col items-center gap-8 sm:gap-10 md:gap-12 text-center'>
						{/* Section Header */}
						<div className='flex flex-col gap-3 sm:gap-4'>
							<div className='text-black/80 text-3xl sm:text-4xl md:text-5xl font-semibold font-["DM_Sans"] leading-tight md:leading-[58px]'>
								Ready to Transform Your Hiring?
							</div>
							<div className='text-black/60 text-lg sm:text-xl md:text-2xl font-normal font-["DM_Sans"] leading-relaxed md:leading-8 px-2'>
								Join thousands using skill-based hiring.
							</div>
						</div>

						{/* CTA Button */}
						<button
							className='px-6 sm:px-8 py-3 sm:py-4 bg-primary-yellow rounded-md cursor-pointer hover:bg-primary-yellow/90 transition-colors'
							onClick={() => navigate('/register')}
						>
							<div className='text-black text-lg sm:text-xl font-semibold font-["DM_Sans"]'>
								Start your Test
							</div>
						</button>
					</div>
				</div>
			</section>
			{/* Footer */}
			<footer className='bg-yellow-300 py-12 sm:py-14 md:py-16 mx-4 sm:mx-8 md:mx-11 mb-8 sm:mb-12 md:mb-16 rounded-lg'>
				<div className='max-w-6xl mx-auto px-4 sm:px-6'>
					<div className='grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-start'>
						{/* Left Side - Company Info */}
						<div className='flex flex-col gap-6 sm:gap-8'>
							{/* Logo and Title */}
							<div className='flex items-baseline gap-3 sm:gap-4'>
								<div className='text-black text-3xl sm:text-4xl md:text-5xl font-bold font-["DM_Sans"]'>
									Z
								</div>
								<div className='text-black text-2xl sm:text-3xl font-semibold font-["DM_Sans"]'>
									Zorg Corp
								</div>
							</div>

							{/* Description */}
							<div className='flex flex-col gap-4 sm:gap-6'>
								<div className='text-black/80 text-base sm:text-lg font-normal font-["DM_Sans"] leading-relaxed sm:leading-7 max-w-lg'>
									Zorg Corp is an online hiring platform that connects skilled
									job seekers with opportunities through performance-based
									tests.
								</div>
								<div className='text-black/80 text-base sm:text-lg font-normal font-["DM_Sans"] leading-relaxed sm:leading-7 max-w-lg'>
									Internal HRs shortlist top candidates, while external HRs post
									jobs and hire from the vetted talent pool for faster, smarter
									recruitment.
								</div>
							</div>

							{/* Join Now Button */}
							<button
								className='w-fit px-6 sm:px-8 py-2.5 sm:py-3 bg-black rounded-[10px] hover:bg-black/80 transition-colors cursor-pointer'
								onClick={() => navigate('/register')}
							>
								<div className='text-white text-base sm:text-lg font-semibold font-["DM_Sans"]'>
									Join Now
								</div>
							</button>
						</div>

						{/* Right Side - Contact Info */}
						<div className='flex flex-col gap-6 sm:gap-8 lg:items-end'>
							{/* Company Name */}
							<div className='text-black/80 text-xl sm:text-2xl font-medium font-["DM_Sans"]'>
								Zorg Corp
							</div>

							{/* Contact Details */}
							<div className='flex flex-col gap-3 sm:gap-4 lg:items-end'>
								{/* Phone */}
								<div className='flex items-center gap-2 sm:gap-3'>
									<svg
										className='w-4 h-4 sm:w-5 sm:h-5 text-black/80'
										fill='currentColor'
										viewBox='0 0 24 24'
									>
										<path d='M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z' />
									</svg>
									<div className='text-black/80 text-base sm:text-lg font-normal font-["DM_Sans"]'>
										640-647-8273
									</div>
								</div>

								{/* Email */}
								<div className='flex items-center gap-2 sm:gap-3'>
									<svg
										className='w-4 h-4 sm:w-5 sm:h-5 text-black/80'
										fill='currentColor'
										viewBox='0 0 24 24'
									>
										<path d='M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z' />
									</svg>
									<div className='text-black/80 text-base sm:text-lg font-normal font-["DM_Sans"]'>
										info@zorgcorp.com
									</div>
								</div>
							</div>

							{/* Social Media Icons */}
							<div className='flex items-center gap-3 sm:gap-4'>
								<a
									href='#'
									className='w-8 h-8 sm:w-10 sm:h-10 bg-black rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors'
									aria-label='Twitter'
								>
									<svg
										className='w-4 h-4 sm:w-5 sm:h-5'
										fill='currentColor'
										viewBox='0 0 24 24'
									>
										<path d='M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84' />
									</svg>
								</a>
								<a
									href='#'
									className='w-8 h-8 sm:w-10 sm:h-10 bg-black rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors'
									aria-label='Facebook'
								>
									<svg
										className='w-4 h-4 sm:w-5 sm:h-5'
										fill='currentColor'
										viewBox='0 0 24 24'
									>
										<path
											fillRule='evenodd'
											d='M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z'
											clipRule='evenodd'
										/>
									</svg>
								</a>
								<a
									href='#'
									className='w-8 h-8 sm:w-10 sm:h-10 bg-black rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors'
									aria-label='Instagram'
								>
									<svg
										className='w-4 h-4 sm:w-5 sm:h-5'
										fill='currentColor'
										viewBox='0 0 24 24'
									>
										<path
											fillRule='evenodd'
											d='M12.017 0C8.396 0 7.955.01 6.729.048 2.695.26.26 2.695.048 6.729.01 7.955 0 8.396 0 12.017c0 3.624.01 4.065.048 5.291.212 4.034 2.647 6.469 6.681 6.681 1.226.038 1.667.048 5.291.048 3.624 0 4.065-.01 5.291-.048 4.034-.212 6.469-2.647 6.681-6.681.038-1.226.048-1.667.048-5.291 0-3.624-.01-4.065-.048-5.291C23.78 2.695 21.345.26 17.311.048 16.085.01 15.644 0 12.017 0zm0 2.169c3.564 0 3.986.01 5.39.048 3.012.138 4.616 1.742 4.754 4.754.038 1.404.048 1.826.048 5.39 0 3.564-.01 3.986-.048 5.39-.138 3.012-1.742 4.616-4.754 4.754-1.404.038-1.826.048-5.39.048-3.564 0-3.986-.01-5.39-.048-3.012-.138-4.616-1.742-4.754-4.754-.038-1.404-.048-1.826-.048-5.39 0-3.564.01-3.986.048-5.39.138-3.012 1.742-4.616 4.754-4.754 1.404-.038 1.826-.048 5.39-.048zM5.838 12.017a6.179 6.179 0 1112.358 0 6.179 6.179 0 01-12.358 0zM12.017 16a3.983 3.983 0 110-7.966 3.983 3.983 0 010 7.966zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z'
											clipRule='evenodd'
										/>
									</svg>
								</a>
							</div>
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
};

export default LandingPage;
