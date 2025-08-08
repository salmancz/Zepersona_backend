import { Types } from 'mongoose';
import TestResult, { TestType } from '../../database/TestResult/model';
import TestResultRepo from '../../database/TestResult/repo';
import AboutMeRepo from '../../database/AboutMe/repo';
import UserRepo from '../../database/User/repo';
import AIService from '../../services/aiService';
import {
	getTestConfig,
	validateTestScore,
	getInterpretationTemplate,
} from './config';
import { BadRequestError } from '../../core/ApiError';
import Logger from '../../core/Logger';

export interface TestSubmissionData {
	testId: TestType;
	userId: Types.ObjectId;
	score: number;
	interpretation: string;
	responses: Array<{
		questionId: string;
		response: string | number;
	} | null>;
	completedAt: Date;
}

export interface TestAnalytics {
	testId: TestType;
	totalSubmissions: number;
	averageScore: number;
	scoreDistribution: {
		excellent: number;
		good: number;
		average: number;
		needsImprovement: number;
	};
	completionRate: number;
	averageCompletionTime?: number;
}

class TestService {
	/**
	 * Validates and processes a test submission
	 */
	async submitTest(data: TestSubmissionData): Promise<TestResult> {
		const config = getTestConfig(data.testId);

		// Validate score range
		if (!validateTestScore(data.testId, data.score)) {
			throw new BadRequestError(
				`Score must be between ${config.scoreRange.min} and ${config.scoreRange.max} for ${config.name}`,
			);
		}

		// Validate response format
		this.validateResponses(data.testId, data.responses);

		// Create the test result
		const testResult: TestResult = {
			testId: data.testId,
			userId: data.userId,
			score: data.score,
			interpretation: data.interpretation,
			responses: data.responses,
			completedAt: data.completedAt,
		} as TestResult;

		return await TestResultRepo.upsert(testResult);
	}

	/**
	 * Validates responses based on test configuration
	 */
	private validateResponses(
		testId: TestType,
		responses: Array<{ questionId: string; response: string | number } | null>,
	): void {
		const config = getTestConfig(testId);

		for (const response of responses) {
			if (!response) continue;

			// Validate question ID pattern
			if (!config.questionIdPattern.test(response.questionId)) {
				throw new BadRequestError(
					`Invalid question ID format for ${config.name}. Expected pattern: ${config.questionIdPattern}`,
				);
			}

			// Validate response type and range
			if (config.responseType === 'number') {
				if (typeof response.response !== 'number') {
					throw new BadRequestError(
						`Response must be a number for ${config.name}`,
					);
				}
				if (
					config.validationRules?.responseMin &&
					response.response < config.validationRules.responseMin
				) {
					throw new BadRequestError(
						`Response must be at least ${config.validationRules.responseMin}`,
					);
				}
				if (
					config.validationRules?.responseMax &&
					response.response > config.validationRules.responseMax
				) {
					throw new BadRequestError(
						`Response must not exceed ${config.validationRules.responseMax}`,
					);
				}
			} else if (config.responseType === 'string') {
				if (
					typeof response.response !== 'string' ||
					response.response.length === 0
				) {
					throw new BadRequestError(
						`Response must be a non-empty string for ${config.name}`,
					);
				}
				// Validate allowed values if specified
				if (
					config.validationRules?.allowedValues &&
					!config.validationRules.allowedValues.includes(response.response)
				) {
					throw new BadRequestError(
						`Response must be one of: ${config.validationRules.allowedValues.join(
							', ',
						)}`,
					);
				}
			}
		}
	}

