import TestResult, { TestResultModel } from './model';
import { Types } from 'mongoose';

async function findById(id: Types.ObjectId): Promise<TestResult | null> {
	return TestResultModel.findOne({ _id: id })
		.populate('userId', 'name email')
		.lean<TestResult>()
		.exec();
}

async function findByUserId(userId: Types.ObjectId): Promise<TestResult[]> {
	return TestResultModel.find({ userId })
		.populate('userId', 'name email')
		.sort({ completedAt: -1 })
		.lean<TestResult[]>()
		.exec();
}

async function findByUserIdAndTestId(
	userId: Types.ObjectId,
	testId: string,
): Promise<TestResult[]> {
	return TestResultModel.find({ userId, testId })
		.populate('userId', 'name email')
		.sort({ completedAt: -1 })
		.lean<TestResult[]>()
		.exec();
}

async function findLatestByUserAndTestId(
	userId: Types.ObjectId,
	testId: string,
): Promise<TestResult | null> {
	return TestResultModel.findOne({ userId, testId })
		.populate('userId', 'name email')
		.sort({ completedAt: -1 })
		.lean<TestResult>()
		.exec();
}

async function findUserTestHistory(
	userId: Types.ObjectId,
	testId?: string,
): Promise<TestResult[]> {
	const query: any = { userId };
	if (testId) {
		query.testId = testId;
	}

	return TestResultModel.find(query)
		.populate('userId', 'name email')
		.sort({ testId: 1, completedAt: -1 })
		.lean<TestResult[]>()
		.exec();
}

async function create(testResult: TestResult): Promise<TestResult> {
	const now = new Date();
	testResult.createdAt = now;
	testResult.updatedAt = now;
	const created = await TestResultModel.create(testResult);
	return created.toObject();
}

async function upsert(testResult: TestResult): Promise<TestResult> {
	const now = new Date();

	// Query object to find existing test result
	const query: any = {
		userId: testResult.userId,
		testId: testResult.testId,
	};

	// Add categoryId to query if it exists (for category-based tests)
	if (testResult.categoryId) {
		query.categoryId = testResult.categoryId;
	}

	// Check if a test result already exists for this user and test/category
	const existingResult = await TestResultModel.findOne(query);

	if (existingResult) {
		// Update existing result
		const updateData: any = {
			score: testResult.score,
			totalScore: testResult.totalScore,
			interpretation: testResult.interpretation,
			responses: testResult.responses,
			completedAt: testResult.completedAt,
			updatedAt: now,
		};

		// Add optional fields if they exist
		if (testResult.totalQuestions !== undefined) {
			updateData.totalQuestions = testResult.totalQuestions;
		}
		if (testResult.correctAnswers !== undefined) {
			updateData.correctAnswers = testResult.correctAnswers;
		}

		const updated = await TestResultModel.findOneAndUpdate(
			query,
			{ $set: updateData },
			{ new: true, runValidators: true },
		);

		if (!updated) {
			throw new Error('Failed to update test result');
		}

		return updated.toObject();
	} else {
		// Create new result
		testResult.createdAt = now;
		testResult.updatedAt = now;
		const created = await TestResultModel.create(testResult);
		return created.toObject();
	}
}

async function findAllByTestId(testId: string): Promise<TestResult[]> {
	return TestResultModel.find({ testId })
		.populate('userId', 'name email')
		.sort({ completedAt: -1 })
		.lean<TestResult[]>()
		.exec();
}

async function findWithPagination(
	page: number,
	limit: number,
	filters?: {
		userId?: Types.ObjectId;
		testId?: string;
	},
): Promise<TestResult[]> {
	const query = filters || {};
	return TestResultModel.find(query)
		.populate('userId', 'name email')
		.sort({ completedAt: -1 })
		.skip((page - 1) * limit)
		.limit(limit)
		.lean<TestResult[]>()
		.exec();
}

async function countDocuments(filters?: {
	userId?: Types.ObjectId;
	testId?: string;
}): Promise<number> {
	const query = filters || {};
	return TestResultModel.countDocuments(query);
}

