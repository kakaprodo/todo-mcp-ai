import { useEffect, useState } from 'react';
import type { Todo } from '../../store/todosSlice';
import { toDateInputValue } from './todoFormat';

type TodoDetailProps = {
    todo: Todo | null;
    isSaving: boolean;
    onUpdate: (todoId: number, payload: Partial<Todo>) => Promise<void>;
};

export default function TodoDetail({ todo, isSaving, onUpdate }: TodoDetailProps) {
    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [localError, setLocalError] = useState<string | null>(null);

    useEffect(() => {
        if (!todo) {
            setTitle('');
            setNotes('');
            setDueDate('');
            return;
        }

        setTitle(todo.title);
        setNotes(todo.notes ?? '');
        setDueDate(toDateInputValue(todo.due_at));
    }, [todo]);

    if (!todo) {
        return (
            <div className="rounded-3xl border border-[color:var(--washed)] bg-white/80 p-6 text-sm text-[color:var(--accent-2)]">
                Select a todo to view and edit the details.
            </div>
        );
    }

    const handleSave = async () => {
        const trimmedTitle = title.trim();
        const trimmedNotes = notes.trim();

        if (!trimmedTitle) {
            setLocalError('A title is required before saving.');
            return;
        }

        setLocalError(null);
        await onUpdate(todo.id, {
            title: trimmedTitle,
            notes: trimmedNotes ? trimmedNotes : null,
            due_at: dueDate || null,
        });
    };

    return (
        <div className="rounded-3xl border border-[color:var(--washed)] bg-white/85 p-6 shadow-[0_20px_60px_-45px_rgba(27,20,16,0.6)]">
            <div className="mb-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                    Todo detail
                </p>
                <h3 className="text-xl font-semibold">{todo.title}</h3>
            </div>
            <div className="space-y-4">
                {localError ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {localError}
                    </div>
                ) : null}
                <div className="space-y-2">
                    <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                        Title
                    </label>
                    <input
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        className="w-full rounded-2xl border border-[color:var(--washed)] bg-white px-4 py-3 text-sm focus:border-[color:var(--accent)] focus:outline-none"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                        Notes
                    </label>
                    <textarea
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        className="min-h-[120px] w-full resize-none rounded-2xl border border-[color:var(--washed)] bg-white px-4 py-3 text-sm focus:border-[color:var(--accent)] focus:outline-none"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                        Due date
                    </label>
                    <input
                        type="date"
                        value={dueDate}
                        onChange={(event) => setDueDate(event.target.value)}
                        className="w-full rounded-2xl border border-[color:var(--washed)] bg-white px-3 py-3 text-sm focus:border-[color:var(--accent)] focus:outline-none"
                    />
                </div>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="inline-flex items-center justify-center rounded-full bg-[color:var(--accent)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#ec9b44] disabled:cursor-not-allowed disabled:opacity-70"
                >
                    {isSaving ? 'Saving' : 'Save changes'}
                </button>
            </div>
        </div>
    );
}
