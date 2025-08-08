import { motion } from 'framer-motion';

const TermsandConditions = () => {
	return (
		<>
			<div className='w-full h-[402px] py-24 bg-white flex-col justify-start items-center gap-16 inline-flex'>
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.6 }}
				>
					<div className='h-[210px] px-8 flex-col justify-start items-center gap-8 flex'>
						<div className='self-stretch h-[210px] flex-col justify-start items-center gap-12 flex'>
							<div className='h-[210px] flex-col justify-start items-center gap-6 flex'>
								<div className='self-stretch h-24 flex-col justify-start items-start gap-3 flex'>
									<div className="self-stretch text-center text-blue-700 text-base font-semibold font-['Inter'] leading-normal">
										Current as of 20 Jan 2025
									</div>
									<div className="self-stretch text-center text-gray-900 text-5xl font-semibold font-['Inter'] leading-[60px]">
										Terms and Conditions
									</div>
								</div>
								<div className="w-[768px] text-center text-slate-600 text-xl font-normal font-['Inter'] leading-[30px]">
									Welcome to the Zorg Portal Privacy Policy. Your privacy is of
									utmost importance to us. This policy outlines the types of
									information we collect from you, how we use it, and the
									measures we take to protect it.
								</div>
							</div>
						</div>
					</div>
				</motion.div>
			</div>
			<div className='w-full pt-12 pb-24 bg-gray-50 flex-col justify-start items-center gap-16 inline-flex'>
				<div className='h-[2262px] px-8 flex-col justify-start items-center gap-16 flex'>
					<div className="w-[720px] text-gray-900 text-3xl font-semibold font-['Inter'] leading-[38px]">
						What information do we collect?
					</div>
				</div>
			</div>
		</>
	);
};

export default TermsandConditions;