async function getTestStatistics(testId?: string): Promise<{
	totalSubmissions: number;
	averageScore: number;
	uniqueUsers: number;
	testDistribution?: { [key: string]: number };
}> {
	const matchStage = testId ? { $match: { testId } } : { $match: {} };

	const [stats] = await TestResultModel.aggregate([
		matchStage,
		{
			$group: {
				_id: testId ? null : '$testId',
				totalSubmissions: { $sum: 1 },
				averageScore: { $avg: '$score' },
				uniqueUsers: { $addToSet: '$userId' },
			},
		},
		{
			$project: {
				testId: '$_id',
				totalSubmissions: 1,
				averageScore: { $round: ['$averageScore', 2] },
				uniqueUsers: { $size: '$uniqueUsers' },
			},
		},
	]);

	if (!testId) {
		// Get test distribution when no specific test is requested
		const distribution = await TestResultModel.aggregate([
			{
				$group: {
					_id: '$testId',
					count: { $sum: 1 },
				},
			},
		]);

		const testDistribution: { [key: string]: number } = {};
		distribution.forEach((item) => {
			testDistribution[item._id] = item.count;
		});

		return {
			totalSubmissions: stats?.totalSubmissions || 0,
			averageScore: stats?.averageScore || 0,
			uniqueUsers: stats?.uniqueUsers || 0,
			testDistribution,
		};
	}

	return (
		stats || {
			totalSubmissions: 0,
			averageScore: 0,
			uniqueUsers: 0,
		}
	);
}

