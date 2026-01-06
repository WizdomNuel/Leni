'use client';

import { useState } from 'react';
import { submitAssessment } from '@/lib/actions/assessment.actions';
import Image from 'next/image';
import Link from 'next/link';

interface AssessmentProps {
    assessment: Assessment;
    companionId: string;
    companionName: string;
    onComplete?: (result: AssessmentResult | null) => void;
}

const Assessment = ({ assessment, companionId, companionName, onComplete }: AssessmentProps) => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);
    const [result, setResult] = useState<AssessmentResult | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const questions = assessment.questions as AssessmentQuestion[];
    const question = questions[currentQuestion];

    const handleAnswer = (answer: number | boolean | string) => {
        const newAnswers = [...answers];
        const existingIndex = newAnswers.findIndex(a => a.questionId === question.id);

        if (existingIndex >= 0) {
            newAnswers[existingIndex] = { questionId: question.id, answer };
        } else {
            newAnswers.push({ questionId: question.id, answer });
        }

        setAnswers(newAnswers);
    };

    const handleNext = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        }
    };

    const handlePrevious = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1);
        }
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const submittedResult = await submitAssessment(assessment.id, companionId, answers);
        setResult(submittedResult);
        setIsSubmitting(false);
        if (onComplete) {
            onComplete(submittedResult);
        }
    };

    const getCurrentAnswer = () => {
        return answers.find(a => a.questionId === question.id)?.answer;
    };

    if (result) {
        const percentage = (result.score / result.total_questions) * 100;
        const passed = percentage >= 70;

        return (
            <div className="assessment-result rounded-border p-8 text-center">
                <div className={`w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center ${passed ? 'bg-green-100' : 'bg-yellow-100'}`}>
                    <span className="text-4xl">{passed ? '🎉' : '📚'}</span>
                </div>
                <h2 className="text-3xl font-bold mb-2">
                    {passed ? 'Great Job!' : 'Keep Learning!'}
                </h2>
                <p className="text-xl mb-6">
                    You scored <span className="font-bold text-primary">{result.score}</span> out of <span className="font-bold">{result.total_questions}</span>
                </p>
                <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
                    <div
                        className={`h-4 rounded-full ${passed ? 'bg-green-500' : 'bg-yellow-500'}`}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
                <p className="text-muted-foreground mb-6">
                    {passed
                        ? 'Excellent work! You have a strong understanding of the material.'
                        : 'Good effort! Review the material and try again to improve your score.'}
                </p>
                <Link href="/my-journey" className="btn-primary inline-block">
                    View Progress
                </Link>
            </div>
        );
    }

    return (
        <div className="assessment-container rounded-border p-6">
            <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-2xl font-bold">{assessment.title}</h2>
                    <span className="text-sm text-muted-foreground">
                        Question {currentQuestion + 1} of {questions.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    />
                </div>
            </div>

            <div className="question-container mb-8">
                <h3 className="text-xl font-semibold mb-6">{question.question}</h3>

                {question.type === 'multiple_choice' && question.options && (
                    <div className="space-y-3">
                        {question.options.map((option, index) => (
                            <button
                                key={index}
                                onClick={() => handleAnswer(index)}
                                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${getCurrentAnswer() === index
                                        ? 'border-primary bg-primary/10'
                                        : 'border-gray-300 hover:border-primary/50'
                                    }`}
                            >
                                <span className="font-semibold mr-2">{String.fromCharCode(65 + index)}.</span>
                                {option}
                            </button>
                        ))}
                    </div>
                )}

                {question.type === 'true_false' && (
                    <div className="flex gap-4">
                        <button
                            onClick={() => handleAnswer(true)}
                            className={`flex-1 p-6 rounded-lg border-2 font-semibold transition-all ${getCurrentAnswer() === true
                                    ? 'border-primary bg-primary/10'
                                    : 'border-gray-300 hover:border-primary/50'
                                }`}
                        >
                            ✓ True
                        </button>
                        <button
                            onClick={() => handleAnswer(false)}
                            className={`flex-1 p-6 rounded-lg border-2 font-semibold transition-all ${getCurrentAnswer() === false
                                    ? 'border-primary bg-primary/10'
                                    : 'border-gray-300 hover:border-primary/50'
                                }`}
                        >
                            ✗ False
                        </button>
                    </div>
                )}

                {question.type === 'short_answer' && (
                    <textarea
                        value={(getCurrentAnswer() as string) || ''}
                        onChange={(e) => handleAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        className="w-full p-4 rounded-lg border-2 border-gray-300 focus:border-primary focus:outline-none resize-none"
                        rows={4}
                    />
                )}
            </div>

            <div className="flex justify-between">
                <button
                    onClick={handlePrevious}
                    disabled={currentQuestion === 0}
                    className="px-6 py-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
                >
                    Previous
                </button>

                {currentQuestion < questions.length - 1 ? (
                    <button
                        onClick={handleNext}
                        disabled={getCurrentAnswer() === undefined}
                        className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        disabled={answers.length < questions.length || isSubmitting}
                        className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default Assessment;
