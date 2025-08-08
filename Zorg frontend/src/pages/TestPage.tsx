import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { TestResponse, Test, Question } from '@/types/test';
import { TestType } from '@/types/testTypes';
import {
	useSubmitTestResultMutation,
	useGetUserTestScoresQuery,
} from '@/api/testApiSlice';
import { showSuccess } from '@/features/success/successSlice';
import { showError } from '@/features/error/errorSlice';
import CircularProgressBar from '@/components/elements/CircularProgressBar';
import RangeSelector from '@/components/elements/RangeSelector';
import { CSSTransition, SwitchTransition } from 'react-transition-group';
import { getNextTest, getTestByType, PHASE_CONFIG } from '@/utils/testProgress';

// Mock data for practical intelligence test
const mockPracticalIntelligenceTest: Test = {
	id: 'pi-test-1',
	type: TestType.PRACTICAL_INTELLIGENCE,
	title: 'Practical Intelligence Assessment',
	description:
		'This test measures your practical intelligence and ability to handle everyday situations efficiently.',
	questions: [
		{
			id: 'q-1',
			category: 'emergency_response',
			text: "You're at home when a fire starts, but you have never used an extinguisher before. What's your first move?",
			options: [
				{ value: 'A', points: 0, text: 'You scream in order to be heard' },
				{
					value: 'B',
					points: 2,
					text: 'You try to use the extinguisher anyway',
				},
				{
					value: 'C',
					points: 1,
					text: 'You call the fire department and wait',
				},
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-2',
			category: 'emergency_response',
			text: "You see your neighbor's child leaning too much on a high balcony. What do you do?",
			options: [
				{
					value: 'A',
					points: 1,
					text: 'You move your hands in order to be noticed by him',
				},
				{
					value: 'B',
					points: 2,
					text: 'You call him and tell him not to lean that way',
				},
				{ value: 'C', points: 2, text: 'You warn his parents by phone' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-3',
			category: 'home_management',
			text: "It's summer, and nights are very hot. Before going to sleep, you leave:",
			options: [
				{ value: 'A', points: 0, text: 'All your windows open' },
				{ value: 'B', points: 2, text: "Your bedroom's window open" },
				{ value: 'C', points: 1, text: 'A small opening in all windows' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-4',
			category: 'home_management',
			text: "It's winter, and very cold. The temperature in your house is:",
			options: [
				{ value: 'A', points: 2, text: '18-20°C / 64-68°F' },
				{ value: 'B', points: 1, text: '21-22°C / 70-72°F' },
				{ value: 'C', points: 0, text: 'Above 22°C / 72°F' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-5',
			category: 'financial_management',
			text: 'Your salary has significantly decreased. What do you give up first?',
			options: [
				{ value: 'A', points: 2, text: 'Expensive nights out' },
				{ value: 'B', points: 1, text: 'New clothes' },
				{ value: 'C', points: 0, text: 'Food' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-6',
			category: 'home_management',
			text: 'In summer, when do you open windows to aerate the house?',
			options: [
				{ value: 'A', points: 0, text: 'When you remember to do it' },
				{ value: 'B', points: 2, text: 'Early morning and evening' },
				{ value: 'C', points: 1, text: 'Afternoon' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-7',
			category: 'childcare',
			text: 'You are looking after your one-year-old nephew when the phone in another room rings. What do you do?',
			options: [
				{
					value: 'A',
					points: 0,
					text: 'Leave the baby on the floor with his toys',
				},
				{
					value: 'B',
					points: 1,
					text: 'Answer the phone and try to watch the baby from the other room',
				},
				{ value: 'C', points: 2, text: 'Bring the baby with you' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-8',
			category: 'emergency_response',
			text: 'You have a flat tire on the highway and have never changed one before. What do you do?',
			options: [
				{ value: 'A', points: 2, text: 'Read the manual and try to do it' },
				{ value: 'B', points: 1, text: 'Stop a car and ask for help' },
				{ value: 'C', points: 1, text: 'Call a tow truck' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-9',
			category: 'problem_solving',
			text: 'You find a giant spider in your bedroom. What do you do?',
			options: [
				{ value: 'A', points: 0, text: 'Scream and run away' },
				{ value: 'B', points: 1, text: 'Ask someone for help' },
				{ value: 'C', points: 1, text: 'Try to kill it with some tool' },
				{ value: 'D', points: 2, text: 'Calmly try to let it out' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-10',
			category: 'work_life_balance',
			text: 'A dear friend calls during an important work meeting. You:',
			options: [
				{ value: 'A', points: 0, text: 'Leave the meeting with an excuse' },
				{
					value: 'B',
					points: 2,
					text: "Send a message to say you'll call back later",
				},
				{ value: 'C', points: 1, text: 'Turn off your phone' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-11',
			category: 'work_life_balance',
			text: "There's a great party tonight, but you have an exam in the morning. You:",
			options: [
				{
					value: 'A',
					points: 2,
					text: 'Stay home: the exam is more important',
				},
				{ value: 'B', points: 1, text: 'Go to the party but come home early' },
				{
					value: 'C',
					points: 0,
					text: 'Go to the party and have fun all night',
				},
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-12',
			category: 'health_management',
			text: "It's your birthday, but you have a high fever. What do you do?",
			options: [
				{ value: 'A', points: 0, text: 'Take a pill and go out to celebrate' },
				{ value: 'B', points: 2, text: 'Postpone the party' },
				{ value: 'C', points: 1, text: 'Invite your best friends home' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-13',
			category: 'problem_solving',
			text: 'Your computer freezes while writing an important document. Your first reaction?',
			options: [
				{ value: 'A', points: 2, text: 'Try to save the document' },
				{ value: 'B', points: 1, text: 'Think of a possible solution' },
				{ value: 'C', points: 0, text: 'Restart your computer' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-14',
			category: 'childcare',
			text: 'Your child comes home with a demerit point. You:',
			options: [
				{ value: 'A', points: 1, text: 'Call the teacher immediately' },
				{ value: 'B', points: 2, text: 'Ask your child for an explanation' },
				{ value: 'C', points: 0, text: 'Punish him immediately' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-15',
			category: 'emergency_response',
			text: "You drank too much and need to get home. You're with your car. You:",
			options: [
				{ value: 'A', points: 2, text: 'Ask someone else to drive' },
				{ value: 'B', points: 0, text: 'Drive slowly and carefully' },
				{
					value: 'C',
					points: 0,
					text: 'Drive because you think alcohol improves reflexes',
				},
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-16',
			category: 'health_management',
			text: 'Your partner is pale and unwell but insists on going out. You:',
			options: [
				{ value: 'A', points: 2, text: 'Try to convince them to stay home' },
				{ value: 'B', points: 1, text: 'Go with them to keep an eye on them' },
				{ value: 'C', points: 0, text: 'Let them go alone' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-17',
			category: 'financial_management',
			text: "You're organizing a wedding but have a limited budget. What do you do?",
			options: [
				{ value: 'A', points: 0, text: 'Get a loan' },
				{ value: 'B', points: 1, text: 'Ask your parents for money' },
				{ value: 'C', points: 2, text: 'Work with the money you have' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-18',
			category: 'health_management',
			text: 'Your girlfriend (or yourself, if female) skipped a period. You:',
			options: [
				{ value: 'A', points: 0, text: "Assume it's stress" },
				{ value: 'B', points: 2, text: 'Get a check-up' },
				{ value: 'C', points: 0, text: 'Ignore it' },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-19',
			category: 'work_life_balance',
			text: 'Your mother is sick and needs care. Summer has come, and you want a vacation. What do you do?',
			options: [
				{ value: 'A', points: 2, text: 'Stay and take care of her' },
				{
					value: 'B',
					points: 0,
					text: 'Take your vacation and leave her alone',
				},
				{
					value: 'C',
					points: 1,
					text: 'Hospitalize her and take your vacation',
				},
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
		{
			id: 'q-20',
			category: 'decision_making',
			text: 'How do you choose your university?',
			options: [
				{ value: 'A', points: 0, text: "Based on your parents' wishes" },
				{ value: 'B', points: 2, text: 'Based on your desires and interests' },
				{ value: 'C', points: 1, text: "Based on the university's prestige" },
			],
			type: TestType.PRACTICAL_INTELLIGENCE,
		},
	],
};

// Mock data for Perceived Stress Scale test
const mockStressManagementTest: Test = {
	id: 'sm-test-1',
	type: TestType.STRESS_MANAGEMENT,
	title: 'Perceived Stress Scale Assessment',
	description: `The Perceived Stress Scale (PSS) is a classic stress assessment instrument. The questions ask about your feelings and thoughts during the last month. In each case, indicate how often you felt or thought a certain way. For best results, answer fairly quickly rather than trying to count exact occurrences.

Disclaimer: The scores do not reflect any particular diagnosis or course of treatment. They are meant as a tool to help assess your level of stress. If you have concerns about your current well-being, please contact a healthcare professional.`,
	questions: [
		{
			id: 'sm-1',
			category: 'stress_perception',
			text: 'In the last month, how often have you been upset because of something that happened unexpectedly?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-2',
			category: 'stress_perception',
			text: 'In the last month, how often have you felt that you were unable to control the important things in your life?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-3',
			category: 'stress_perception',
			text: 'In the last month, how often have you felt nervous and stressed?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-4',
			category: 'stress_perception',
			text: 'In the last month, how often have you felt confident about your ability to handle your personal problems?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-5',
			category: 'stress_perception',
			text: 'In the last month, how often have you felt that things were going your way?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-6',
			category: 'stress_perception',
			text: 'In the last month, how often have you found that you could not cope with all the things that you had to do?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-7',
			category: 'stress_perception',
			text: 'In the last month, how often have you been able to control irritations in your life?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-8',
			category: 'stress_perception',
			text: 'In the last month, how often have you felt that you were on top of things?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-9',
			category: 'stress_perception',
			text: 'In the last month, how often have you been angered because of things that happened that were outside of your control?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
		{
			id: 'sm-10',
			category: 'stress_perception',
			text: 'In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?',
			options: [0, 1, 2, 3, 4],
			type: TestType.STRESS_MANAGEMENT,
		},
	],
};

// Mock data for Learnability test (Big Five Personality Assessment)
const mockLearnabilityTest: Test = {
	id: 'learnability-test-1',
	type: TestType.LEARNABILITY,
	title: 'Big Five Personality Assessment',
	description: `This assessment measures your personality across five major dimensions: Extraversion, Agreeableness, Conscientiousness, Neuroticism, and Openness. 

Rate each statement on a scale of 1-5:
1 = Very Inaccurate
2 = Moderately Inaccurate  
3 = Neither Inaccurate nor Accurate
4 = Moderately Accurate
5 = Very Accurate

Answer honestly based on how you typically behave and feel.`,
	questions: [
		// Extraversion items
		{
			id: 'l-1',
			category: 'extraversion',
			text: 'Am the life of the party',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-2',
			category: 'agreeableness',
			text: 'Feel little concern for others',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-3',
			category: 'conscientiousness',
			text: 'Am always prepared',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-4',
			category: 'neuroticism',
			text: 'Get stressed out easily',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-5',
			category: 'openness',
			text: 'Have a rich vocabulary',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-6',
			category: 'extraversion',
			text: "Don't talk a lot",
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-7',
			category: 'agreeableness',
			text: 'Am interested in people',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-8',
			category: 'conscientiousness',
			text: 'Leave my belongings around',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-9',
			category: 'neuroticism',
			text: 'Am relaxed most of the time',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-10',
			category: 'openness',
			text: 'Have difficulty understanding abstract ideas',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-11',
			category: 'extraversion',
			text: 'Feel comfortable around people',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-12',
			category: 'agreeableness',
			text: 'Insult people',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-13',
			category: 'conscientiousness',
			text: 'Pay attention to details',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-14',
			category: 'neuroticism',
			text: 'Worry about things',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-15',
			category: 'openness',
			text: 'Have a vivid imagination',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-16',
			category: 'extraversion',
			text: 'Keep in the background',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-17',
			category: 'agreeableness',
			text: "Sympathize with others' feelings",
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-18',
			category: 'conscientiousness',
			text: 'Make a mess of things',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-19',
			category: 'neuroticism',
			text: 'Seldom feel blue',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-20',
			category: 'openness',
			text: 'Am not interested in abstract ideas',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-21',
			category: 'extraversion',
			text: 'Start conversations',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-22',
			category: 'agreeableness',
			text: "Am not interested in other people's problems",
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-23',
			category: 'conscientiousness',
			text: 'Get chores done right away',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-24',
			category: 'neuroticism',
			text: 'Am easily disturbed',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-25',
			category: 'openness',
			text: 'Have excellent ideas',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-26',
			category: 'extraversion',
			text: 'Have little to say',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-27',
			category: 'agreeableness',
			text: 'Have a soft heart',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-28',
			category: 'conscientiousness',
			text: 'Often forget to put things back in their proper place',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-29',
			category: 'neuroticism',
			text: 'Get upset easily',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-30',
			category: 'openness',
			text: 'Do not have a good imagination',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-31',
			category: 'extraversion',
			text: 'Talk to a lot of different people at parties',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-32',
			category: 'agreeableness',
			text: 'Am not really interested in others',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-33',
			category: 'conscientiousness',
			text: 'Like order',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-34',
			category: 'neuroticism',
			text: 'Change my mood a lot',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-35',
			category: 'openness',
			text: 'Am quick to understand things',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-36',
			category: 'extraversion',
			text: "Don't like to draw attention to myself",
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-37',
			category: 'agreeableness',
			text: 'Take time out for others',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-38',
			category: 'conscientiousness',
			text: 'Shirk my duties',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-39',
			category: 'neuroticism',
			text: 'Have frequent mood swings',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-40',
			category: 'openness',
			text: 'Use difficult words',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-41',
			category: 'extraversion',
			text: "Don't mind being the center of attention",
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-42',
			category: 'agreeableness',
			text: "Feel others' emotions",
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-43',
			category: 'conscientiousness',
			text: 'Follow a schedule',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-44',
			category: 'neuroticism',
			text: 'Get irritated easily',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-45',
			category: 'openness',
			text: 'Spend time reflecting on things',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-46',
			category: 'extraversion',
			text: 'Am quiet around strangers',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-47',
			category: 'agreeableness',
			text: 'Make people feel at ease',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-48',
			category: 'conscientiousness',
			text: 'Am exacting in my work',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-49',
			category: 'neuroticism',
			text: 'Often feel blue',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
		{
			id: 'l-50',
			category: 'openness',
			text: 'Am full of ideas',
			options: [1, 2, 3, 4, 5],
			type: TestType.LEARNABILITY,
		},
	],
};

// Mock data for MBTI test
const mockMBTITest: Test = {
	id: 'mbti-test-1',
	type: TestType.MBTI,
	title: 'Myers-Briggs Type Indicator (MBTI) Assessment',
	description:
		'This assessment helps identify your personality type based on four key dimensions: how you focus your attention, take in information, make decisions, and approach the outside world.',
	questions: [
		{
			id: 'mbti-1',
			category: 'E/I',
			text: 'At a party do you:',
			options: [
				{
					value: 'E',
					points: 1,
					text: 'Interact with many, including strangers',
				},
				{ value: 'I', points: 1, text: 'Interact with a few, known to you' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-2',
			category: 'S/N',
			text: 'Are you more:',
			options: [
				{ value: 'S', points: 1, text: 'Realistic than speculative' },
				{ value: 'N', points: 1, text: 'Speculative than realistic' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-3',
			category: 'S/N',
			text: 'Is it worse to:',
			options: [
				{ value: 'N', points: 1, text: 'Have your "head in the clouds"' },
				{ value: 'S', points: 1, text: 'Be "in a rut"' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-4',
			category: 'T/F',
			text: 'Are you more impressed by:',
			options: [
				{ value: 'T', points: 1, text: 'Principles' },
				{ value: 'F', points: 1, text: 'Emotions' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-5',
			category: 'T/F',
			text: 'Are more drawn toward the:',
			options: [
				{ value: 'T', points: 1, text: 'Convincing' },
				{ value: 'F', points: 1, text: 'Touching' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-6',
			category: 'J/P',
			text: 'Do you prefer to work:',
			options: [
				{ value: 'J', points: 1, text: 'To deadlines' },
				{ value: 'P', points: 1, text: 'Just "whenever"' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-7',
			category: 'J/P',
			text: 'Do you tend to choose:',
			options: [
				{ value: 'J', points: 1, text: 'Rather carefully' },
				{ value: 'P', points: 1, text: 'Somewhat impulsively' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-8',
			category: 'E/I',
			text: 'At parties do you:',
			options: [
				{ value: 'E', points: 1, text: 'Stay late, with increasing energy' },
				{ value: 'I', points: 1, text: 'Leave early with decreased energy' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-9',
			category: 'S/N',
			text: 'Are you more attracted to:',
			options: [
				{ value: 'S', points: 1, text: 'Sensible people' },
				{ value: 'N', points: 1, text: 'Imaginative people' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-10',
			category: 'S/N',
			text: 'Are you more interested in:',
			options: [
				{ value: 'S', points: 1, text: 'What is actual' },
				{ value: 'N', points: 1, text: 'What is possible' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-11',
			category: 'T/F',
			text: 'In judging others are you more swayed by:',
			options: [
				{ value: 'T', points: 1, text: 'Laws than circumstances' },
				{ value: 'F', points: 1, text: 'Circumstances than laws' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-12',
			category: 'T/F',
			text: 'In approaching others is your inclination to be somewhat:',
			options: [
				{ value: 'T', points: 1, text: 'Objective' },
				{ value: 'F', points: 1, text: 'Personal' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-13',
			category: 'J/P',
			text: 'Are you more:',
			options: [
				{ value: 'J', points: 1, text: 'Punctual' },
				{ value: 'P', points: 1, text: 'Leisurely' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-14',
			category: 'J/P',
			text: 'Does it bother you more having things:',
			options: [
				{ value: 'P', points: 1, text: 'Incomplete' },
				{ value: 'J', points: 1, text: 'Completed' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-15',
			category: 'E/I',
			text: 'In your social groups do you:',
			options: [
				{ value: 'E', points: 1, text: "Keep abreast of other's happenings" },
				{ value: 'I', points: 1, text: 'Get behind on the news' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-16',
			category: 'S/N',
			text: 'In doing ordinary things are you more likely to:',
			options: [
				{ value: 'S', points: 1, text: 'Do it the usual way' },
				{ value: 'N', points: 1, text: 'Do it your own way' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-17',
			category: 'S/N',
			text: 'Writers should:',
			options: [
				{
					value: 'S',
					points: 1,
					text: '"Say what they mean and mean what they say"',
				},
				{
					value: 'N',
					points: 1,
					text: 'Express things more by use of analogy',
				},
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-18',
			category: 'T/F',
			text: 'Which appeals to you more:',
			options: [
				{ value: 'T', points: 1, text: 'Consistency of thought' },
				{ value: 'F', points: 1, text: 'Harmonious human relationships' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-19',
			category: 'T/F',
			text: 'Are you more comfortable in making:',
			options: [
				{ value: 'T', points: 1, text: 'Logical judgments' },
				{ value: 'F', points: 1, text: 'Value judgments' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-20',
			category: 'J/P',
			text: 'Do you want things:',
			options: [
				{ value: 'J', points: 1, text: 'Settled and decided' },
				{ value: 'P', points: 1, text: 'Unsettled and undecided' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-21',
			category: 'E/I',
			text: 'Would you say you are more:',
			options: [
				{ value: 'E', points: 1, text: 'Serious and determined' },
				{ value: 'I', points: 1, text: 'Easy-going' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-22',
			category: 'E/I',
			text: 'In phoning do you:',
			options: [
				{
					value: 'E',
					points: 1,
					text: 'Rarely question that it will all be said',
				},
				{ value: 'I', points: 1, text: "Rehearse what you'll say" },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-23',
			category: 'S/N',
			text: 'Facts:',
			options: [
				{ value: 'S', points: 1, text: '"Speak for themselves"' },
				{ value: 'N', points: 1, text: 'Illustrate principles' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-24',
			category: 'S/N',
			text: 'Are visionaries:',
			options: [
				{ value: 'S', points: 1, text: 'somewhat annoying' },
				{ value: 'N', points: 1, text: 'rather fascinating' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-25',
			category: 'T/F',
			text: 'Are you more often:',
			options: [
				{ value: 'T', points: 1, text: 'a cool-headed person' },
				{ value: 'F', points: 1, text: 'a warm-hearted person' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-26',
			category: 'T/F',
			text: 'Is it worse to be:',
			options: [
				{ value: 'T', points: 1, text: 'unjust' },
				{ value: 'F', points: 1, text: 'merciless' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-27',
			category: 'J/P',
			text: 'Should one usually let events occur:',
			options: [
				{ value: 'J', points: 1, text: 'by careful selection and choice' },
				{ value: 'P', points: 1, text: 'randomly and by chance' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-28',
			category: 'J/P',
			text: 'Do you feel better about:',
			options: [
				{ value: 'J', points: 1, text: 'having purchased' },
				{ value: 'P', points: 1, text: 'having the option to buy' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-29',
			category: 'E/I',
			text: 'In company do you:',
			options: [
				{ value: 'E', points: 1, text: 'initiate conversation' },
				{ value: 'I', points: 1, text: 'wait to be approached' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-30',
			category: 'S/N',
			text: 'Common sense is:',
			options: [
				{ value: 'S', points: 1, text: 'rarely questionable' },
				{ value: 'N', points: 1, text: 'frequently questionable' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-31',
			category: 'S/N',
			text: 'Children often do not:',
			options: [
				{ value: 'S', points: 1, text: 'make themselves useful enough' },
				{ value: 'N', points: 1, text: 'exercise their fantasy enough' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-32',
			category: 'T/F',
			text: 'In making decisions do you feel more comfortable with:',
			options: [
				{ value: 'T', points: 1, text: 'standards' },
				{ value: 'F', points: 1, text: 'feelings' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-33',
			category: 'T/F',
			text: 'Are you more:',
			options: [
				{ value: 'T', points: 1, text: 'firm than gentle' },
				{ value: 'F', points: 1, text: 'gentle than firm' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-34',
			category: 'J/P',
			text: 'Which is more admirable:',
			options: [
				{
					value: 'J',
					points: 1,
					text: 'the ability to organize and be methodical',
				},
				{ value: 'P', points: 1, text: 'the ability to adapt and make do' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-35',
			category: 'J/P',
			text: 'Do you put more value on:',
			options: [
				{ value: 'J', points: 1, text: 'infinite' },
				{ value: 'P', points: 1, text: 'open-minded' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-36',
			category: 'E/I',
			text: 'Does new and non-routine interaction with others:',
			options: [
				{ value: 'E', points: 1, text: 'stimulate and energize you' },
				{ value: 'I', points: 1, text: 'tax your reserves' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-37',
			category: 'S/N',
			text: 'Are you more frequently:',
			options: [
				{ value: 'S', points: 1, text: 'a practical sort of person' },
				{ value: 'N', points: 1, text: 'a fanciful sort of person' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-38',
			category: 'S/N',
			text: 'Are you more likely to:',
			options: [
				{ value: 'S', points: 1, text: 'see how others are useful' },
				{ value: 'N', points: 1, text: 'see how others see' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-39',
			category: 'T/F',
			text: 'Which is more satisfying:',
			options: [
				{ value: 'T', points: 1, text: 'to discuss an issue thoroughly' },
				{ value: 'F', points: 1, text: 'to arrive at agreement on an issue' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-40',
			category: 'T/F',
			text: 'Which rules you more:',
			options: [
				{ value: 'T', points: 1, text: 'your head' },
				{ value: 'F', points: 1, text: 'your heart' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-41',
			category: 'J/P',
			text: 'Are you more comfortable with work that is:',
			options: [
				{ value: 'J', points: 1, text: 'contracted' },
				{ value: 'P', points: 1, text: 'done on a casual basis' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-42',
			category: 'J/P',
			text: 'Do you tend to look for:',
			options: [
				{ value: 'J', points: 1, text: 'the orderly' },
				{ value: 'P', points: 1, text: 'whatever turns up' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-43',
			category: 'E/I',
			text: 'Do you prefer:',
			options: [
				{ value: 'E', points: 1, text: 'many friends with brief contact' },
				{
					value: 'I',
					points: 1,
					text: 'a few friends with more lengthy contact',
				},
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-44',
			category: 'S/N',
			text: 'Do you go more by:',
			options: [
				{ value: 'S', points: 1, text: 'facts' },
				{ value: 'N', points: 1, text: 'principles' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-45',
			category: 'S/N',
			text: 'Are you more interested in:',
			options: [
				{ value: 'S', points: 1, text: 'production and distribution' },
				{ value: 'N', points: 1, text: 'design and research' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-46',
			category: 'T/F',
			text: 'Which is more of a compliment:',
			options: [
				{ value: 'T', points: 1, text: '"There is a very logical person."' },
				{
					value: 'F',
					points: 1,
					text: '"There is a very sentimental person."',
				},
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-47',
			category: 'T/F',
			text: 'Do you value in yourself more that you are:',
			options: [
				{ value: 'T', points: 1, text: 'unwavering' },
				{ value: 'F', points: 1, text: 'devoted' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-48',
			category: 'J/P',
			text: 'Do you more often prefer the',
			options: [
				{ value: 'J', points: 1, text: 'final and unalterable statement' },
				{ value: 'P', points: 1, text: 'tentative and preliminary statement' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-49',
			category: 'J/P',
			text: 'Are you more comfortable:',
			options: [
				{ value: 'J', points: 1, text: 'after a decision' },
				{ value: 'P', points: 1, text: 'before a decision' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-50',
			category: 'E/I',
			text: 'Do you:',
			options: [
				{
					value: 'E',
					points: 1,
					text: 'speak easily and at length with strangers',
				},
				{ value: 'I', points: 1, text: 'find little to say to strangers' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-51',
			category: 'S/N',
			text: 'Are you more likely to trust your:',
			options: [
				{ value: 'S', points: 1, text: 'experience' },
				{ value: 'N', points: 1, text: 'hunch' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-52',
			category: 'S/N',
			text: 'Do you feel:',
			options: [
				{ value: 'S', points: 1, text: 'more practical than ingenious' },
				{ value: 'N', points: 1, text: 'more ingenious than practical' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-53',
			category: 'T/F',
			text: 'Which person is more to be complimented – one of:',
			options: [
				{ value: 'T', points: 1, text: 'clear reason' },
				{ value: 'F', points: 1, text: 'strong feeling' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-54',
			category: 'T/F',
			text: 'Are you inclined more to be:',
			options: [
				{ value: 'T', points: 1, text: 'fair-minded' },
				{ value: 'F', points: 1, text: 'sympathetic' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-55',
			category: 'J/P',
			text: 'Is it preferable mostly to:',
			options: [
				{ value: 'J', points: 1, text: 'make sure things are arranged' },
				{ value: 'P', points: 1, text: 'just let things happen' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-56',
			category: 'J/P',
			text: 'In relationships should most things be:',
			options: [
				{ value: 'J', points: 1, text: 're-negotiable' },
				{ value: 'P', points: 1, text: 'random and circumstantial' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-57',
			category: 'E/I',
			text: 'When the phone rings do you:',
			options: [
				{ value: 'E', points: 1, text: 'hasten to get to it first' },
				{ value: 'I', points: 1, text: 'hope someone else will answer' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-58',
			category: 'S/N',
			text: 'Do you prize more in yourself:',
			options: [
				{ value: 'S', points: 1, text: 'a strong sense of reality' },
				{ value: 'N', points: 1, text: 'a vivid imagination' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-59',
			category: 'S/N',
			text: 'Are you drawn more to:',
			options: [
				{ value: 'S', points: 1, text: 'fundamentals' },
				{ value: 'N', points: 1, text: 'overtones' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-60',
			category: 'T/F',
			text: 'Which seems the greater error:',
			options: [
				{ value: 'F', points: 1, text: 'to be too passionate' },
				{ value: 'T', points: 1, text: 'to be too objective' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-61',
			category: 'T/F',
			text: 'Do you see yourself as basically:',
			options: [
				{ value: 'T', points: 1, text: 'hard-headed' },
				{ value: 'F', points: 1, text: 'soft-hearted' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-62',
			category: 'J/P',
			text: 'Which situation appeals to you more:',
			options: [
				{ value: 'J', points: 1, text: 'the structured and scheduled' },
				{ value: 'P', points: 1, text: 'the unstructured and unscheduled' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-63',
			category: 'J/P',
			text: 'Are you a person that is more:',
			options: [
				{ value: 'J', points: 1, text: 'routinized than whimsical' },
				{ value: 'P', points: 1, text: 'whimsical than routinized' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-64',
			category: 'E/I',
			text: 'Are you more inclined to be:',
			options: [
				{ value: 'E', points: 1, text: 'easy to approach' },
				{ value: 'I', points: 1, text: 'somewhat reserved' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-65',
			category: 'S/N',
			text: 'In writings do you prefer:',
			options: [
				{ value: 'S', points: 1, text: 'the more literal' },
				{ value: 'N', points: 1, text: 'the more figurative' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-66',
			category: 'T/F',
			text: 'Is it harder for you to:',
			options: [
				{ value: 'F', points: 1, text: 'identify with others' },
				{ value: 'T', points: 1, text: 'utilize others' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-67',
			category: 'T/F',
			text: 'Which do you wish more for yourself:',
			options: [
				{ value: 'T', points: 1, text: 'clarity of reason' },
				{ value: 'F', points: 1, text: 'strength of compassion' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-68',
			category: 'T/F',
			text: 'Which is the greater fault:',
			options: [
				{ value: 'F', points: 1, text: 'being indiscriminate' },
				{ value: 'T', points: 1, text: 'being critical' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-69',
			category: 'J/P',
			text: 'Do you prefer the:',
			options: [
				{ value: 'J', points: 1, text: 'planned event' },
				{ value: 'P', points: 1, text: 'unplanned event' },
			],
			type: TestType.MBTI,
		},
		{
			id: 'mbti-70',
			category: 'J/P',
			text: 'Do you tend to be more:',
			options: [
				{ value: 'J', points: 1, text: 'deliberate than spontaneous' },
				{ value: 'P', points: 1, text: 'spontaneous than deliberate' },
			],
			type: TestType.MBTI,
		},
	],
};

// Mock data for Emotional Intelligence test
const mockEmotionalIntelligenceTest: Test = {
	id: 'eq-test-1',
	type: TestType.EMOTIONAL_INTELLIGENCE,
	title: 'Emotional Intelligence Assessment',
	description: `This assessment measures your emotional intelligence across four key domains: Emotional Awareness, Emotional Management, Social Emotional Awareness, and Relationship Management. Please rate how often each statement applies to you.

The scale is: 0 = Never, 1 = Rarely, 2 = Sometimes, 3 = Often, 4 = Always

Answer honestly based on how you typically behave and feel. There are no right or wrong answers.`,
	questions: [
		// Emotional Awareness Domain (10 questions)
		{
			id: 'eq-1',
			category: 'emotional_awareness',
			text: 'I am aware of my emotions as I experience them.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-2',
			category: 'emotional_awareness',
			text: 'I can identify what I am feeling even in challenging situations.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-3',
			category: 'emotional_awareness',
			text: 'I understand the causes of my emotions.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-4',
			category: 'emotional_awareness',
			text: 'I notice changes in my emotional state throughout the day.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-5',
			category: 'emotional_awareness',
			text: 'I can distinguish between different emotions I experience.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-6',
			category: 'emotional_awareness',
			text: 'I recognize how my emotions affect my thinking.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-7',
			category: 'emotional_awareness',
			text: 'I am aware of my emotional triggers.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-8',
			category: 'emotional_awareness',
			text: 'I can sense when my mood is changing.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-9',
			category: 'emotional_awareness',
			text: 'I understand the physical sensations that accompany my emotions.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-10',
			category: 'emotional_awareness',
			text: 'I can accurately name the emotions I am experiencing.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},

		// Emotional Management Domain (10 questions)
		{
			id: 'eq-11',
			category: 'emotional_management',
			text: 'I can control my emotions when I need to.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-12',
			category: 'emotional_management',
			text: 'I remain calm under pressure.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-13',
			category: 'emotional_management',
			text: 'I can manage my stress effectively.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-14',
			category: 'emotional_management',
			text: 'I bounce back quickly from setbacks.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-15',
			category: 'emotional_management',
			text: 'I can stay positive even when facing difficulties.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-16',
			category: 'emotional_management',
			text: 'I handle criticism well without becoming defensive.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-17',
			category: 'emotional_management',
			text: 'I can regulate my emotional responses in challenging situations.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-18',
			category: 'emotional_management',
			text: 'I avoid making impulsive decisions when emotional.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-19',
			category: 'emotional_management',
			text: 'I can calm myself down when upset.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-20',
			category: 'emotional_management',
			text: 'I maintain emotional balance during conflicts.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},

		// Social Emotional Awareness Domain (10 questions)
		{
			id: 'eq-21',
			category: 'social_emotional_awareness',
			text: "I can read other people's emotions accurately.",
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-22',
			category: 'social_emotional_awareness',
			text: "I notice when someone's mood changes.",
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-23',
			category: 'social_emotional_awareness',
			text: 'I can tell when someone is uncomfortable or upset.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-24',
			category: 'social_emotional_awareness',
			text: 'I understand the emotional undercurrents in group situations.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-25',
			category: 'social_emotional_awareness',
			text: 'I pick up on nonverbal emotional cues from others.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-26',
			category: 'social_emotional_awareness',
			text: 'I can sense tension between people.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-27',
			category: 'social_emotional_awareness',
			text: 'I understand how my actions affect others emotionally.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-28',
			category: 'social_emotional_awareness',
			text: "I can empathize with others' emotional experiences.",
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-29',
			category: 'social_emotional_awareness',
			text: 'I recognize when others need emotional support.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-30',
			category: 'social_emotional_awareness',
			text: 'I understand different cultural expressions of emotion.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},

		// Relationship Management Domain (10 questions)
		{
			id: 'eq-31',
			category: 'relationship_management',
			text: 'I build rapport easily with others.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-32',
			category: 'relationship_management',
			text: 'I handle interpersonal conflicts effectively.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-33',
			category: 'relationship_management',
			text: 'I communicate my emotions clearly to others.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-34',
			category: 'relationship_management',
			text: "I can influence others' emotions in positive ways.",
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-35',
			category: 'relationship_management',
			text: 'I work well in team environments.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-36',
			category: 'relationship_management',
			text: 'I provide emotional support to others when needed.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-37',
			category: 'relationship_management',
			text: "I adapt my communication style to match others' emotional needs.",
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-38',
			category: 'relationship_management',
			text: 'I help others feel comfortable and valued.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-39',
			category: 'relationship_management',
			text: 'I can negotiate and find win-win solutions.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
		{
			id: 'eq-40',
			category: 'relationship_management',
			text: 'I inspire and motivate others through my emotional presence.',
			options: [0, 1, 2, 3, 4],
			type: TestType.EMOTIONAL_INTELLIGENCE,
		},
	],
};

// Mock data for Multiple Intelligence test
const mockMultipleIntelligenceTest: Test = {
	id: 'mi-test-1',
	type: TestType.MULTIPLE_INTELLIGENCE,
	title: 'Multiple Intelligence Assessment',
	description: `This assessment measures your strengths across 9 different types of intelligence using Howard Gardner's Multiple Intelligence Theory. 

Answer each statement with:
• 1 = True/Yes (applies to me)
• 0 = False/No (doesn't apply to me)

Be honest about your preferences, abilities, and interests. There are no right or wrong answers.`,
	questions: [
		// Section 1 - Naturalistic Intelligence (10 questions)
		{
			id: 'mi-1',
			category: 'naturalistic',
			text: 'I enjoy categorizing things by common traits',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-2',
			category: 'naturalistic',
			text: 'Ecological (environmental) issues are important to me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-3',
			category: 'naturalistic',
			text: 'Hiking and camping are enjoyable activities',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-4',
			category: 'naturalistic',
			text: 'I enjoy working on a garden',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-5',
			category: 'naturalistic',
			text: 'I believe preserving (saving/keeping) our National Parks is important',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-6',
			category: 'naturalistic',
			text: 'Putting things in hierarchies (system of levels) makes sense to me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-7',
			category: 'naturalistic',
			text: 'Animals are important in my life',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-8',
			category: 'naturalistic',
			text: 'My home has a recycling system in place',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-9',
			category: 'naturalistic',
			text: 'I enjoy studying biology, botany and/or zoology',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-10',
			category: 'naturalistic',
			text: 'I spend a great deal of time outdoors',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 2 - Musical Intelligence (10 questions)
		{
			id: 'mi-11',
			category: 'musical',
			text: 'I easily pick up on patterns',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-12',
			category: 'musical',
			text: 'I focus in on noise and sounds',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-13',
			category: 'musical',
			text: 'Moving to a beat is easy for me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-14',
			category: 'musical',
			text: "I've always been interested in playing an instrument",
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-15',
			category: 'musical',
			text: 'The cadence (rhythm/speed) of poetry intrigues me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-16',
			category: 'musical',
			text: 'I remember things by putting them in a rhyme',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-17',
			category: 'musical',
			text: 'Concentration is difficult while listening to a radio or television',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-18',
			category: 'musical',
			text: 'I enjoy many kinds of music',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-19',
			category: 'musical',
			text: 'Musicals are more interesting than dramatic plays',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-20',
			category: 'musical',
			text: 'Remembering song lyrics is easy for me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 3 - Logical-Mathematical Intelligence (10 questions)
		{
			id: 'mi-21',
			category: 'logical_mathematical',
			text: 'I keep my things neat and orderly',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-22',
			category: 'logical_mathematical',
			text: 'Step-by-step directions are a big help',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-23',
			category: 'logical_mathematical',
			text: 'Solving problems comes easily to me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-24',
			category: 'logical_mathematical',
			text: 'I get easily frustrated with disorganized people',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-25',
			category: 'logical_mathematical',
			text: 'I can complete calculations quickly in my head',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-26',
			category: 'logical_mathematical',
			text: 'Puzzles requiring reasoning are fun',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-27',
			category: 'logical_mathematical',
			text: "I can't begin an assignment until all my questions are answered",
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-28',
			category: 'logical_mathematical',
			text: 'Structure helps me be successful',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-29',
			category: 'logical_mathematical',
			text: 'I find working on a computer spreadsheet or database rewarding',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-30',
			category: 'logical_mathematical',
			text: 'Things have to make sense to me or I am dissatisfied',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 4 - Existential Intelligence (10 questions)
		{
			id: 'mi-31',
			category: 'existential',
			text: 'It is important to see my role in the "big picture" of things',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-32',
			category: 'existential',
			text: 'I enjoy discussing questions about life',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-33',
			category: 'existential',
			text: 'Religion is important to me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-34',
			category: 'existential',
			text: 'I enjoy viewing art masterpieces',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-35',
			category: 'existential',
			text: 'Relaxation and meditation exercises are rewarding',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-36',
			category: 'existential',
			text: 'I like visiting breathtaking sites in nature',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-37',
			category: 'existential',
			text: 'I enjoy reading ancient and modern philosophers',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-38',
			category: 'existential',
			text: 'Learning new things is easier when I understand their value',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-39',
			category: 'existential',
			text: 'I wonder if there are other forms of intelligent life in the universe',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-40',
			category: 'existential',
			text: 'Studying history and ancient culture helps give me perspective',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 5 - Interpersonal Intelligence (10 questions)
		{
			id: 'mi-41',
			category: 'interpersonal',
			text: 'I learn best interacting with others',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-42',
			category: 'interpersonal',
			text: '"The more the merrier"',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-43',
			category: 'interpersonal',
			text: 'Study groups are very productive for me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-44',
			category: 'interpersonal',
			text: 'I enjoy chat rooms',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-45',
			category: 'interpersonal',
			text: 'Participating in politics is important',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-46',
			category: 'interpersonal',
			text: 'Television and radio talk shows are enjoyable',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-47',
			category: 'interpersonal',
			text: 'I am a "team player"',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-48',
			category: 'interpersonal',
			text: 'I dislike working alone',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-49',
			category: 'interpersonal',
			text: 'Clubs and extracurricular activities are fun',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-50',
			category: 'interpersonal',
			text: 'I pay attention to social issues and causes',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 6 - Bodily-Kinesthetic Intelligence (10 questions)
		{
			id: 'mi-51',
			category: 'bodily_kinesthetic',
			text: 'I enjoy making things with my hands',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-52',
			category: 'bodily_kinesthetic',
			text: 'Sitting still for long periods of time is difficult for me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-53',
			category: 'bodily_kinesthetic',
			text: 'I enjoy outdoor games and sports',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-54',
			category: 'bodily_kinesthetic',
			text: 'I value non-verbal communication such as sign language',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-55',
			category: 'bodily_kinesthetic',
			text: 'A fit body is important for a fit mind',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-56',
			category: 'bodily_kinesthetic',
			text: 'Arts and crafts are enjoyable pastimes',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-57',
			category: 'bodily_kinesthetic',
			text: 'Expression through dance is beautiful',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-58',
			category: 'bodily_kinesthetic',
			text: 'I like working with tools',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-59',
			category: 'bodily_kinesthetic',
			text: 'I live an active lifestyle',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-60',
			category: 'bodily_kinesthetic',
			text: 'I learn by doing',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 7 - Linguistic Intelligence (10 questions)
		{
			id: 'mi-61',
			category: 'linguistic',
			text: 'I enjoy reading all kinds of materials',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-62',
			category: 'linguistic',
			text: 'Taking notes helps me remember and understand',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-63',
			category: 'linguistic',
			text: 'I faithfully (routinely/always) contact friends through letters and/or e-mail',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-64',
			category: 'linguistic',
			text: 'It is easy for me to explain my ideas to others',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-65',
			category: 'linguistic',
			text: 'I keep a journal',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-66',
			category: 'linguistic',
			text: 'Word puzzles like crosswords and jumbles are fun',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-67',
			category: 'linguistic',
			text: 'I write for pleasure',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-68',
			category: 'linguistic',
			text: 'I enjoy playing with words like puns, anagrams and spoonerisms',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-69',
			category: 'linguistic',
			text: 'Foreign languages interest me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-70',
			category: 'linguistic',
			text: 'Debates and public speaking are activities I like to participate in',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 8 - Intrapersonal Intelligence (10 questions)
		{
			id: 'mi-71',
			category: 'intrapersonal',
			text: 'I am keenly aware of my moral beliefs',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-72',
			category: 'intrapersonal',
			text: 'I learn best when I have an emotional attachment to the subject',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-73',
			category: 'intrapersonal',
			text: 'Fairness is important to me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-74',
			category: 'intrapersonal',
			text: 'My attitude effects how I learn',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-75',
			category: 'intrapersonal',
			text: 'Social justice issues concern me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-76',
			category: 'intrapersonal',
			text: 'Working alone can be just as productive as working in a group',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-77',
			category: 'intrapersonal',
			text: 'I need to know why I should do something before I agree to do it',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-78',
			category: 'intrapersonal',
			text: 'When I believe in something I will give 100% effort to it',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-79',
			category: 'intrapersonal',
			text: 'I like to be involved in causes that help others',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-80',
			category: 'intrapersonal',
			text: 'I am willing to protest or sign a petition to right a wrong',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		// Section 9 - Visual-Spatial Intelligence (10 questions)
		{
			id: 'mi-81',
			category: 'visual_spatial',
			text: 'I can imagine ideas in my mind',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-82',
			category: 'visual_spatial',
			text: 'Rearranging a room is fun for me',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-83',
			category: 'visual_spatial',
			text: 'I enjoy creating art using varied media',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-84',
			category: 'visual_spatial',
			text: 'I remember well using graphic organizers',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-85',
			category: 'visual_spatial',
			text: 'Performance art can be very gratifying',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-86',
			category: 'visual_spatial',
			text: 'Spreadsheets are great for making charts, graphs and tables',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-87',
			category: 'visual_spatial',
			text: 'Three-dimensional puzzles bring me much enjoyment',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-88',
			category: 'visual_spatial',
			text: 'Music videos are very stimulating',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-89',
			category: 'visual_spatial',
			text: 'I can recall things in mental pictures',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
		{
			id: 'mi-90',
			category: 'visual_spatial',
			text: 'I am good at reading maps, atlases and blueprints',
			options: [0, 1],
			type: TestType.MULTIPLE_INTELLIGENCE,
		},
	],
};

// PSS option labels mapping
const pssOptionLabels: { [key: number]: string } = {
	0: 'Never',
	1: 'Almost Never',
	2: 'Sometimes',
	3: 'Fairly Often',
	4: 'Very Often',
};

// Function to get option label based on test type
const getOptionLabel = (
	option: number | { value: string | number; points: number; text: string },
	testType: string,
): string => {
	// Handle QuestionOption objects (for practical intelligence)
	if (typeof option === 'object' && 'text' in option) {
		return option.text;
	}

	// Handle number options
	const optionValue = typeof option === 'number' ? option : 0;

	if (testType === TestType.STRESS_MANAGEMENT) {
		return pssOptionLabels[optionValue];
	} else if (testType === TestType.LEARNABILITY) {
		// Big-5 agree/disagree labels
		const big5Labels: { [k: number]: string } = {
			1: 'Disagree',
			2: 'Slightly Disagree',
			3: 'Neutral',
			4: 'Slightly Agree',
			5: 'Agree',
		};
		return big5Labels[optionValue];
	} else if (testType === TestType.MBTI) {
		// For MBTI, option text is already in the option object
		return optionValue.toString();
	} else if (testType === TestType.MULTIPLE_INTELLIGENCE) {
		// Binary labels for Multiple Intelligence
		const miLabels: { [k: number]: string } = {
			0: "False/No (Doesn't apply to me)",
			1: 'True/Yes (Applies to me)',
		};
		return miLabels[optionValue];
	}
	return optionValue.toString(); // For practical intelligence test
};

// Mock data for SWOT Analysis test
const mockSWOTTest: Test = {
	id: 'swot-test-1',
	type: TestType.SWOT,
	title: 'SWOT Analysis Assessment',
	description:
		'SWOT Analysis is a strategic planning tool that helps you identify your Strengths, Weaknesses, Opportunities, and Threats.',
	questions: [
		// STRENGTHS
		{
			id: 'str_1',
			category: 'STRENGTHS',
			text: 'What benefits do you have which others do not have? This could include skills, education, or connections.',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'str_2',
			category: 'STRENGTHS',
			text: 'What are you better at than anyone else?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'str_3',
			category: 'STRENGTHS',
			text: 'What personal resources do you have access to?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'str_4',
			category: 'STRENGTHS',
			text: 'What do other people see as your strengths?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'str_5',
			category: 'STRENGTHS',
			text: 'Which achievements are you most proud of?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'str_6',
			category: 'STRENGTHS',
			text: 'What values do you believe in that others fail to show?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'str_7',
			category: 'STRENGTHS',
			text: 'Are you part of a network no one else is involved in? What connections do you have with powerful people?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		// WEAKNESSES
		{
			id: 'weak_1',
			category: 'WEAKNESSES',
			text: 'What work do you usually avoid because of lack of confidence?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'weak_2',
			category: 'WEAKNESSES',
			text: 'What do people think your weaknesses are?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'weak_3',
			category: 'WEAKNESSES',
			text: 'Are you happy with your education and skills training?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'weak_4',
			category: 'WEAKNESSES',
			text: 'Do you have any negative work habits?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'weak_5',
			category: 'WEAKNESSES',
			text: 'Which of your personality traits hold you back?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		// OPPORTUNITIES
		{
			id: 'opp_1',
			category: 'OPPORTUNITIES',
			text: 'What new technology can assist you?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'opp_2',
			category: 'OPPORTUNITIES',
			text: 'Can you take advantage of the market in its present state?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'opp_3',
			category: 'OPPORTUNITIES',
			text: 'Do you have a network of strategic contacts to offer good advice or help you?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'opp_4',
			category: 'OPPORTUNITIES',
			text: 'Is any of your competitors failing to do something important? Can you take advantage of it?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'opp_5',
			category: 'OPPORTUNITIES',
			text: 'Is there a need in your company which no one is filling?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'opp_6',
			category: 'OPPORTUNITIES',
			text: 'Could you create an opportunity by offering solutions to problems?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		// THREATS
		{
			id: 'thr_1',
			category: 'THREATS',
			text: 'What hindrances do you currently face at work?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'thr_2',
			category: 'THREATS',
			text: 'Is any of your co-workers competing with you for projects or roles?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'thr_3',
			category: 'THREATS',
			text: 'Is your job changing?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'thr_4',
			category: 'THREATS',
			text: 'Can technological changes threaten your position?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
		{
			id: 'thr_5',
			category: 'THREATS',
			text: 'Could any of your weaknesses lead to threats?',
			options: [],
			type: TestType.SWOT,
			inputType: 'text-input',
			maxLength: 1000,
		},
	],
};

// Helper function to get option value (string or number) from either number or QuestionOption
const getOptionValue = (
	option: number | { value: string | number; points: number; text: string },
): string | number => {
	return typeof option === 'number' ? option : option.value;
};

// Helper function to get a unique key for option mapping
const getOptionKey = (
	option: number | { value: string | number; points: number; text: string },
	index: number,
): string => {
	return typeof option === 'number'
		? option.toString()
		: `${option.value}-${index}`;
};

// Helper function to get alphabetic display label for options (A, B, C, etc.)
const getOptionDisplayLabel = (
	option: number | { value: string | number; points: number; text: string },
	index: number,
	testType: string,
): string => {
	// For MBTI tests, use alphabetic labels regardless of the actual option value
	if (testType === TestType.MBTI) {
		return String.fromCharCode(65 + index); // 65 is ASCII for 'A'
	}

	// For other tests, use the original option value
	return typeof option === 'number'
		? option.toString()
		: option.value.toString();
};

const calculateFinalScore = (
	answers: TestResponse[],
	testType: string,
	testQuestions?: Question[],
): { score: number; interpretation: string } => {
	let totalScore = 0;

	if (testType === TestType.PRACTICAL_INTELLIGENCE) {
		console.log('answers', answers);
		// Filter out undefined responses from skipped questions
		const validAnswers = answers.filter((answer) => answer !== undefined);
		validAnswers.forEach((answer) => {
			// Find the question for this answer
			const question = testQuestions?.find((q) => q.id === answer.questionId);
			if (question && Array.isArray(question.options)) {
				// Find the selected option and get its points
				const selectedOption = question.options.find(
					(opt) =>
						(typeof opt === 'object' ? opt.value : opt) == answer.response,
				);
				if (
					selectedOption &&
					typeof selectedOption === 'object' &&
					'points' in selectedOption
				) {
					totalScore += selectedOption.points;
				} else {
					// Fallback to response value for backward compatibility
					const numericResponse =
						typeof answer.response === 'string'
							? parseInt(answer.response, 10)
							: answer.response;
					totalScore += numericResponse;
				}
			} else {
				// Fallback to response value for backward compatibility
				const numericResponse =
					typeof answer.response === 'string'
						? parseInt(answer.response, 10)
						: answer.response;
				totalScore += numericResponse;
			}
		});

		let interpretation = '';
		if (totalScore >= 35) {
			interpretation = 'Exceptional practical intelligence';
		} else if (totalScore >= 25) {
			interpretation = 'Above average practical intelligence';
		} else if (totalScore >= 15) {
			interpretation = 'Average practical intelligence';
		} else {
			interpretation = 'Below average practical intelligence';
		}

		return { score: totalScore, interpretation };
	} else if (testType === TestType.STRESS_MANAGEMENT) {
		const reverseQuestions = ['sm-4', 'sm-5', 'sm-7', 'sm-8'];

		// Filter out undefined responses from skipped questions
		const validAnswers = answers.filter((answer) => answer !== undefined);
		validAnswers.forEach((answer) => {
			const numericResponse =
				typeof answer.response === 'string'
					? parseInt(answer.response, 10)
					: answer.response;

			if (reverseQuestions.includes(answer.questionId)) {
				totalScore += 4 - numericResponse;
			} else {
				totalScore += numericResponse;
			}
		});

		let interpretation = '';
		if (totalScore >= 27) {
			interpretation =
				"High Perceived Stress: You're experiencing high levels of stress. Consider stress management techniques and professional support.";
		} else if (totalScore >= 14) {
			interpretation =
				"Moderate Perceived Stress: You're experiencing a moderate level of stress. This is common, but consider implementing stress management strategies.";
		} else {
			interpretation =
				"Low Perceived Stress: You're managing stress well. Continue maintaining healthy stress management practices.";
		}

		return { score: totalScore, interpretation };
	} else if (testType === TestType.LEARNABILITY) {
		// Big Five Personality Assessment scoring using IPIP-50 formulas
		// Responses: Q1-Q50 correspond to questions l-1 to l-50

		// Create a map of responses for easy access by question number
		const responseMap: { [key: number]: number } = {};
		answers.forEach((answer) => {
			const questionNum = parseInt(answer.questionId.split('-')[1]);
			const numericResponse =
				typeof answer.response === 'string'
					? parseInt(answer.response, 10)
					: answer.response;
			responseMap[questionNum] = numericResponse;
		});

		// Helper function to get response or 0 if missing
		const Q = (num: number): number => responseMap[num] || 0;

		// Apply IPIP-50 formulas exactly as provided
		const extraversion = Math.max(
			0,
			20 +
				Q(1) -
				Q(6) +
				Q(11) -
				Q(16) +
				Q(21) -
				Q(26) +
				Q(31) -
				Q(36) +
				Q(41) -
				Q(46),
		);
		const agreeableness = Math.max(
			0,
			14 -
				Q(2) +
				Q(7) -
				Q(12) +
				Q(17) -
				Q(22) +
				Q(27) -
				Q(32) +
				Q(37) +
				Q(42) +
				Q(47),
		);
		const conscientiousness = Math.max(
			0,
			14 +
				Q(3) -
				Q(8) +
				Q(13) -
				Q(18) +
				Q(23) -
				Q(28) +
				Q(33) -
				Q(38) +
				Q(43) +
				Q(48),
		);
		const neuroticism = Math.max(
			0,
			38 -
				Q(4) +
				Q(9) -
				Q(14) +
				Q(19) -
				Q(24) -
				Q(29) -
				Q(34) -
				Q(39) -
				Q(44) -
				Q(49),
		);
		const openness = Math.max(
			0,
			8 +
				Q(5) -
				Q(10) +
				Q(15) -
				Q(20) +
				Q(25) -
				Q(30) +
				Q(35) +
				Q(40) +
				Q(45) +
				Q(50),
		);

		// Calculate dimension scores
		const dimensionScores = {
			extraversion,
			agreeableness,
			conscientiousness,
			neuroticism,
			openness,
		};

		// Calculate overall score as average of all dimensions
		const totalScore = Math.round(
			Object.values(dimensionScores).reduce((sum, score) => sum + score, 0) / 5,
		);

		// Generate interpretation based on IPIP-50 norms
		const interpretations: string[] = [];
		Object.entries(dimensionScores).forEach(([dimension, score]) => {
			const dimensionName =
				dimension.charAt(0).toUpperCase() + dimension.slice(1);
			let level = '';
			let percentile = '';

			// IPIP-50 scoring ranges (approximate)
			if (dimension === 'extraversion') {
				if (score >= 37) {
					level = 'Very High';
					percentile = '(85th+ percentile)';
				} else if (score >= 31) {
					level = 'High';
					percentile = '(70th-84th percentile)';
				} else if (score >= 25) {
					level = 'Average';
					percentile = '(30th-69th percentile)';
				} else if (score >= 19) {
					level = 'Low';
					percentile = '(16th-29th percentile)';
				} else {
					level = 'Very Low';
					percentile = '(Below 16th percentile)';
				}
			} else if (dimension === 'agreeableness') {
				if (score >= 35) {
					level = 'Very High';
					percentile = '(85th+ percentile)';
				} else if (score >= 29) {
					level = 'High';
					percentile = '(70th-84th percentile)';
				} else if (score >= 23) {
					level = 'Average';
					percentile = '(30th-69th percentile)';
				} else if (score >= 17) {
					level = 'Low';
					percentile = '(16th-29th percentile)';
				} else {
					level = 'Very Low';
					percentile = '(Below 16th percentile)';
				}
			} else if (dimension === 'conscientiousness') {
				if (score >= 35) {
					level = 'Very High';
					percentile = '(85th+ percentile)';
				} else if (score >= 29) {
					level = 'High';
					percentile = '(70th-84th percentile)';
				} else if (score >= 23) {
					level = 'Average';
					percentile = '(30th-69th percentile)';
				} else if (score >= 17) {
					level = 'Low';
					percentile = '(16th-29th percentile)';
				} else {
					level = 'Very Low';
					percentile = '(Below 16th percentile)';
				}
			} else if (dimension === 'neuroticism') {
				if (score >= 29) {
					level = 'Very High';
					percentile = '(85th+ percentile)';
				} else if (score >= 23) {
					level = 'High';
					percentile = '(70th-84th percentile)';
				} else if (score >= 17) {
					level = 'Average';
					percentile = '(30th-69th percentile)';
				} else if (score >= 11) {
					level = 'Low';
					percentile = '(16th-29th percentile)';
				} else {
					level = 'Very Low';
					percentile = '(Below 16th percentile)';
				}
			} else if (dimension === 'openness') {
				if (score >= 35) {
					level = 'Very High';
					percentile = '(85th+ percentile)';
				} else if (score >= 29) {
					level = 'High';
					percentile = '(70th-84th percentile)';
				} else if (score >= 23) {
					level = 'Average';
					percentile = '(30th-69th percentile)';
				} else if (score >= 17) {
					level = 'Low';
					percentile = '(16th-29th percentile)';
				} else {
					level = 'Very Low';
					percentile = '(Below 16th percentile)';
				}
			}

			interpretations.push(
				`${dimensionName}: ${score} ${percentile} - ${level}`,
			);
		});

		let overallLevel = '';
		if (totalScore >= 32) {
			overallLevel =
				'Well-developed personality profile across multiple dimensions';
		} else if (totalScore >= 25) {
			overallLevel = 'Balanced personality profile with moderate strengths';
		} else if (totalScore >= 18) {
			overallLevel = 'Average personality profile with areas for development';
		} else {
			overallLevel =
				'Developing personality profile with significant growth opportunities';
		}

		const interpretation = `Big Five Personality Assessment (IPIP-50) Results:

${overallLevel}

DOMAIN SCORES:
${interpretations.join('\n')}

Overall Average Score: ${totalScore}

FORMULA VERIFICATION:
• Extraversion (E) = 20 + Q1 - Q6 + Q11 - Q16 + Q21 - Q26 + Q31 - Q36 + Q41 - Q46 = ${extraversion}
• Agreeableness (A) = 14 - Q2 + Q7 - Q12 + Q17 - Q22 + Q27 - Q32 + Q37 + Q42 + Q47 = ${agreeableness}
• Conscientiousness (C) = 14 + Q3 - Q8 + Q13 - Q18 + Q23 - Q28 + Q33 - Q38 + Q43 + Q48 = ${conscientiousness}
• Neuroticism (N) = 38 - Q4 + Q9 - Q14 + Q19 - Q24 - Q29 - Q34 - Q39 - Q44 - Q49 = ${neuroticism}
• Openness (O) = 8 + Q5 - Q10 + Q15 - Q20 + Q25 - Q30 + Q35 + Q40 + Q45 + Q50 = ${openness}

Note: Scores are calculated using the standard IPIP-50 formulas with automatic reverse-scoring built into the equations.`;

		return { score: totalScore, interpretation };
	} else if (testType === TestType.MBTI) {
		// MBTI scoring using column-based method
		// Column mapping based on question numbers (every 7th starting point)
		const columns = {
			1: { pair: 'E-I', questions: [1, 8, 15, 22, 29, 36, 43, 50, 57, 64] }, // Column 1: E-I
			2: { pair: 'S-N', questions: [2, 9, 16, 23, 30, 37, 44, 51, 58, 65] }, // Column 2: S-N
			3: { pair: 'T-F', questions: [3, 10, 17, 24, 31, 38, 45, 52, 59, 66] }, // Column 3: T-F
			4: { pair: 'J-P', questions: [4, 11, 18, 25, 32, 39, 46, 53, 60, 67] }, // Column 4: J-P
			5: { pair: 'E-I', questions: [5, 12, 19, 26, 33, 40, 47, 54, 61, 68] }, // Column 5: E-I
			6: { pair: 'S-N', questions: [6, 13, 20, 27, 34, 41, 48, 55, 62, 69] }, // Column 6: S-N
			7: { pair: 'T-F', questions: [7, 14, 21, 28, 35, 42, 49, 56, 63, 70] }, // Column 7: T-F
		};

		// Initialize column counters
		const columnCounts: Record<number, { A: number; B: number }> = {
			1: { A: 0, B: 0 },
			2: { A: 0, B: 0 },
			3: { A: 0, B: 0 },
			4: { A: 0, B: 0 },
			5: { A: 0, B: 0 },
			6: { A: 0, B: 0 },
			7: { A: 0, B: 0 },
		};

		// Filter out undefined responses from skipped questions
		const validAnswers = answers.filter((answer) => answer !== undefined);

		// Count A and B responses for each column
		validAnswers.forEach((answer) => {
			const questionNum = parseInt(answer.questionId.split('-')[1]);
			const responseValue = answer.response.toString();

			// Find which column this question belongs to
			for (const [columnNum, columnData] of Object.entries(columns)) {
				if (columnData.questions.includes(questionNum)) {
					const columnIndex = parseInt(columnNum);

					// Map responses to A/B based on MBTI preference pairs
					// For E-I columns (1, 5): E responses count as A, I responses count as B
					// For S-N columns (2, 6): S responses count as A, N responses count as B
					// For T-F columns (3, 7): T responses count as A, F responses count as B
					// For J-P column (4): J responses count as A, P responses count as B

					if (columnData.pair === 'E-I') {
						if (responseValue === 'E') columnCounts[columnIndex].A++;
						else if (responseValue === 'I') columnCounts[columnIndex].B++;
					} else if (columnData.pair === 'S-N') {
						if (responseValue === 'S') columnCounts[columnIndex].A++;
						else if (responseValue === 'N') columnCounts[columnIndex].B++;
					} else if (columnData.pair === 'T-F') {
						if (responseValue === 'T') columnCounts[columnIndex].A++;
						else if (responseValue === 'F') columnCounts[columnIndex].B++;
					} else if (columnData.pair === 'J-P') {
						if (responseValue === 'J') columnCounts[columnIndex].A++;
						else if (responseValue === 'P') columnCounts[columnIndex].B++;
					}
					break;
				}
			}
		});

		// Combine columns by MBTI pair
		const pairTotals = {
			'E-I': {
				E: columnCounts[1].A + columnCounts[5].A,
				I: columnCounts[1].B + columnCounts[5].B,
			},
			'S-N': {
				S: columnCounts[2].A + columnCounts[6].A,
				N: columnCounts[2].B + columnCounts[6].B,
			},
			'T-F': {
				T: columnCounts[3].A + columnCounts[7].A,
				F: columnCounts[3].B + columnCounts[7].B,
			},
			'J-P': {
				J: columnCounts[4].A,
				P: columnCounts[4].B,
			},
		};

		// Determine dominant preference in each pair
		const personalityType =
			(pairTotals['E-I'].E >= pairTotals['E-I'].I ? 'E' : 'I') +
			(pairTotals['S-N'].S >= pairTotals['S-N'].N ? 'S' : 'N') +
			(pairTotals['T-F'].T >= pairTotals['T-F'].F ? 'T' : 'F') +
			(pairTotals['J-P'].J >= pairTotals['J-P'].P ? 'J' : 'P');

		// Generate concise interpretation
		const interpretation = `Your MBTI personality type is ${personalityType}.

Preference scores:
• ${
			pairTotals['E-I'].E >= pairTotals['E-I'].I
				? 'Extraversion'
				: 'Introversion'
		} (${pairTotals['E-I'].E >= pairTotals['E-I'].I ? 'E' : 'I'}): ${Math.max(
			pairTotals['E-I'].E,
			pairTotals['E-I'].I,
		)} vs ${Math.min(pairTotals['E-I'].E, pairTotals['E-I'].I)}
• ${pairTotals['S-N'].S >= pairTotals['S-N'].N ? 'Sensing' : 'Intuition'} (${
			pairTotals['S-N'].S >= pairTotals['S-N'].N ? 'S' : 'N'
		}): ${Math.max(pairTotals['S-N'].S, pairTotals['S-N'].N)} vs ${Math.min(
			pairTotals['S-N'].S,
			pairTotals['S-N'].N,
		)}
• ${pairTotals['T-F'].T >= pairTotals['T-F'].F ? 'Thinking' : 'Feeling'} (${
			pairTotals['T-F'].T >= pairTotals['T-F'].F ? 'T' : 'F'
		}): ${Math.max(pairTotals['T-F'].T, pairTotals['T-F'].F)} vs ${Math.min(
			pairTotals['T-F'].T,
			pairTotals['T-F'].F,
		)}
• ${pairTotals['J-P'].J >= pairTotals['J-P'].P ? 'Judging' : 'Perceiving'} (${
			pairTotals['J-P'].J >= pairTotals['J-P'].P ? 'J' : 'P'
		}): ${Math.max(pairTotals['J-P'].J, pairTotals['J-P'].P)} vs ${Math.min(
			pairTotals['J-P'].J,
			pairTotals['J-P'].P,
		)}`;

		// Return a numeric score based on total responses for consistency with other tests
		const totalResponses = validAnswers.length;
		return { score: totalResponses, interpretation };
	} else if (testType === TestType.EMOTIONAL_INTELLIGENCE) {
		// Calculate scores for each domain
		const domainScores = {
			emotional_awareness: 0,
			emotional_management: 0,
			social_emotional_awareness: 0,
			relationship_management: 0,
		};

		// Filter out undefined responses from skipped questions
		const validAnswers = answers.filter((answer) => answer !== undefined);

		// Calculate domain scores
		validAnswers.forEach((answer) => {
			const numericResponse =
				typeof answer.response === 'string'
					? parseInt(answer.response, 10)
					: answer.response;

			// Find the question to get its category
			const question = testQuestions?.find((q) => q.id === answer.questionId);
			if (question && question.category) {
				const category = question.category as keyof typeof domainScores;
				if (category in domainScores) {
					domainScores[category] += numericResponse;
				}
			}
			totalScore += numericResponse;
		});

		// Create concise domain-specific interpretations
		const getDomainInterpretation = (domain: string, score: number): string => {
			const domainName = domain
				.replace(/_/g, ' ')
				.replace(/\b\w/g, (l) => l.toUpperCase());

			let description = '';

			if (score >= 35) {
				description = 'Leverage to develop weaker areas';
			} else if (score >= 25) {
				description = 'Consider strengthening';
			} else {
				description = 'Requires attention for development';
			}

			return `${domainName}: ${score}/40 (${description})`;
		};

		// Generate concise interpretations for each domain
		const domainInterpretations = Object.entries(domainScores).map(
			([domain, score]) => getDomainInterpretation(domain, score),
		);

		// Calculate overall assessment
		const averageScore = totalScore / 40;
		let overallLevel = '';

		if (averageScore >= 3.5) {
			overallLevel = 'Enhanced Emotional Intelligence';
		} else if (averageScore >= 2.5) {
			overallLevel = 'Effective Emotional Intelligence';
		} else {
			overallLevel = 'Developing Emotional Intelligence';
		}

		const interpretation = `${overallLevel}

Domain Breakdown:
${domainInterpretations.join('\n')}

Total Score: ${totalScore}/160`;

		return { score: totalScore, interpretation };
	} else if (testType === TestType.MULTIPLE_INTELLIGENCE) {
		// Multiple Intelligence scoring using binary method
		const intelligenceScores = {
			naturalistic: 0,
			musical: 0,
			logical_mathematical: 0,
			existential: 0,
			interpersonal: 0,
			bodily_kinesthetic: 0,
			linguistic: 0,
			intrapersonal: 0,
			visual_spatial: 0,
		};

		// Filter out undefined responses from skipped questions
		const validAnswers = answers.filter((answer) => answer !== undefined);

		// Group responses by intelligence type based on question ID ranges
		validAnswers.forEach((answer) => {
			const questionNum = parseInt(answer.questionId.split('-')[1]);
			const response = answer.response as number;

			if (questionNum >= 1 && questionNum <= 10) {
				intelligenceScores.naturalistic += response;
			} else if (questionNum >= 11 && questionNum <= 20) {
				intelligenceScores.musical += response;
			} else if (questionNum >= 21 && questionNum <= 30) {
				intelligenceScores.logical_mathematical += response;
			} else if (questionNum >= 31 && questionNum <= 40) {
				intelligenceScores.existential += response;
			} else if (questionNum >= 41 && questionNum <= 50) {
				intelligenceScores.interpersonal += response;
			} else if (questionNum >= 51 && questionNum <= 60) {
				intelligenceScores.bodily_kinesthetic += response;
			} else if (questionNum >= 61 && questionNum <= 70) {
				intelligenceScores.linguistic += response;
			} else if (questionNum >= 71 && questionNum <= 80) {
				intelligenceScores.intrapersonal += response;
			} else if (questionNum >= 81 && questionNum <= 90) {
				intelligenceScores.visual_spatial += response;
			}
		});

		// Convert to final scores (multiply by 10 as per guide)
		const finalScores = Object.entries(intelligenceScores).map(
			([key, value]) => ({
				intelligence: key
					.replace('_', '-')
					.replace(/([A-Z])/g, ' $1')
					.trim(),
				score: value * 10,
				description:
					value >= 8
						? 'Leverage to develop weaker areas'
						: value >= 6
						? 'Consider strengthening'
						: 'Requires attention for development',
			}),
		);

		// Calculate total score
		const totalScore = Object.values(intelligenceScores).reduce(
			(sum, score) => sum + score * 10,
			0,
		);

		// Find top 3 intelligences
		const topIntelligences = finalScores
			.sort((a, b) => b.score - a.score)
			.slice(0, 3);

		const interpretation = `Multiple Intelligence Profile

Top 3 Intelligences:
${topIntelligences
	.map(
		(intel, index) =>
			`${index + 1}. ${
				intel.intelligence.charAt(0).toUpperCase() + intel.intelligence.slice(1)
			}: ${intel.score}/100`,
	)
	.join('\n')}

Complete Intelligence Breakdown:
${finalScores
	.map(
		(intel) =>
			`${
				intel.intelligence.charAt(0).toUpperCase() + intel.intelligence.slice(1)
			}: ${intel.score}/100 (${intel.description})`,
	)
	.join('\n')}

Total Score: ${totalScore}/900`;

		return { score: totalScore, interpretation };
	}

	if (testType === TestType.SWOT) {
		// SWOT doesn't have a numeric score, just completion
		const answeredQuestions = answers.filter(
			(answer) =>
				typeof answer.response === 'string' &&
				answer.response.trim().length > 0,
		).length;

		const interpretation = `SWOT Analysis completed with ${answeredQuestions} out of 24 questions answered.

Your responses have been recorded and will help in understanding your:
• Strengths: Internal positive attributes
• Weaknesses: Internal areas for improvement  
• Opportunities: External positive possibilities
• Threats: External challenges to address

This analysis provides valuable insights for personal and professional development planning.`;

		return { score: 100, interpretation }; // Set score to 100 for completion
	}

	return { score: 0, interpretation: 'Invalid test type' };
};

const TestPage: React.FC = () => {
	const { testType } = useParams<{ testType: string }>();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [currentTest, setCurrentTest] = useState<Test | null>(null);
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [responses, setResponses] = useState<TestResponse[]>([]);
	const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isQuestionPaletteOpen, setIsQuestionPaletteOpen] = useState(false);

	const user = useSelector((state: RootState) => state.auth.user);
	const [submitTestResult] = useSubmitTestResultMutation();

	// Fetch user test scores from API
	const { refetch: refetchTestScores } = useGetUserTestScoresQuery(
		user?._id || '',
		{
			skip: !user?._id,
		},
	);

	// Function to get total time for each test type in seconds
	const getTotalTimeForTestType = (type: string): number => {
		switch (type) {
			case TestType.PRACTICAL_INTELLIGENCE:
				return 10 * 60; // 10 minutes
			case TestType.STRESS_MANAGEMENT:
				return 5 * 60; // 5 minutes
			case TestType.LEARNABILITY:
				return 10 * 60; // 10 minutes
			case TestType.MBTI:
				return 25 * 60; // 25 minutes for 70 questions
			case TestType.EMOTIONAL_INTELLIGENCE:
				return 15 * 60; // 15 minutes for 40 questions
			case TestType.MULTIPLE_INTELLIGENCE:
				return 25 * 60; // 25 minutes for 90 questions
			case TestType.SWOT:
				return 20 * 60; // 20 minutes for SWOT analysis
			default:
				return 60 * 60; // 60 minutes default
		}
	};

	const handleTestSubmit = useCallback(async () => {
		if (!currentTest || !user || isSubmitting) return;

		const remainingQuestions = responses.filter(
			(response) => response && response.response !== undefined,
		).length;
		if (remainingQuestions < currentTest.questions.length) {
			dispatch(
				showError('Please answer all questions before submitting the test.'),
			);
			return;
		}

		setIsSubmitting(true);

		try {
			const { score, interpretation } = calculateFinalScore(
				responses,
				currentTest.type,
				currentTest.questions,
			);

			const testResult = {
				testId: currentTest.type, // Use the test type instead of id
				score,
				interpretation,
				responses,
				completedAt: new Date().toISOString(),
			};

			// Submit test result to API
			const result = await submitTestResult(testResult).unwrap();

			if (result.statusCode === '10000') {
				dispatch(
					showSuccess(
						'Test submitted successfully! Your results have been saved.',
					),
				);

				// Handle navigation after successful API submission
				if (user?._id && testType) {
					// Convert hyphens back to underscores and keep lowercase for enum value matching
					const normalizedTestType = testType.replace(/-/g, '_');

					// Refetch user test scores to get updated data from API
					setTimeout(async () => {
						// Refetch test scores to get the latest data
						const { data: updatedTestScores } = await refetchTestScores();

						// Get navigation info using the updated API data
						const nextTestInfo = getNextTest(
							updatedTestScores?.data,
							normalizedTestType,
						);
						const currentTestInfo = getTestByType(normalizedTestType);

						if (nextTestInfo.nextTest) {
							// There's a next test in the current phase - go to test details page
							setTimeout(() => {
								navigate(
									`/test-details/${nextTestInfo.nextTest!.id.replace(
										/_/g,
										'-',
									)}`,
								);
							}, 1000);
						} else if (nextTestInfo.isPhaseComplete && nextTestInfo.showBreak) {
							// Phase 1 completed - show break before Phase 2
							// Get the first test of Phase 2 for the break page navigation
							const firstPhase2Test = PHASE_CONFIG.phase2.tests[0];
							setTimeout(() => {
								navigate(
									`/break?test=${encodeURIComponent(
										currentTestInfo?.name || 'Test',
									)}&next=${encodeURIComponent(
										firstPhase2Test.id.replace(/_/g, '-'),
									)}`,
								);
							}, 1000);
						} else if (nextTestInfo.isAllComplete) {
							// All tests completed - go to dashboard
							setTimeout(() => {
								navigate('/dashboard');
							}, 1000);
						} else {
							// Phase completed but no break needed (Phase 2) or other case - go back to tests page
							setTimeout(() => {
								navigate('/tests');
							}, 1000);
						}
					}, 500); // 500ms delay to ensure API has processed the submission
				} else {
					// Fallback to dashboard
					setTimeout(() => {
						navigate('/dashboard');
					}, 1500);
				}
			} else {
				// Handle case where submission failed
				dispatch(
					showError(
						result.message || 'Test submission failed. Please try again.',
					),
				);
			}
		} catch (error) {
			console.error('Error submitting test result:', error);
			const errorMessage =
				(error as { data?: { message?: string } })?.data?.message ||
				'Failed to submit test result. Please try again.';
			dispatch(showError(errorMessage));
		} finally {
			// Always reset submitting state
			setIsSubmitting(false);
		}
	}, [
		currentTest,
		responses,
		user,
		navigate,
		dispatch,
		submitTestResult,
		isSubmitting,
		testType,
		refetchTestScores,
	]);

	useEffect(() => {
		// In a real app, fetch the test from an API based on testType
		if (testType === TestType.PRACTICAL_INTELLIGENCE) {
			setCurrentTest({ ...mockPracticalIntelligenceTest });
			setTimeRemaining(10 * 60); // 10 minutes
		} else if (testType === TestType.STRESS_MANAGEMENT) {
			setCurrentTest({ ...mockStressManagementTest });
			setTimeRemaining(5 * 60); // 5 minutes
		} else if (testType === TestType.LEARNABILITY) {
			setCurrentTest({ ...mockLearnabilityTest });
			setTimeRemaining(10 * 60); // 10 minutes
		} else if (testType === TestType.MBTI) {
			setCurrentTest({ ...mockMBTITest });
			setTimeRemaining(25 * 60); // 25 minutes
		} else if (testType === TestType.EMOTIONAL_INTELLIGENCE) {
			setCurrentTest({ ...mockEmotionalIntelligenceTest });
			setTimeRemaining(15 * 60); // 15 minutes
		} else if (testType === TestType.MULTIPLE_INTELLIGENCE) {
			setCurrentTest({ ...mockMultipleIntelligenceTest });
			setTimeRemaining(25 * 60); // 25 minutes
		} else if (testType === TestType.SWOT) {
			setCurrentTest({ ...mockSWOTTest });
			setTimeRemaining(20 * 60); // 20 minutes
		}
	}, [testType]);

	useEffect(() => {
		if (timeRemaining === null) return;
		const timer = setInterval(() => {
			setTimeRemaining((prev) => {
				if (prev === null || prev <= 0) {
					clearInterval(timer);
					handleTestSubmit();
					return 0;
				}
				return prev - 1;
			});
		}, 1000);
		return () => clearInterval(timer);
	}, [timeRemaining, handleTestSubmit]);

	const handleNext = useCallback(() => {
		if (!currentTest) return;
		setCurrentQuestionIndex((prev) =>
			Math.min(currentTest.questions.length - 1, prev + 1),
		);
	}, [currentTest]);

	const handlePrevious = useCallback(() => {
		setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
	}, []);

	const handleResponse = useCallback(
		(response: string | number) => {
			if (!currentTest) return;
			const newResponses = [...responses];
			newResponses[currentQuestionIndex] = {
				questionId: currentTest.questions[currentQuestionIndex].id,
				response,
			};
			setResponses(newResponses);
			// if (currentQuestionIndex < currentTest.questions.length - 1) {
			// 	handleNext();
			// }
		},
		[currentTest, currentQuestionIndex, responses],
	);

	if (!currentTest) return <div>Loading...</div>;

	const currentQuestion = currentTest.questions[currentQuestionIndex];
	const formatTime = (seconds: number) => {
		const minutes = Math.floor(seconds / 60);
		const remainingSeconds = seconds % 60;
		return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
	};

	return (
		<div className='min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-14 pb-24 lg:pb-14'>
			{/* Top Navigation Bar */}
			<div className='mb-6 lg:mb-16 flex items-center gap-2 sm:gap-4'>
				<button
					onClick={() => {
						if (
							window.confirm(
								'Are you sure you want to leave the test? Your progress will be lost.',
							)
						) {
							navigate('/tests');
						}
					}}
					className='w-10 h-10 flex items-center justify-center bg-primary-yellow rounded-lg hover:opacity-90 transition-opacity flex-shrink-0'
					title='Back to Dashboard'
				>
					<svg
						className='w-5 h-5'
						fill='none'
						stroke='currentColor'
						viewBox='0 0 24 24'
					>
						<path
							strokeLinecap='round'
							strokeLinejoin='round'
							strokeWidth={2}
							d='M10 19l-7-7m0 0l7-7m-7 7h18'
						/>
					</svg>
				</button>
				<h1 className='text-lg sm:text-xl font-semibold flex-1 truncate'>
					{currentTest.title}
				</h1>
				<div className='text-gray-600 bg-white py-2 px-3 sm:px-5 rounded-lg font-medium text-sm sm:text-base flex-shrink-0'>
					<span className='hidden sm:inline'>No of Questions Completed: </span>
					<span className='sm:hidden'>Q: </span>
					{currentQuestionIndex + 1}/{currentTest.questions.length}
				</div>
			</div>

			{/* Main Content */}
			<div className='flex flex-col lg:flex-row gap-6 lg:gap-14'>
				{/* Left Section: Question and Options */}
				<div className='flex-1 bg-white rounded-lg shadow-sm p-4 sm:p-6 order-1'>
					<SwitchTransition mode='out-in'>
						<CSSTransition
							key={currentQuestionIndex}
							addEndListener={(node: HTMLElement, done: () => void) => {
								node.addEventListener('transitionend', done, false);
							}}
							classNames='question-slide'
						>
							<div className='mb-6 sm:mb-8'>
								{/* Category display for SWOT questions */}
								{currentQuestion.inputType === 'text-input' && (
									<div className='mb-4'>
										<span className='px-3 py-1 bg-primary-yellow text-black rounded-lg font-medium text-sm sm:text-base'>
											{currentQuestion.category}
										</span>
									</div>
								)}
								<p className='text-gray-800 text-base sm:text-lg mb-4 sm:mb-6'>
									{currentQuestionIndex + 1}: {currentQuestion.text}
								</p>

								{/* Conditional rendering based on question type */}
								{currentQuestion.inputType === 'text-input' ? (
									// Text input for SWOT questions
									<div className='space-y-4'>
										<textarea
											value={
												(responses[currentQuestionIndex]?.response as string) ||
												''
											}
											onChange={(e) => handleResponse(e.target.value)}
											placeholder='Please provide a detailed response...'
											className='w-full h-24 sm:h-32 p-3 sm:p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary-yellow focus:border-transparent text-sm sm:text-base'
											maxLength={currentQuestion.maxLength || 1000}
										/>
										<div className='flex justify-between items-center text-sm'>
											<span className='text-gray-500'>
												{
													(
														(responses[currentQuestionIndex]
															?.response as string) || ''
													).length
												}{' '}
												/ {currentQuestion.maxLength || 1000} characters
											</span>
											{(responses[currentQuestionIndex]?.response as string)
												?.length > 0 && (
												<span className='text-green-600 flex items-center gap-1'>
													<svg
														className='w-4 h-4'
														fill='currentColor'
														viewBox='0 0 20 20'
													>
														<path
															fillRule='evenodd'
															d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
															clipRule='evenodd'
														/>
													</svg>
													Answered
												</span>
											)}
										</div>
									</div>
								) : currentTest.type === TestType.PRACTICAL_INTELLIGENCE ||
								  currentTest.type === TestType.MBTI ||
								  currentTest.type === TestType.MULTIPLE_INTELLIGENCE ? (
									// Traditional button options for practical intelligence, MBTI, and Multiple Intelligence
									<div className='space-y-3 sm:space-y-4'>
										{currentQuestion.options.map((option, index) => {
											const optionValue = getOptionValue(option);
											const optionKey = getOptionKey(option, index);
											const displayLabel = getOptionDisplayLabel(
												option,
												index,
												currentTest.type,
											);
											return (
												<button
													key={optionKey}
													onClick={() => handleResponse(optionValue)}
													className={`w-full p-3 sm:p-4 text-left rounded-lg transition-colors border text-sm sm:text-base ${
														responses[currentQuestionIndex]?.response ===
														optionValue
															? 'bg-primary-yellow text-white border-primary-yellow'
															: 'bg-white hover:bg-gray-50 border-gray-200'
													}`}
												>
													<span
														className={`inline-block w-6 h-6 sm:w-8 sm:h-8 rounded-full border text-center leading-6 sm:leading-8 mr-2 sm:mr-3 text-xs sm:text-sm ${
															responses[currentQuestionIndex]?.response ===
															optionValue
																? 'bg-white text-primary-yellow border-white'
																: 'border-gray-300'
														}`}
													>
														{displayLabel}
													</span>
													{getOptionLabel(option, currentTest.type)}
												</button>
											);
										})}
									</div>
								) : (
									// Range selector for stress_management, learnability, and emotional intelligence
									<div className='py-4 sm:py-8'>
										<RangeSelector
											options={currentQuestion.options as number[]}
											selectedValue={
												responses[currentQuestionIndex]?.response !== undefined
													? (responses[currentQuestionIndex]
															?.response as number)
													: null
											}
											onSelect={(value) => handleResponse(value)}
											labels={
												currentTest.type === TestType.STRESS_MANAGEMENT
													? pssOptionLabels
													: currentTest.type === TestType.LEARNABILITY
													? {
															1: 'Disagree',
															2: 'Slightly Disagree',
															3: 'Neutral',
															4: 'Slightly Agree',
															5: 'Agree',
													  }
													: {
															0: 'Never',
															1: 'Rarely',
															2: 'Sometimes',
															3: 'Often',
															4: 'Always',
													  }
											}
										/>
									</div>
								)}
							</div>
						</CSSTransition>
					</SwitchTransition>

					<div className='flex gap-3 sm:gap-6 mt-4 sm:mt-6 pt-4 sm:pt-6'>
						<button
							onClick={handlePrevious}
							disabled={currentQuestionIndex === 0}
							className='px-4 sm:px-6 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base'
						>
							Previous
						</button>
						{currentQuestionIndex === currentTest.questions.length - 1 ? (
							<button
								onClick={handleTestSubmit}
								disabled={isSubmitting}
								className='px-4 sm:px-6 py-2 rounded-lg bg-primary-yellow text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base'
							>
								{isSubmitting ? (
									<>
										<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
										Submitting...
									</>
								) : (
									'Submit Test'
								)}
							</button>
						) : (
							<button
								onClick={handleNext}
								className='px-4 sm:px-6 py-2 rounded-lg bg-primary-yellow text-white hover:opacity-90 text-sm sm:text-base'
							>
								Next
							</button>
						)}
					</div>
				</div>

				{/* Desktop: Right Section */}
				<div className='hidden lg:block w-80 space-y-8 order-2'>
					{/* Timer */}
					<div className='bg-white rounded-lg shadow-sm p-6'>
						<div className='flex justify-center'>
							<CircularProgressBar
								percentage={
									timeRemaining !== null && testType
										? (timeRemaining / getTotalTimeForTestType(testType)) * 100
										: 0
								}
								size={120}
								strokeWidth={10}
								color='#F4CC66'
							>
								<div className='font-bold text-[#00000099]'>
									{timeRemaining !== null ? formatTime(timeRemaining) : 'N/A'}
								</div>
							</CircularProgressBar>
						</div>
						<h3 className='font-bold text-[#00000099] mt-4 text-center'>
							Timer
						</h3>
					</div>

					{/* Question Palette */}
					<div className='bg-white rounded-lg shadow-sm p-4'>
						<h3 className='text-lg font-medium mb-3'>Question Palette</h3>
						<div className='grid grid-cols-6 gap-4'>
							{currentTest.questions.map((_, index) => {
								const isAnswered = responses[index] !== undefined;
								const isCurrent = currentQuestionIndex === index;

								let buttonClasses =
									'w-full aspect-square rounded-md text-xs font-medium transition-all duration-200 ';

								if (isCurrent) {
									// Current question: black text, white background, green border
									buttonClasses +=
										'text-black bg-white border-2 border-[#13AC2A]';
								} else if (isAnswered) {
									// Answered: white text, green background
									buttonClasses += 'text-white bg-[#13AC2A] hover:opacity-90';
								} else {
									// Not answered: white text, red background
									buttonClasses += 'text-white bg-[#F30000] hover:opacity-90';
								}

								return (
									<button
										key={index}
										onClick={() => setCurrentQuestionIndex(index)}
										className={buttonClasses}
									>
										{index + 1}
									</button>
								);
							})}
						</div>
						<div className='mt-12 space-y-2'>
							<div className='flex items-center text-sm'>
								<div className='w-8 h-8 bg-[#13AC2A] rounded-md mr-2'></div>
								<span>Answered</span>
							</div>
							<div className='flex items-center text-sm'>
								<div className='w-8 h-8 bg-[#F30000] rounded-md mr-2'></div>
								<span>Not Answered</span>
							</div>
							<div className='flex items-center text-sm'>
								<div className='w-8 h-8 bg-white border-2 border-[#13AC2A] rounded-md mr-2'></div>
								<span>Current Question</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Mobile: Floating Timer */}
			<div className='lg:hidden fixed bottom-4 right-4 z-50'>
				<div className='bg-white rounded-full shadow-lg p-3 border-2 border-primary-yellow'>
					<div className='font-bold text-[#00000099] text-xs'>
						{timeRemaining !== null ? formatTime(timeRemaining) : 'N/A'}
					</div>
				</div>
			</div>

			{/* Mobile: Collapsible Question Palette */}
			<div className='lg:hidden mt-8 mb-24'>
				{/* Toggle Button */}
				<div className='flex justify-center mb-4'>
					<button
						onClick={() => setIsQuestionPaletteOpen(!isQuestionPaletteOpen)}
						className='bg-white rounded-lg shadow-sm p-3 border border-gray-200 hover:bg-gray-50 transition-all duration-200 flex items-center gap-2'
					>
						<svg
							className={`w-5 h-5 transition-transform duration-200 ${
								isQuestionPaletteOpen ? 'rotate-180' : ''
							}`}
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'
						>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M19 9l-7 7-7-7'
							/>
						</svg>
						<span className='text-sm font-medium'>
							{isQuestionPaletteOpen
								? 'Hide All Questions'
								: 'View All Questions'}
						</span>
						<span className='text-xs text-gray-500'>
							({Object.keys(responses).length}/
							{currentTest?.questions.length || 0} answered)
						</span>
					</button>
				</div>

				{/* Collapsible Content */}
				<div
					className={`overflow-hidden transition-all duration-300 ease-in-out ${
						isQuestionPaletteOpen
							? 'max-h-[600px] opacity-100'
							: 'max-h-0 opacity-0'
					}`}
				>
					<div className='bg-white rounded-lg shadow-sm p-4'>
						<h3 className='text-base font-medium mb-4 text-center'>
							All Questions
						</h3>
						<div className='grid grid-cols-6 sm:grid-cols-8 gap-3'>
							{currentTest?.questions.map((_, index) => {
								const isAnswered = responses[index] !== undefined;
								const isCurrent = currentQuestionIndex === index;

								let buttonClasses =
									'w-full aspect-square rounded-md text-xs font-medium transition-all duration-200 ';

								if (isCurrent) {
									// Current question: black text, white background, green border
									buttonClasses +=
										'text-black bg-white border-2 border-[#13AC2A]';
								} else if (isAnswered) {
									// Answered: white text, green background
									buttonClasses += 'text-white bg-[#13AC2A] hover:opacity-90';
								} else {
									// Not answered: white text, red background
									buttonClasses += 'text-white bg-[#F30000] hover:opacity-90';
								}

								return (
									<button
										key={index}
										onClick={() => {
											setCurrentQuestionIndex(index);
											setIsQuestionPaletteOpen(false); // Close palette after selection
											// Scroll back to question
											window.scrollTo({ top: 0, behavior: 'smooth' });
										}}
										className={buttonClasses}
									>
										{index + 1}
									</button>
								);
							})}
						</div>
						<div className='mt-6 flex justify-center space-x-6 text-sm'>
							<div className='flex items-center'>
								<div className='w-4 h-4 bg-[#13AC2A] rounded-md mr-2'></div>
								<span>Answered</span>
							</div>
							<div className='flex items-center'>
								<div className='w-4 h-4 bg-[#F30000] rounded-md mr-2'></div>
								<span>Not Answered</span>
							</div>
							<div className='flex items-center'>
								<div className='w-4 h-4 bg-white border-2 border-[#13AC2A] rounded-md mr-2'></div>
								<span>Current</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default TestPage;