	/**
	 * Gets user progress across all tests
	 */
	async getUserProgress(userId: Types.ObjectId): Promise<{
		userId: string;
		completedTests: TestType[];
		scores: Record<TestType, number>;
		overallProgress: number;
		recommendations: string[];
	}> {
		const userScores = await TestResultRepo.getUserScores(userId);
		const completedTests: TestType[] = [];
		const scores: Record<TestType, number> = {} as Record<TestType, number>;
		const recommendations: string[] = [];

		// Check which tests are completed and gather scores
		for (const testType of Object.values(TestType)) {
			const score = userScores[testType as keyof typeof userScores] as number;
			if (score !== undefined) {
				completedTests.push(testType);
				scores[testType] = score;

				// Generate recommendations based on scores
				const config = getTestConfig(testType);
				const percentage = (score / config.scoreRange.max) * 100;

				if (percentage < 50) {
					recommendations.push(
						`Consider improving your ${config.name.toLowerCase()} through targeted practice and learning.`,
					);
				} else if (percentage >= 80) {
					recommendations.push(
						`Excellent performance in ${config.name.toLowerCase()}! Consider helping others or taking advanced challenges.`,
					);
				}
			}
		}

		const totalTests = Object.values(TestType).length;
		const overallProgress = (completedTests.length / totalTests) * 100;

		return {
			userId: userId.toString(),
			completedTests,
			scores,
			overallProgress,
			recommendations,
		};
	}

	/**
	 * Generates auto-interpretation based on score and test type
	 */
	generateInterpretation(testId: TestType, score: number): string {
		return getInterpretationTemplate(testId, score);
	}

	/**
	 * Gets test analytics for administrators
	 */
	async getTestAnalytics(testId?: TestType): Promise<TestAnalytics[]> {
		const testTypes = testId ? [testId] : Object.values(TestType);
		const analytics: TestAnalytics[] = [];

		for (const type of testTypes) {
			const stats = await TestResultRepo.getTestStatistics(type);
			const config = getTestConfig(type);

			// Calculate score distribution
			const results = await TestResultRepo.findAllByTestId(type);
			const scoreDistribution = {
				excellent: 0,
				good: 0,
				average: 0,
				needsImprovement: 0,
			};

			results.forEach((result) => {
				const percentage = (result.score / config.scoreRange.max) * 100;
				if (percentage >= 80) scoreDistribution.excellent++;
				else if (percentage >= 60) scoreDistribution.good++;
				else if (percentage >= 40) scoreDistribution.average++;
				else scoreDistribution.needsImprovement++;
			});

			analytics.push({
				testId: type,
				totalSubmissions: stats.totalSubmissions,
				averageScore: stats.averageScore,
				scoreDistribution,
				completionRate: 100, // This would need additional logic to calculate properly
			});
		}

		return analytics;
	}

