import express from 'express';
import { SuccessResponse } from '../../core/ApiResponse';
import { ProtectedRequest } from '../../types/app-request';
import { BadRequestError, NoDataError } from '../../core/ApiError';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import asyncHandler from '../../helpers/asyncHandler';
import authentication from '../../auth/authentication';
import TestResultRepo from '../../database/TestResult/repo';
import UserRepo from '../../database/User/repo';
import { Types } from 'mongoose';
import TestService from './service';
import * as QuestionRepo from '../../database/Question/repo';

const router = express.Router();

/*-------------------------------------------------------------------------*/
router.use(authentication);
/*-------------------------------------------------------------------------*/

// Submit test results
router.post(
	'/submit',
	validator(schema.submitTest, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { testId, score, interpretation, responses, completedAt } = req.body;
		const { _id: userId } = req.user;

		// Verify that the user exists
		const userExists = await UserRepo.exists(new Types.ObjectId(userId));

		if (!userExists) {
			throw new BadRequestError('User not found');
		}

		// Use the test service to validate and create the test result
		const savedResult = await TestService.submitTest({
			testId,
			userId: new Types.ObjectId(userId),
			score,
			interpretation,
			responses,
			completedAt: new Date(completedAt),
		});

		return new SuccessResponse('Test result submitted successfully', {
			id: savedResult._id,
			testId: savedResult.testId,
			score: savedResult.score,
			interpretation: savedResult.interpretation,
			completedAt: savedResult.completedAt,
		}).send(res);
	}),
);

// Submit category test results
router.post(
	'/submit-category',
	validator(schema.submitCategoryTest, ValidationSource.BODY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { categoryId, responses } = req.body;
		const { _id: userId } = req.user;

		// Verify that the user exists
		const userExists = await UserRepo.exists(new Types.ObjectId(userId));
		if (!userExists) {
			throw new BadRequestError('User not found');
		}

		// Get all questions for this category to verify correctness
		const categoryObjectId = new Types.ObjectId(categoryId);
		const questionsData = await QuestionRepo.getQuestionsByCategory({
			categoryId: categoryObjectId,
			limit: 1000, // Large limit to get all questions
		});

		// Create a map of question ID to question details for quick lookup
		const questionMap = new Map();
		questionsData.questions.forEach((q) => {
			// Store the whole question to access both correct answer and points
			questionMap.set(q._id.toString(), {
				correctOption: q.options?.find((opt) => opt.isCorrect)?.value,
				points: q.points || 1, // Default to 1 point if not specified
				question: q.question, // Store question text for reference
			});
		});

		// Calculate score based on correct answers and points
		let correctAnswers = 0;
		let totalScore = 0;
		let maxPossibleScore = 0;
		const totalQuestions = responses.length;

		const processedResponses = responses.map((r: any) => {
			const questionId = r.questionId;
			const userAnswer = r.answer;
			const questionDetails = questionMap.get(questionId);

			if (!questionDetails) {
				return {
					questionId,
					response: userAnswer,
					isCorrect: false,
					points: 0,
					questionText: 'Unknown question',
				};
			}

			const correctAnswer = questionDetails.correctOption;
			const points = questionDetails.points;
			maxPossibleScore += points;

			// Check if answer is correct (case insensitive for strings)
			let isCorrect = false;
			if (typeof userAnswer === 'string' && typeof correctAnswer === 'string') {
				isCorrect = userAnswer.toLowerCase() === correctAnswer.toLowerCase();
			} else {
				isCorrect = userAnswer === correctAnswer;
			}

			if (isCorrect) {
				correctAnswers++;
				totalScore += points;
			}

			return {
				questionId,
				response: userAnswer,
				isCorrect,
				points: isCorrect ? points : 0,
				questionText: questionDetails.question,
			};
		});

		const scorePercentage = Math.round((totalScore / maxPossibleScore) * 100);

		// Prepare the test result for category-based test
		const testResult = {
			testId: 'category_test' as any, // Use the new category test type
			userId: new Types.ObjectId(userId),
			categoryId: categoryObjectId,
			score: totalScore,
			totalScore: maxPossibleScore,
			interpretation: `Scored ${scorePercentage}% (${correctAnswers}/${totalQuestions})`,
			responses: processedResponses,
			completedAt: new Date(),
			totalQuestions,
			correctAnswers,
		};

		// Upsert the test result (update if exists, create if not)
		const savedResult = await TestResultRepo.upsert(testResult as any);

		return new SuccessResponse(`Category test result successfully`, {
			id: savedResult._id,
			categoryId: savedResult.categoryId,
			score: savedResult.score,
			interpretation: savedResult.interpretation,
			correctAnswers,
			totalQuestions,
			scorePercentage,
			maxPossibleScore,
			completedAt: savedResult.completedAt,
		}).send(res);
	}),
);

// Get test results for a specific user
router.get(
	'/user/:userId',
	validator(schema.getUserTests, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { userId } = req.params;
		const { testId } = req.query;

		const userObjectId = new Types.ObjectId(userId);

		let results;
		if (testId) {
			results = await TestResultRepo.findByUserIdAndTestId(
				userObjectId,
				testId as string,
			);
		} else {
			results = await TestResultRepo.findByUserId(userObjectId);
		}

		return new SuccessResponse(
			'Test results retrieved successfully',
			results,
		).send(res);
	}),
);

