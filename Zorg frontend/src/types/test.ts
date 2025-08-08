import { TestTypeValue } from './testTypes';

export interface QuestionOption {
	value: string | number;
	points: number;
	text: string;
}

export interface Question {
	id: string;
	category: string;
	text: string;
	options: number[] | QuestionOption[];
	type: TestTypeValue;
	inputType?: 'multiple-choice' | 'text-input'; // New field to specify question type
	maxLength?: number; // For text input questions
}

export interface TestResponse {
	questionId: string;
	response: string | number;
}

export interface Test {
	id: string;
	type: TestTypeValue;
	title: string;
	description: string;
	timeLimit?: number; // in minutes
	questions: Question[];
}

export interface TestResult {
	testId: TestTypeValue;
	userId: string;
	score: number;
	interpretation: string;
	responses: TestResponse[];
	completedAt: string;
}
