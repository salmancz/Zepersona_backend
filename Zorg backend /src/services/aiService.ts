import { GoogleGenerativeAI } from '@google/generative-ai';
import { gemini } from '../config';
import Logger from '../core/Logger';

class AIService {
	private genAI: GoogleGenerativeAI;

	constructor() {
		if (!gemini.apiKey) {
			Logger.error('Gemini API key not configured');
			throw new Error('Gemini API key not configured');
		}
		this.genAI = new GoogleGenerativeAI(gemini.apiKey);
	}

	/**
	 * Generate About Me summary based on test scores and user profile
	 */
	async generateAboutMeSummary(data: {
		userName: string;
		testScores: {
			practical_intelligence?: number;
			stress_management?: number;
			learnability?: number;
			mbti?: string;
			emotional_intelligence?: number;
			multiple_intelligence?: number;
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
			mbti?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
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
		};
		profile?: {
			experienceLevel?: string;
			skills?: string[];
			educationHistory?: any[];
			employmentHistory?: any[];
		};
	}): Promise<{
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
	}> {
		try {
			const model = this.genAI.getGenerativeModel({
				model: 'gemini-2.0-flash',
			});

			const prompt = this.buildPrompt(data);
			Logger.info('Generating About Me summary for:', data.userName);

			const result = await model.generateContent(prompt);
			const response = await result.response;
			const text = response.text();

			console.log('Generated text:', text);
			return this.parseResponse(text);
		} catch (error) {
			Logger.error('Error generating About Me summary:', error);
			throw new Error('Failed to generate About Me summary');
		}
	}