	/**
	 * Checks if all tests are completed and generates About Me summary if needed
	 */
	async checkAndGenerateAboutMe(userId: Types.ObjectId): Promise<{
		aboutMe: string;
		personalityAnalysis: string;
		rating: number;
		opportunities: string;
		strengths: string;
		weaknesses: string;
		threats: string;
		practicalIntelligence: string;
		stressManagement: string;
		learnability: string;
		mbti: string;
		multipleIntelligence: string;
		emotionalIntelligence: string;
	} | null> {
		try {
			// Check if user has completed all required tests
			const userScores = await TestResultRepo.getUserScores(userId);

			// Define required tests for About Me generation
			const requiredTests = [
				TestType.EMOTIONAL_INTELLIGENCE,
				TestType.PRACTICAL_INTELLIGENCE,
				TestType.MULTIPLE_INTELLIGENCE,
				TestType.MBTI,
				TestType.STRESS_MANAGEMENT,
				TestType.LEARNABILITY,
			];

			// Check if all required tests are completed
			const completedTests = requiredTests.filter((testType) => {
				const key = testType.toLowerCase() as keyof typeof userScores;
				return userScores[key] !== undefined && userScores[key] !== null;
			});

			if (completedTests.length !== requiredTests.length) {
				Logger.info(
					`User ${userId} has not completed all required tests. Completed: ${completedTests.length}/${requiredTests.length}`,
				);
				return null;
			}

			// Check if About Me already exists
			const existingAboutMe = await AboutMeRepo.findByUserId(userId);
			if (existingAboutMe) {
				Logger.info(`About Me already exists for user ${userId}`);
				return {
					aboutMe: existingAboutMe.aboutMe,
					personalityAnalysis: existingAboutMe.personalityAnalysis,
					rating: existingAboutMe.rating,
					opportunities: existingAboutMe.opportunities || '',
					strengths: existingAboutMe.strengths || '',
					weaknesses: existingAboutMe.weaknesses || '',
					threats: existingAboutMe.threats || '',
					practicalIntelligence: existingAboutMe.practicalIntelligence || '',
					stressManagement: existingAboutMe.stressManagement || '',
					learnability: existingAboutMe.learnability || '',
					mbti: existingAboutMe.mbti || '',
					multipleIntelligence: existingAboutMe.multipleIntelligence || '',
					emotionalIntelligence: existingAboutMe.emotionalIntelligence || '',
				};
			}

			// Get user profile for additional context
			const userProfile = await UserRepo.findById(userId);
			if (!userProfile) {
				throw new BadRequestError('User not found');
			}

			// Extract skills from employment history
			const skills: string[] = [];
			if (userProfile.employmentHistory) {
				userProfile.employmentHistory.forEach((job) => {
					if (job.skills) {
						const jobSkills = Array.isArray(job.skills)
							? job.skills
							: job.skills
									.split(/[,\s]+/)
									.map((s) => s.trim())
									.filter((s) => s.length > 0);
						skills.push(...jobSkills);
					}
				});
			}

			// Prepare data for AI generation
			const aiData = {
				userName: userProfile.name || 'User',
				testScores: {
					practical_intelligence: userScores.practical_intelligence,
					stress_management: userScores.stress_management,
					learnability: userScores.learnability,
					mbti: userScores.mbti,
					emotional_intelligence: userScores.emotional_intelligence,
					multiple_intelligence: userScores.multiple_intelligence,
				},
				questionProgress: userScores.questionProgress || {},
				profile: {
					experienceLevel: userProfile.experienceLevel,
					skills: [...new Set(skills)], // Remove duplicates
					educationHistory: userProfile.educationHistory,
					employmentHistory: userProfile.employmentHistory,
				},
			};

			// Generate About Me summary using AI
			const generatedSummary = await AIService.generateAboutMeSummary(aiData);

			// Save the generated summary
			const savedAboutMe = await AboutMeRepo.upsert(userId, {
				aboutMe: generatedSummary.aboutMe,
				personalityAnalysis: generatedSummary.personalityAnalysis,
				rating: generatedSummary.rating,
				opportunities: generatedSummary.opportunities,
				strengths: generatedSummary.strengths,
				weaknesses: generatedSummary.weaknesses,
				threats: generatedSummary.threats,
				practicalIntelligence: generatedSummary.practicalIntelligence,
				stressManagement: generatedSummary.stressManagement,
				learnability: generatedSummary.learnability,
				mbti: generatedSummary.mbti,
				multipleIntelligence: generatedSummary.multipleIntelligence,
				emotionalIntelligence: generatedSummary.emotionalIntelligence,
				isGenerated: true,
				generatedAt: new Date(),
			});

			Logger.info(`Generated About Me summary for user ${userId}`);

			return {
				aboutMe: savedAboutMe.aboutMe,
				personalityAnalysis: savedAboutMe.personalityAnalysis,
				rating: savedAboutMe.rating,
				opportunities: savedAboutMe.opportunities || '',
				strengths: savedAboutMe.strengths || '',
				weaknesses: savedAboutMe.weaknesses || '',
				threats: savedAboutMe.threats || '',
				practicalIntelligence: savedAboutMe.practicalIntelligence || '',
				stressManagement: savedAboutMe.stressManagement || '',
				learnability: savedAboutMe.learnability || '',
				mbti: savedAboutMe.mbti || '',
				multipleIntelligence: savedAboutMe.multipleIntelligence || '',
				emotionalIntelligence: savedAboutMe.emotionalIntelligence || '',
			};
		} catch (error) {
			Logger.error('Error in checkAndGenerateAboutMe:', error);
			throw error;
		}
	}
}

export default new TestService();
