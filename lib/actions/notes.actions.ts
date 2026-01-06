'use server';

import { auth } from "@clerk/nextjs/server";
import { createSupabaseClient } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export const saveNote = async (noteData: CreateNote) => {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error('Unauthorized');

        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from('notes')
            .insert({
                user_id: userId,
                ...noteData
            })
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    } catch (error) {
        console.error('Error saving note:', error);
        return null;
    }
}

export const updateNote = async (noteId: string, content: string) => {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error('Unauthorized');

        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from('notes')
            .update({
                content,
                updated_at: new Date().toISOString()
            })
            .eq('id', noteId)
            .eq('user_id', userId)
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    } catch (error) {
        console.error('Error updating note:', error);
        return null;
    }
}

export const getNotesBySession = async (sessionId: string) => {
    try {
        const { userId } = await auth();
        if (!userId) return [];

        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from('notes')
            .select()
            .eq('user_id', userId)
            .eq('session_id', sessionId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data || [];
    } catch (error) {
        console.error('Error fetching notes:', error);
        return [];
    }
}

export const getNotesByCompanion = async (companionId: string) => {
    try {
        const { userId } = await auth();
        if (!userId) return [];

        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from('notes')
            .select()
            .eq('user_id', userId)
            .eq('companion_id', companionId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data || [];
    } catch (error) {
        console.error('Error fetching notes:', error);
        return [];
    }
}

export const getAllUserNotes = async () => {
    try {
        const { userId } = await auth();
        if (!userId) return [];

        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from('notes')
            .select(`
                *,
                companions:companion_id (
                    name,
                    subject,
                    topic
                )
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data || [];
    } catch (error) {
        console.error('Error fetching user notes:', error);
        return [];
    }
}

export const deleteNote = async (noteId: string, path: string) => {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error('Unauthorized');

        const supabase = createSupabaseClient();
        const { error } = await supabase
            .from('notes')
            .delete()
            .eq('id', noteId)
            .eq('user_id', userId);

        if (error) throw new Error(error.message);

        revalidatePath(path);
        return true;
    } catch (error) {
        console.error('Error deleting note:', error);
        return false;
    }
}