// Get all test results with pagination and optional filters
router.get(
	'/results',
	validator(schema.getTestResults, ValidationSource.QUERY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { page, limit, testId, userId } = req.query;

		const filters: any = {};
		if (testId) filters.testId = testId;
		if (userId) filters.userId = new Types.ObjectId(userId as string);

		const results = await TestResultRepo.findWithPagination(
			parseInt(page as string) || 1,
			parseInt(limit as string) || 10,
			filters,
		);

		const total = await TestResultRepo.countDocuments(filters);

		const pagination = {
			page: parseInt(page as string) || 1,
			limit: parseInt(limit as string) || 10,
			total,
			pages: Math.ceil(total / (parseInt(limit as string) || 10)),
		};

		return new SuccessResponse('Test results retrieved successfully', {
			results,
			pagination,
		}).send(res);
	}),
);

// Get user scores aggregated by test type
router.get(
	'/scores/:userId',
	validator(schema.getUserScores, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { userId } = req.params;

		const userObjectId = new Types.ObjectId(userId);

		// Verify that the user exists
		const userExists = await UserRepo.exists(userObjectId);

		if (!userExists) {
			throw new BadRequestError('User not found');
		}

		const userScores = await TestResultRepo.getUserScores(userObjectId);

		return new SuccessResponse(
			'User scores retrieved successfully',
			userScores,
		).send(res);
	}),
);

// Get specific test result by ID
router.get(
	'/:resultId',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { resultId } = req.params;

		if (!Types.ObjectId.isValid(resultId)) {
			throw new BadRequestError('Invalid result ID');
		}

		const result = await TestResultRepo.findById(new Types.ObjectId(resultId));

		if (!result) {
			throw new NoDataError('Test result not found');
		}

		return new SuccessResponse(
			'Test result retrieved successfully',
			result,
		).send(res);
	}),
);

// Get latest test result for a user and specific test
router.get(
	'/user/:userId/latest/:testId',
	validator(schema.getUserTests, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { userId, testId } = req.params;

		const userObjectId = new Types.ObjectId(userId);

		const result = await TestResultRepo.findLatestByUserAndTestId(
			userObjectId,
			testId,
		);

		if (!result) {
			throw new NoDataError('No test result found for this user and test type');
		}

		return new SuccessResponse(
			'Latest test result retrieved successfully',
			result,
		).send(res);
	}),
);

// Get test history for a user (all tests or specific test type)
router.get(
	'/user/:userId/history',
	validator(schema.getUserTests, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { userId } = req.params;
		const { testId } = req.query;

		const userObjectId = new Types.ObjectId(userId);

		const history = await TestResultRepo.findUserTestHistory(
			userObjectId,
			testId as string,
		);

		return new SuccessResponse('Test history retrieved successfully', {
			userId,
			testId: testId || 'all',
			history,
			totalTests: history.length,
		}).send(res);
	}),
);

// Get test statistics (for admin/analytics)
router.get(
	'/statistics',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { testId } = req.query;

		const statistics = await TestResultRepo.getTestStatistics(testId as string);

		return new SuccessResponse('Test statistics retrieved successfully', {
			testId: testId || 'all',
			statistics,
		}).send(res);
	}),
);

// Get user progress across all tests
router.get(
	'/progress/:userId',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { userId } = req.params;

		if (!Types.ObjectId.isValid(userId)) {
			throw new BadRequestError('Invalid user ID');
		}

		const userObjectId = new Types.ObjectId(userId);

		// Verify that the user exists
		const userExists = await UserRepo.exists(userObjectId);

		if (!userExists) {
			throw new BadRequestError('User not found');
		}

		const progress = await TestService.getUserProgress(userObjectId);

		return new SuccessResponse(
			'User progress retrieved successfully',
			progress,
		).send(res);
	}),
);

// Get test analytics (admin endpoint)
router.get(
	'/analytics',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { testId } = req.query;

		const analytics = await TestService.getTestAnalytics(testId as any);

		return new SuccessResponse('Test analytics retrieved successfully', {
			testId: testId || 'all',
			analytics,
		}).send(res);
	}),
);

// Generate interpretation for a score (helper endpoint)
router.post(
	'/interpret',
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { testId, score } = req.body;

		if (!testId || score === undefined) {
			throw new BadRequestError('testId and score are required');
		}

		const interpretation = TestService.generateInterpretation(testId, score);

		return new SuccessResponse('Interpretation generated successfully', {
			testId,
			score,
			interpretation,
		}).send(res);
	}),
);

// Get About Me summary for a user
router.get(
	'/about-me/:userId',
	validator(schema.getUserTests, ValidationSource.PARAM),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { userId } = req.params;

		const userObjectId = new Types.ObjectId(userId);

		// Verify that the user exists
		const userExists = await UserRepo.exists(userObjectId);

		if (!userExists) {
			throw new BadRequestError('User not found');
		}

		const aboutMeSummary = await TestService.checkAndGenerateAboutMe(
			userObjectId,
		);

		if (!aboutMeSummary) {
			throw new NoDataError('User has not completed all required tests yet');
		}

		return new SuccessResponse(
			'About Me summary retrieved successfully',
			aboutMeSummary,
		).send(res);
	}),
);

export default router;
