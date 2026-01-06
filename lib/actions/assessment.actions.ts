'use server';

import { auth } from "@clerk/nextjs/server";
import { createSupabaseClient } from "@/lib/supabase";

export const getAssessmentByCompanion = async (companionId: string) => {
    try {
        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from('assessments')
            .select()
            .eq('companion_id', companionId)
            .single();

        if (error) {
            console.error('No assessment found for companion:', error.message);
            return null;
        }

        return data;
    } catch (error) {
        console.error('Error fetching assessment:', error);
        return null;
    }
}

export const submitAssessment = async (
    assessmentId: string,
    companionId: string,
    answers: AssessmentAnswer[]
) => {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error('Unauthorized');

        const supabase = createSupabaseClient();

        // Get the assessment to check answers
        const { data: assessment, error: assessmentError } = await supabase
            .from('assessments')
            .select()
            .eq('id', assessmentId)
            .single();

        if (assessmentError) throw new Error(assessmentError.message);

        // Calculate score
        let score = 0;
        const questions = assessment.questions as AssessmentQuestion[];

        answers.forEach(answer => {
            const question = questions.find(q => q.id === answer.questionId);
            if (question && question.correctAnswer !== undefined) {
                if (question.type === 'multiple_choice' && answer.answer === question.correctAnswer) {
                    score++;
                } else if (question.type === 'true_false' && answer.answer === question.correctAnswer) {
                    score++;
                }
                // Short answer questions don't auto-score
            }
        });

        // Save result
        const { data, error } = await supabase
            .from('assessment_results')
            .insert({
                user_id: userId,
                assessment_id: assessmentId,
                companion_id: companionId,
                score,
                total_questions: questions.length,
                answers
            })
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    } catch (error) {
        console.error('Error submitting assessment:', error);
        return null;
    }
}

export const getAssessmentResults = async (companionId?: string) => {
    try {
        const { userId } = await auth();
        if (!userId) return [];

        const supabase = createSupabaseClient();
        let query = supabase
            .from('assessment_results')
            .select(`
                *,
                companions:companion_id (
                    name,
                    subject,
                    topic
                )
            `)
            .eq('user_id', userId)
            .order('completed_at', { ascending: false });

        if (companionId) {
            query = query.eq('companion_id', companionId);
        }

        const { data, error } = await query;

        if (error) throw new Error(error.message);
        return data || [];
    } catch (error) {
        console.error('Error fetching assessment results:', error);
        return [];
    }
}

export const getUserProgress = async (): Promise<UserProgress> => {
    try {
        const { userId } = await auth();
        if (!userId) {
            return {
                totalSessions: 0,
                totalNotes: 0,
                totalAssessments: 0,
                averageScore: 0,
                completionRate: 0
            };
        }

        const supabase = createSupabaseClient();

        // Get total sessions
        const { data: sessions, error: sessionsError } = await supabase
            .from('session_history')
            .select('id', { count: 'exact' })
            .eq('user_id', userId);

        // Get total notes
        const { data: notes, error: notesError } = await supabase
            .from('notes')
            .select('id', { count: 'exact' })
            .eq('user_id', userId);

        // Get assessment results
        const { data: results, error: resultsError } = await supabase
            .from('assessment_results')
            .select('score, total_questions')
            .eq('user_id', userId);

        const totalSessions = sessions?.length || 0;
        const totalNotes = notes?.length || 0;
        const totalAssessments = results?.length || 0;

        let averageScore = 0;
        if (results && results.length > 0) {
            const totalScore = results.reduce((sum, r) => sum + r.score, 0);
            const totalQuestions = results.reduce((sum, r) => sum + r.total_questions, 0);
            averageScore = totalQuestions > 0 ? (totalScore / totalQuestions) * 100 : 0;
        }

        const completionRate = totalSessions > 0 ? (totalAssessments / totalSessions) * 100 : 0;

        return {
            totalSessions,
            totalNotes,
            totalAssessments,
            averageScore: Math.round(averageScore),
            completionRate: Math.round(completionRate)
        };
    } catch (error) {
        console.error('Error fetching user progress:', error);
        return {
            totalSessions: 0,
            totalNotes: 0,
            totalAssessments: 0,
            averageScore: 0,
            completionRate: 0
        };
    }
}
