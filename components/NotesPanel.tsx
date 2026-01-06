'use client';

import { useState, useEffect } from 'react';
import { saveNote, updateNote } from '@/lib/actions/notes.actions';
import Image from 'next/image';

interface NotesPanelProps {
    companionId: string;
    sessionId?: string;
    initialNote?: Note;
}

const NotesPanel = ({ companionId, sessionId, initialNote }: NotesPanelProps) => {
    const [content, setContent] = useState(initialNote?.content || '');
    const [noteId, setNoteId] = useState(initialNote?.id || '');
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);

    // Auto-save functionality
    useEffect(() => {
        const timer = setTimeout(() => {
            if (content.trim()) {
                handleSave();
            }
        }, 2000); // Auto-save after 2 seconds of inactivity

        return () => clearTimeout(timer);
    }, [content]);

    const handleSave = async () => {
        if (!content.trim()) return;

        setIsSaving(true);
        try {
            if (noteId) {
                // Update existing note
                await updateNote(noteId, content);
            } else {
                // Create new note
                const newNote = await saveNote({
                    companion_id: companionId,
                    session_id: sessionId,
                    content
                });
                if (newNote) {
                    setNoteId(newNote.id);
                }
            }
            setLastSaved(new Date());
        } catch (error) {
            console.error('Error saving note:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const exportNotes = () => {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `notes-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="notes-panel flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <Image src="/icons/note.svg" alt="Notes" width={20} height={20} className="opacity-70" />
                    <h3 className="font-bold text-lg">Session Notes</h3>
                </div>
                <div className="flex items-center gap-2">
                    {isSaving && <span className="text-xs text-muted-foreground">Saving...</span>}
                    {lastSaved && !isSaving && (
                        <span className="text-xs text-muted-foreground">
                            Saved {lastSaved.toLocaleTimeString()}
                        </span>
                    )}
                    <button
                        onClick={exportNotes}
                        className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                        disabled={!content.trim()}
                    >
                        Export
                    </button>
                </div>
            </div>

            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Take notes during your learning session...

Tips:
• Write down key concepts
• Note questions you have
• Summarize important points
• Record examples or insights"
                className="flex-1 w-full p-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none resize-none"
                style={{ minHeight: '300px' }}
            />

            <div className="mt-2 text-xs text-muted-foreground">
                💡 Your notes are automatically saved as you type
            </div>
        </div>
    );
};

export default NotesPanel;