	private buildPrompt(data: {
		userName: string;
		testScores: {
			practical_intelligence?: number;
			stress_management?: number;
			learnability?: number;
			mbti?: string;
			emotional_intelligence?: number;
			multiple_intelligence?: number;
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
			mbti?: {
				answered: number;
				total: number;
				interpretation?: string;
			};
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
		};
		profile?: {
			experienceLevel?: string;
			skills?: string[];
			educationHistory?: any[];
			employmentHistory?: any[];
		};
	}): string {
		const { userName, testScores, questionProgress, profile } = data;

		let scoresText = '';
		let interpretationGuidance = '';

		if (testScores.practical_intelligence) {
			scoresText += `Practical Intelligence Score: ${testScores.practical_intelligence}\n`;
			interpretationGuidance += `Practical Intelligence Score: ${
				testScores.practical_intelligence
			}\n
				${questionProgress?.practical_intelligence?.interpretation || ''}
			`;
		}

		if (testScores.emotional_intelligence) {
			scoresText += `Emotional Intelligence Score: ${testScores.emotional_intelligence}/160\n`;
			interpretationGuidance += `Emotional Intelligence Score: ${
				testScores.emotional_intelligence
			}/160\n
				${questionProgress?.emotional_intelligence?.interpretation || ''}`;
		}

		if (testScores.multiple_intelligence) {
			scoresText += `Multiple Intelligence Score: ${testScores.multiple_intelligence}/900\n`;
			interpretationGuidance += `Multiple Intelligence Score: ${
				testScores.multiple_intelligence
			}/900\n
				${questionProgress?.multiple_intelligence?.interpretation || ''}`;
		}

		if (testScores.stress_management) {
			scoresText += `Stress Management Score: ${testScores.stress_management}/40\n`;
			interpretationGuidance += `Stress Management Score: ${
				testScores.stress_management
			}/40\n
				${questionProgress?.stress_management?.interpretation || ''}`;
		}

		if (testScores.learnability) {
			scoresText += `Big Five Personality Score: ${testScores.learnability}\n`;
			interpretationGuidance += `Big Five Personality Score: ${
				testScores.learnability
			}\n
				${questionProgress?.learnability?.interpretation || ''}`;
		}

		if (testScores.mbti) {
			scoresText += `MBTI Personality Type: ${testScores.mbti}\n`;
			interpretationGuidance += `MBTI Personality Type: ${testScores.mbti}\n
				${questionProgress?.mbti?.interpretation || ''}`;
		}

		const experienceText = profile?.experienceLevel
			? `Experience Level: ${profile.experienceLevel}\n`
			: '';

		const skillsText =
			profile?.skills && profile.skills.length > 0
				? `Skills: ${profile.skills.join(', ')}\n`
				: '';

		const workExperienceText =
			profile?.employmentHistory && profile.employmentHistory.length > 0
				? `Work Experience: ${profile.employmentHistory
						.map(
							(exp) =>
								`${exp.jobRole} at ${exp.companyName} (${exp.yearsOfExperience} years)`,
						)
						.join(', ')}\n`
				: '';

		return `
You are an expert HR professional analyzing psychometric assessment results. Generate a professional summary based on the following data for ${userName}:

ASSESSMENT RESULTS:
${interpretationGuidance}

PROFILE INFORMATION:
${experienceText}${skillsText}${workExperienceText}

OPPORTUNITIES: (3 TO 4 bullet points)
• Highlight unique strengths and potential based on the scores or interpretations
• Identify areas for development with constructive suggestions
• Focus on workplace applications and professional growth

STRENGTHS: (briefly 20 - 30 words summarizing key strengths)

WEAKNESSES: (briefly 20 - 30 words summarizing key weaknesses)

THREATS: (briefly 20 - 30 words summarizing potential threats or challenges)

short 20 - 30 words summary for each assessment based on the score and interpretation:
PRACTICAL_INTELLIGENCE: ${`Practical Intelligence Score: ${
			testScores.practical_intelligence
		}\n
				${questionProgress?.practical_intelligence?.interpretation || ''}`}
STRESS_MANAGEMENT: ${`Stress Management Score: ${
			testScores.stress_management
		}/40\n
				${questionProgress?.stress_management?.interpretation || ''}`}
LEARNABILITY: ${`Big Five Personality Score: ${testScores.learnability}\n
				${questionProgress?.learnability?.interpretation || ''}`}
MBTI: ${`MBTI Personality Type: ${testScores.mbti}\n
				${questionProgress?.mbti?.interpretation || ''}`}
MULTIPLE_INTELLIGENCE: ${`Multiple Intelligence Score: ${
			testScores.multiple_intelligence
		}/900\n
				${questionProgress?.multiple_intelligence?.interpretation || ''}`}
EMOTIONAL_INTELLIGENCE: ${`Emotional Intelligence Score: ${
			testScores.emotional_intelligence
		}/160\n
				${questionProgress?.emotional_intelligence?.interpretation || ''}`}

EXAMPLE OUTPUT (use as a style guide):

About Me Example:
"Viswa Jothi excels in emotional and practical intelligence, demonstrating strong empathy, social skills, and effective problem-solving. Her analytical skills are solid, though there is room for improvement in data analysis and abstract thinking. With a high aptitude for quick learning and exceptional Excel skills, she is well-equipped for data analysis and process optimization. While she manages stress effectively, further development in this area will enhance her performance under pressure. Overall, she shows great potential for leadership and adaptability."

Personality Analysis Example:
"Viswa Jothi, a supportive and organized Consul (ESFJ), excels in relationship building and team collaboration to achieve goals.
Strengths:
• Strong interpersonal skills
• Excellent organization
• High emotional intelligence
Weaknesses:
• Avoids conflict
• Struggles with pressure-based decisions"

Opportunities example:
• Leadership roles in community development
• Opportunities for collaboration in team environments
• Potential for influencing positive change in organizational culture

Strengths example:
Charismatic and inspirational Strong interpersonal skills Ability to understand and empathize with others.

Weaknesses example:
Overly idealistic Prone to taking on too many responsibilities May struggle with self-care and boundaries.

Threats example:
Risk of burnout from high emotional investment Challenges in dealing with conflict or criticism Balancing personal values with organizational demands.

PRACTICAL_INTELLIGENCE example:
"She shows competency in strategic thinking but can further develop her ability to handle complex challenges."

STRESS_MANAGEMENT example:
"She effectively manages stress, but further development in this area will enhance her performance under pressure."

LEARNABILITY example:
"She shows competency in strategic thinking but can further develop her ability to handle complex challenges."

MBTI example:
"She is an ESFJ, excelling in relationship building and team collaboration to achieve goals."

MULTIPLE_INTELLIGENCE example:
"She has a high multiple intelligence score, indicating strong capabilities in various cognitive areas."

EMOTIONAL_INTELLIGENCE example:
"Krithiga connects well with others but needs to improve emotional regulation for better stress management."

INSTRUCTIONS:
1. Write a brief "About Me" section (50-100 words) that:
   - Mentions specific strengths based on test scores
   - Acknowledges areas for development honestly but constructively
   - Highlights unique capabilities and potential
   - Uses concrete, professional language
   - Focuses on workplace applications

2. Write a "Personality Analysis" section (50-100 words) that:
   - Starts with MBTI type interpretation if available else eliminate this section.
   - Lists 1-5 strengths and 1-5 weaknesses in bullet format
   - Uses specific, actionable language
   - Relates to professional contexts

	 MBTI cancellation table with big five score cutoffs:
	MBTI Type	Expected Big Five Scores	Cancel If Your Score Is…	Alternative MBTI Type
	ENTP	E ≥ 60%, O ≥ 60%, A ≤ 50%, C ≤ 50%	E ≤ 40% (Low Extraversion)	INTP, INFP
	ENTJ	E ≥ 60%, O ≥ 50%, A ≤ 50%, C ≥ 60%	A ≥ 60% (High Agreeableness)	ENFJ
	ENFP	E ≥ 60%, O ≥ 60%, A ≥ 50%, C ≤ 50%	C ≥ 60% (High Conscientiousness)	ENFJ
	ENFJ	E ≥ 60%, O ≥ 50%, A ≥ 60%, C ≥ 60%	C ≤ 40% (Low Conscientiousness)	ENFP
	ESTP	E ≥ 60%, O ≤ 50%, A ≤ 50%, C ≤ 50%	O ≥ 60% (High Openness)	ENTP
	ESTJ	E ≥ 60%, O ≤ 50%, A ≤ 50%, C ≥ 60%	O ≥ 60% (High Openness)	ENTJ
	ESFP	E ≥ 60%, O ≤ 50%, A ≥ 50%, C ≤ 50%	O ≥ 60% (High Openness)	ENFP
	ESFJ	E ≥ 60%, O ≤ 50%, A ≥ 60%, C ≥ 60%	O ≥ 60% (High Openness)	ENFJ
	INTP	E ≤ 40%, O ≥ 60%, A ≤ 50%, C ≤ 50%	A ≥ 60% (High Agreeableness)	INFP
	INTJ	E ≤ 40%, O ≥ 60%, A ≤ 50%, C ≥ 60%	A ≥ 60% (High Agreeableness)	INFJ
	INFP	E ≤ 40%, O ≥ 60%, A ≥ 50%, C ≤ 50%	A ≤ 40% (Low Agreeableness)	INTP
	INFJ	E ≤ 40%, O ≥ 60%, A ≥ 60%, C ≥ 60%	C ≤ 40% (Low Conscientiousness)	INFP
	ISTP	E ≤ 40%, O ≤ 50%, A ≤ 50%, C ≤ 50%	O ≥ 60% (High Openness)	INTP
	ISTJ	E ≤ 40%, O ≤ 50%, A ≤ 50%, C ≥ 60%	O ≥ 60% (High Openness)	INTJ
	ISFP	E ≤ 40%, O ≤ 50%, A ≥ 50%, C ≤ 50%	O ≥ 60% (High Openness)	INFP
	ISFJ	E ≤ 40%, O ≤ 50%, A ≥ 60%, C ≥ 60%	O ≥ 60% (High Openness)	INFJ

3. Provide a numerical rating (1-5) based on overall profile strength

RESPONSE FORMAT:
ABOUT_ME_START
[Write a brief about me section following the example style maximum 120 words]
ABOUT_ME_END

PERSONALITY_ANALYSIS_START
[Write personality analysis with MBTI interpretation maximum 120 words, strengths, and weaknesses in bullet format]
PERSONALITY_ANALYSIS_END

RATING_START
[Single number 1-5]
RATING_END

OPPORTUNITIES [3 TO 4 bullet points]

STRENGTHS [briefly 20 - 30 words summarizing key strengths]

WEAKNESSES [briefly 20 - 30 words summarizing key weaknesses]

THREATS [briefly 20 - 30 words summarizing potential threats]

PRACTICAL_INTELLIGENCE [briefly 20 - 30 words summarizing practical intelligence]

STRESS_MANAGEMENT [briefly 20 - 30 words summarizing stress management]

LEARNABILITY [briefly 20 - 30 words summarizing learnability]

MBTI [briefly 20 - 30 words summarizing MBTI]

MULTIPLE_INTELLIGENCE [briefly 20 - 30 words summarizing multiple intelligence]

EMOTIONAL_INTELLIGENCE [briefly 20 - 30 words summarizing emotional intelligence]
`;
	}