async function getUserScores(userId: Types.ObjectId): Promise<{
	userId: string;
	practical_intelligence?: number;
	stress_management?: number;
	learnability?: number;
	mbti?: string;
	emotional_intelligence?: number;
	multiple_intelligence?: number;
	swot?: object;
	overallScore?: number;
	categoryTests?: {
		[categoryId: string]: {
			score: number;
			totalScore?: number;
			completedAt: Date;
			categoryId: string;
		};
	};
	// Question progress information
	questionProgress?: {
		practical_intelligence?: {
			answered: number;
			total: number;
			interpretation?: string;
		};
		stress_management?: {
			answered: number;
			total: number;
			interpretation?: string;
		};
		learnability?: { answered: number; total: number; interpretation?: string };
		mbti?: { answered: number; total: number; interpretation?: string };
		emotional_intelligence?: {
			answered: number;
			total: number;
			interpretation?: string;
		};
		multiple_intelligence?: {
			answered: number;
			total: number;
			interpretation?: string;
		};
		swot?: {
			answered: number;
			total: number;
			interpretation?: string;
		};
	};
}> {
	const results = await TestResultModel.aggregate([
		{
			$match: { userId },
		},
		{
			$group: {
				_id: {
					testId: '$testId',
					categoryId: '$categoryId',
				},
				latestScore: { $max: { score: '$score', completedAt: '$completedAt' } },
				latestTotalScore: { $last: '$totalScore' },
				latestInterpretation: { $last: '$interpretation' },
				latestCompletedAt: { $max: '$completedAt' },
				latestResponses: { $last: '$responses' },
				categoryId: { $first: '$categoryId' },
			},
		},
		{
			$replaceRoot: {
				newRoot: {
					testId: '$_id.testId',
					categoryId: '$categoryId',
					score: '$latestScore.score',
					totalScore: '$latestTotalScore',
					interpretation: '$latestInterpretation',
					completedAt: '$latestCompletedAt',
					responses: '$latestResponses',
				},
			},
		},
	]);

	// Total questions for each test type (based on question ranges in frontend)
	const TEST_QUESTION_COUNTS: Record<string, number> = {
		practical_intelligence: 20, // q-1 to q-20
		stress_management: 10, // sm-1 to sm-10
		learnability: 50, // l-1 to l-50 (Big Five Personality Assessment)
		mbti: 70, // mbti-1 to mbti-70
		emotional_intelligence: 40, // eq-1 to eq-40
		multiple_intelligence: 90, // mi-1 to mi-90
		swot: 24, // str_1 to thr_5 (SWOT Analysis: 7+5+6+5 questions)
	};

	// Initialize the response object
	const userScores: {
		userId: string;
		practical_intelligence?: number;
		stress_management?: number;
		learnability?: number;
		mbti?: string;
		emotional_intelligence?: number;
		multiple_intelligence?: number;
		swot?: object;
		overallScore?: number;
		categoryTests?: {
			[categoryId: string]: {
				score: number;
				totalScore?: number;
				completedAt: Date;
				categoryId: string;
			};
		};
		questionProgress?: {
			practical_intelligence?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
			stress_management?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
			learnability?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
			mbti?: { answered: number; total: number; interpretation?: string };
			emotional_intelligence?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
			multiple_intelligence?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
			swot?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
		};
	} = {
		userId: userId.toString(),
		categoryTests: {},
		questionProgress: {},
	};

	// Map test results to specific test types
	for (const result of results) {
		const totalQuestions = TEST_QUESTION_COUNTS[result.testId] || 0;
		const answeredQuestions = result.responses
			? result.responses.filter((r: any) => r !== null).length
			: 0;

		// Handle category tests
		if (result.testId === 'category_test' && result.categoryId) {
			if (!userScores.categoryTests) {
				userScores.categoryTests = {};
			}

			userScores.categoryTests[result.categoryId] = {
				score: result.score,
				totalScore: result.totalScore,
				completedAt: result.completedAt,
				categoryId: result.categoryId,
			};
			continue;
		}

		switch (result.testId) {
			case 'practical_intelligence':
				userScores.practical_intelligence = result.score;
				if (userScores.questionProgress) {
					userScores.questionProgress.practical_intelligence = {
						answered: answeredQuestions,
						total: totalQuestions,
						interpretation: result.interpretation,
					};
				}
				break;
			case 'stress_management':
				userScores.stress_management = result.score;
				if (userScores.questionProgress) {
					userScores.questionProgress.stress_management = {
						answered: answeredQuestions,
						total: totalQuestions,
						interpretation: result.interpretation,
					};
				}
				break;
			case 'learnability':
				userScores.learnability = result.score;
				if (userScores.questionProgress) {
					userScores.questionProgress.learnability = {
						answered: answeredQuestions,
						total: totalQuestions,
						interpretation: result.interpretation,
					};
				}
				break;
			case 'mbti':
				// For MBTI, extract the personality type from the interpretation
				const mbtiMatch = result.interpretation?.match(/You are (.*?)\./);
				userScores.mbti = mbtiMatch ? mbtiMatch[1] : 'Unknown';
				if (userScores.questionProgress) {
					userScores.questionProgress.mbti = {
						answered: answeredQuestions,
						total: totalQuestions,
						interpretation: result.interpretation,
					};
				}
				break;
			case 'emotional_intelligence':
				userScores.emotional_intelligence = result.score;
				if (userScores.questionProgress) {
					userScores.questionProgress.emotional_intelligence = {
						answered: answeredQuestions,
						total: totalQuestions,
						interpretation: result.interpretation,
					};
				}
				break;
			case 'multiple_intelligence':
				userScores.multiple_intelligence = result.score;
				if (userScores.questionProgress) {
					userScores.questionProgress.multiple_intelligence = {
						answered: answeredQuestions,
						total: totalQuestions,
						interpretation: result.interpretation,
					};
				}
				break;
			case 'swot':
				// For SWOT, store the responses as an object instead of a numeric score
				userScores.swot = result.responses || {};
				if (userScores.questionProgress) {
					userScores.questionProgress.swot = {
						answered: answeredQuestions,
						total: totalQuestions,
						interpretation: result.interpretation,
					};
				}
				break;
		}
	}

	// Calculate overall score if we have any scores (exclude MBTI from overall score calculation)
	const scores = [
		userScores.practical_intelligence,
		userScores.stress_management,
		userScores.learnability,
		userScores.emotional_intelligence,
		userScores.multiple_intelligence,
	].filter((score) => score !== undefined) as number[];

	if (scores.length > 0) {
		userScores.overallScore = Math.round(
			scores.reduce((sum, score) => sum + score, 0) / scores.length,
		);
	}

	return userScores;
}

async function findByUserAndCategory(
	userId: Types.ObjectId,
	categoryId: string,
): Promise<TestResult | null> {
	return TestResultModel.findOne({ userId, categoryId })
		.populate('userId', 'name email')
		.lean<TestResult>()
		.exec();
}

export default {
	findById,
	findByUserId,
	findByUserIdAndTestId,
	findLatestByUserAndTestId,
	findUserTestHistory,
	findAllByTestId,
	findWithPagination,
	countDocuments,
	getTestStatistics,
	create,
	upsert,
	getUserScores,
	findByUserAndCategory,
};
