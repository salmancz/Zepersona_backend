import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { useGetUserTestScoresQuery } from '@/api/testApiSlice';
import {
	useGetQuestionCategoriesQuery,
	QuestionCategory,
} from '@/api/questionCategoryApiSlice';
import SemiCircleProgressBar from '../elements/SemiCircleProgressBar';
import CategoryTestCard from '../elements/CategoryTestCard';

const CandidateDashboard: React.FC = () => {
	const loggedInUser = useSelector((state: RootState) => state.auth.user);

	// Fetch user test scores from API
	const { data: scoresData, isLoading: scoresLoading } =
		useGetUserTestScoresQuery(loggedInUser?._id || '', {
			skip: !loggedInUser?._id,
		});

	// Fetch question categories from API
	const { data: categoriesData, isLoading: categoriesLoading } =
		useGetQuestionCategoriesQuery({
			page: 1,
			limit: 50, // Get all categories
		});

	const userScores = scoresData?.data;

	// Calculate overall score based on category tests total score vs score
	const overallScore = useMemo(() => {
		if (!userScores?.categoryTests) return 0;

		const categoryTests = userScores.categoryTests;
		const testResults = Object.values(categoryTests);

		if (testResults.length === 0) return 0;

		// Calculate total score and total possible score across all category tests
		const totalScore = testResults.reduce(
			(sum, test) => sum + (test.score || 0),
			0,
		);
		const totalPossibleScore = testResults.reduce(
			(sum, test) => sum + (test.totalScore || 0),
			0,
		);

		if (totalPossibleScore === 0) return 0;

		// Return percentage rounded to nearest integer
		return Math.round((totalScore / totalPossibleScore) * 100);
	}, [userScores]);

	// Map categories to test cards format
	const testCards = useMemo(() => {
		const categoriesResponse = categoriesData?.data as {
			categories?: QuestionCategory[];
		};
		const categories = categoriesResponse?.categories || [];

		return categories.map((category: QuestionCategory) => {
			// Check if the user has completed this category test
			const categoryResult = userScores?.categoryTests?.[category._id];
			const isSubmitted = !!categoryResult;

			// For now, use placeholder values for questions since we don't have this data
			// In a real implementation, you might want to fetch question counts per category
			const defaultQuestionCount = 20;
			const answeredCount = isSubmitted ? defaultQuestionCount : 0; // If submitted, all questions are answered

			return {
				questionsAnswered: answeredCount,
				totalQuestions: defaultQuestionCount,
				description:
					category.description ||
					'Take this assessment to evaluate your skills.',
				type: category.name,
				categoryId: category._id,
				isSubmitted: isSubmitted,
				score: categoryResult?.score || 0,
				totalScore: categoryResult?.totalScore || 0,
			};
		});
	}, [categoriesData, userScores]);

	return (
		<div className='min-h-screen bg-gray-100 p-4 md:p-8'>
			<div className='bg-gray-100 min-h-screen flex flex-col lg:flex-row gap-4 lg:gap-6 font-sans'>
				{/* profile section */}
				<div className='w-full lg:w-1/3 flex flex-col gap-4 lg:gap-6'>
					<div className='bg-white rounded-lg py-6 lg:py-12 px-4 lg:px-6'>
						<div className='bg-primary-yellow h-24 md:h-32 lg:h-36 rounded-lg flex justify-center items-center'>
							<img
								src={loggedInUser?.profilePicUrl || 'https://placehold.co/80'}
								alt='Profile'
								className='rounded-full h-24 w-24 md:h-32 md:w-32 lg:h-36 lg:w-36 border-4 lg:border-8 border-white -mb-12 md:-mb-16 lg:-mb-32'
							/>
						</div>
						<div className='text-center text-lg md:text-xl font-bold mt-8 md:mt-12 lg:mt-20 mb-6 lg:mb-10'>
							<h2 className=''>{loggedInUser?.name}</h2>
						</div>
						<div className='pt-4 lg:pt-7 text-center border-t-2 lg:border-t-4 border-t-primary-yellow'>
							<p className='font-medium text-lg md:text-xl text-[#00000099]'>
								Your Overall Score
							</p>
							<div className='mt-24 flex justify-center'>
								{scoresLoading ? (
									<div className='animate-pulse'>
										<div className='w-24 h-12 md:w-32 md:h-16 bg-gray-200 rounded-full'></div>
									</div>
								) : (
									<SemiCircleProgressBar
										percentage={overallScore}
										word='Good'
									/>
								)}
							</div>
						</div>
						{/* <div className='pt-4 lg:pt-7 text-[#00000099] text-center border-t-2 lg:border-t-4 border-t-primary-yellow'>
							<p className='text-sm md:text-base'>
								Lorem ipsum dolor sit amet consectetur adipisicing elit. Optio,
								ipsam odit reiciendis rem numquam tempore cumque accusantium
								vero ullam mollitia autem natus? Soluta, enim vero magnam
								inventore odit asperiores necessitatibus.
							</p>
						</div> */}
					</div>
				</div>{' '}
				<div className='w-full lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6'>
					{scoresLoading || categoriesLoading ? (
						// Loading skeleton for test cards
						Array.from({ length: 6 }, (_, index) => (
							<div
								key={index}
								className='bg-white rounded-lg p-6 animate-pulse'
							>
								<div className='flex justify-between items-start mb-4'>
									<div className='h-4 bg-gray-200 rounded w-3/4'></div>
									<div className='h-8 w-8 bg-gray-200 rounded-full'></div>
								</div>
								<div className='h-3 bg-gray-200 rounded w-full mb-2'></div>
								<div className='h-3 bg-gray-200 rounded w-2/3 mb-4'></div>
								<div className='h-10 bg-gray-200 rounded w-full'></div>
							</div>
						))
					) : testCards.length > 0 ? (
						testCards.map((card, index) => (
							<CategoryTestCard
								key={index}
								description={card.description}
								type={card.type}
								categoryId={card.categoryId}
								isSubmitted={card.isSubmitted}
								score={card.score}
								totalScore={card.totalScore} // Assuming total score is equal to total questions for simplicity
							/>
						))
					) : (
						// Show message when no categories are available
						<div className='col-span-full flex flex-col items-center justify-center py-12'>
							<div className='text-gray-500 text-lg mb-2'>
								No test categories available
							</div>
							<p className='text-gray-400 text-center'>
								Test categories will appear here once they are created by
								administrators.
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default CandidateDashboard;