	private parseResponse(text: string): {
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
	} {
		let aboutMe = '';
		let personalityAnalysis = '';
		let rating = 3;

		// Extract About Me
		const aboutMeMatch = text.match(/ABOUT_ME_START([\s\S]*?)ABOUT_ME_END/);
		if (aboutMeMatch) {
			aboutMe = aboutMeMatch[1].trim();
		}

		// Extract Personality Analysis
		const personalityMatch = text.match(
			/PERSONALITY_ANALYSIS_START([\s\S]*?)PERSONALITY_ANALYSIS_END/,
		);
		if (personalityMatch) {
			personalityAnalysis = personalityMatch[1].trim();
		}

		// Extract Rating
		const ratingMatch = text.match(/RATING_START([\s\S]*?)RATING_END/);
		if (ratingMatch) {
			const ratingText = ratingMatch[1].trim();
			const parsedRating = parseInt(ratingText);
			if (!isNaN(parsedRating) && parsedRating >= 1 && parsedRating <= 5) {
				rating = parsedRating;
			}
		}

		// extract Opportunities, Strengths, Weaknesses, Threats, and other sections
		const opportunitiesMatch = text.match(/OPPORTUNITIES([\s\S]*?)(?=\n\n|$)/);
		const strengthsMatch = text.match(/STRENGTHS([\s\S]*?)(?=\n\n|$)/);
		const weaknessesMatch = text.match(/WEAKNESSES([\s\S]*?)(?=\n\n|$)/);
		const threatsMatch = text.match(/THREATS([\s\S]*?)(?=\n\n|$)/);
		const practicalIntelligenceMatch = text.match(
			/PRACTICAL_INTELLIGENCE([\s\S]*?)(?=\n\n|$)/,
		);
		const stressManagementMatch = text.match(
			/STRESS_MANAGEMENT([\s\S]*?)(?=\n\n|$)/,
		);
		const learnabilityMatch = text.match(/LEARNABILITY([\s\S]*?)(?=\n\n|$)/);
		const mbtiMatch = text.match(/MBTI([\s\S]*?)(?=\n\n|$)/);
		const multipleIntelligenceMatch = text.match(
			/MULTIPLE_INTELLIGENCE([\s\S]*?)(?=\n\n|$)/,
		);
		const emotionalIntelligenceMatch = text.match(
			/EMOTIONAL_INTELLIGENCE([\s\S]*?)(?=\n\n|$)/,
		);

		const opportunities = opportunitiesMatch
			? opportunitiesMatch[1].trim()
			: '';
		const strengths = strengthsMatch ? strengthsMatch[1].trim() : '';
		const weaknesses = weaknessesMatch ? weaknessesMatch[1].trim() : '';
		const threats = threatsMatch ? threatsMatch[1].trim() : '';
		const practicalIntelligence = practicalIntelligenceMatch
			? practicalIntelligenceMatch[1].trim()
			: '';
		const stressManagement = stressManagementMatch
			? stressManagementMatch[1].trim()
			: '';
		const learnability = learnabilityMatch ? learnabilityMatch[1].trim() : '';
		const mbti = mbtiMatch ? mbtiMatch[1].trim() : '';
		const multipleIntelligence = multipleIntelligenceMatch
			? multipleIntelligenceMatch[1].trim()
			: '';
		const emotionalIntelligence = emotionalIntelligenceMatch
			? emotionalIntelligenceMatch[1].trim()
			: '';

		// Fallback if parsing fails
		if (!aboutMe) {
			aboutMe = `This candidate demonstrates strong analytical and interpersonal skills with good problem-solving abilities and potential for professional growth.`;
		}

		if (!personalityAnalysis) {
			personalityAnalysis = `Shows balanced personality traits with areas of strength in communication and analytical thinking. Opportunities for growth in stress management and adaptability.`;
		}

		return {
			aboutMe,
			personalityAnalysis,
			rating,
			opportunities,
			strengths,
			weaknesses,
			threats,
			practicalIntelligence,
			stressManagement,
			learnability,
			mbti,
			multipleIntelligence,
			emotionalIntelligence,
		};
	}
}

export default new AIService();
