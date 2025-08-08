import { motion } from 'framer-motion';

const PrivacyPolicy = () => {
	return (
		<>
			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.6 }}
			>
				<div className='w-full h-[402px] py-24 bg-white flex-col justify-start items-center gap-16 inline-flex'>
					<div className='h-[210px] px-8 flex-col justify-start items-center gap-8 flex'>
						<div className='self-stretch h-[210px] flex-col justify-start items-center gap-12 flex'>
							<div className='h-[210px] flex-col justify-start items-center gap-6 flex'>
								<div className='self-stretch h-24 flex-col justify-start items-start gap-3 flex'>
									<div className="self-stretch text-center text-blue-700 text-base font-semibold font-['Inter'] leading-normal">
										Current as of 2025
									</div>
									<div className="self-stretch text-center text-gray-900 text-5xl font-semibold font-['Inter'] leading-[60px]">
										Privacy Policy
									</div>
								</div>
								<div className="w-[768px] tablet:w-full mobile:w-full text-center text-slate-600 text-xl font-normal font-['Inter'] leading-[30px]">
									Welcome to the Zorg Portal Privacy Policy. Your privacy is of
									utmost importance to us. This policy outlines the types of
									information we collect from you, how we use it, and the
									measures we take to protect it.
								</div>
							</div>
						</div>
					</div>
				</div>
				<div className='w-full pt-12 pb-24 bg-gray-50 flex-col justify-start items-center gap-16 inline-flex'>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							Information We Collect
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							Personal Information: This includes your name, address, email
							address, telephone number, and other personal details you provide
							when creating an account or ordering products. Health Information:
							As we deal with dental treatments, we may collect sensitive
							health-related information necessary to provide our services.
							Usage Data: We collect data on how you use our portal, including
							access times, pages viewed, and the resources that you access.
						</div>
					</div>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							How We Use Your Information
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							To Provide Services: Your information helps us to fulfill your
							treatment requests and provide personalized support.
							Communication: We use your contact details to communicate with you
							about your account and our services. Improvements: Usage data
							informs us on how to improve our portal's functionality and user
							experience.
						</div>
					</div>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							How We Protect Your Information
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							Security Measures: We implement industry-standard security
							measures to protect your personal and health information from
							unauthorized access or disclosure. Data Retention: We retain your
							information for as long as necessary to provide you with our
							services and as required by law.
						</div>
					</div>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							Your Data Rights
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							Access and Correction: You have the right to access and correct
							your personal information that we hold. Deletion: You may request
							the deletion of your personal data, subject to certain conditions.
							Objection and Restriction: You can object to processing and
							request the restriction of processing of your personal data.
						</div>
					</div>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							Your Data Rights
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							Access and Correction: You have the right to access and correct
							your personal information that we hold. Deletion: You may request
							the deletion of your personal data, subject to certain conditions.
							Objection and Restriction: You can object to processing and
							request the restriction of processing of your personal data.
						</div>
					</div>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							Use of Cookies and Tracking Technologies
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							Cookies: We use cookies to improve your experience on our portal.
							Tracking Technologies: Other tracking technologies may be used for
							analytics and personalized advertising, where applicable. Sharing
							Your Information With Service Providers: We may share your
							information with service providers who assist us in providing our
							services. Legal Requirements: We may disclose your information if
							required by law or to protect our rights.
						</div>
					</div>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							International Transfers
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							{`Cross-Border Data Transfers: Information we collect may be stored
            and processed in any country where we operate. Changes to This
            Policy We may update this privacy policy from time to time. The
            updated version will be indicated by an updated 2022.`}
						</div>
					</div>
					<div className='px-8 flex-col justify-start items-center gap-16 flex'>
						<div className="w-[720px] tablet:w-full mobile:w-full text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
							Contact Us
						</div>
						<div className="w-[720px] tablet:w-full mobile:w-full text-slate-600 text-lg font-normal font-['Inter'] leading-7">
							If you have any questions about this privacy policy, please
							contact us through the information provided on our portal.
						</div>
					</div>
				</div>
			</motion.div>
		</>
	);
};

export default PrivacyPolicy;
