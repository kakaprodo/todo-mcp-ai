import { Head } from '@inertiajs/react';
import {
    startTransition,
    useDeferredValue,
    useEffect,
    useState,
    type CSSProperties,
    type FormEvent,
} from 'react';

type Todo = {
    id: number;
    title: string;
    notes: string | null;
    is_completed: boolean;
    due_at: string | null;
    completed_at: string | null;
    created_at: string | null;
    updated_at: string | null;
};

type TodoPayload = {
    title?: string;
    notes?: string | null;
    is_completed?: boolean;
    due_at?: string | null;
};

const apiBase = '/api/v1/todos';

const themeStyles = {
    '--ink': '#1b1410',
    '--paper': '#fbf7f1',
    '--washed': '#f1e8dc',
    '--accent': '#e58a2e',
    '--accent-2': '#2d4f50',
    '--accent-3': '#7e7d6e',
} as CSSProperties;

const formatDate = (value: string | null): string => {
    if (!value) {
        return 'No due date';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'No due date';
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
    }).format(date);
};

const toDateInputValue = (value: string | null): string => {
    if (!value) {
        return '';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return date.toISOString().slice(0, 10);
};

const requestJson = async <T,>(
    url: string,
    options: RequestInit = {},
): Promise<T | null> => {
    const response = await fetch(url, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    });

    if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message =
            payload?.message || 'Something went wrong. Please try again.';
        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
};

export default function Welcome() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [dueDate, setDueDate] = useState('');

    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>(
        'all',
    );
    const [search, setSearch] = useState('');
    const deferredSearch = useDeferredValue(search.trim().toLowerCase());

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editTitle, setEditTitle] = useState('');
    const [editNotes, setEditNotes] = useState('');
    const [editDueDate, setEditDueDate] = useState('');

    useEffect(() => {
        const loadTodos = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const payload = await requestJson<{
                    data: Todo[];
                }>(apiBase);
                const items = payload?.data ?? [];
                setTodos(items);
            } catch (loadError) {
                const message =
                    loadError instanceof Error
                        ? loadError.message
                        : 'Unable to load todos.';
                setError(message);
            } finally {
                setIsLoading(false);
            }
        };

        loadTodos();
    }, []);

    const filteredTodos = todos.filter((todo) => {
        if (filter === 'active' && todo.is_completed) {
            return false;
        }

        if (filter === 'completed' && !todo.is_completed) {
            return false;
        }

        if (!deferredSearch) {
            return true;
        }

        const haystack = `${todo.title} ${todo.notes ?? ''}`.toLowerCase();

        return haystack.includes(deferredSearch);
    });

    const completedCount = todos.filter((todo) => todo.is_completed).length;

    const handleCreate = async (event: FormEvent) => {
        event.preventDefault();

        const trimmedTitle = title.trim();
        const trimmedNotes = notes.trim();

        if (!trimmedTitle) {
            setError('Give your todo a short title first.');
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            const payload = await requestJson<{
                data: Todo;
            }>(apiBase, {
                method: 'POST',
                body: JSON.stringify({
                    title: trimmedTitle,
                    notes: trimmedNotes ? trimmedNotes : null,
                    due_at: dueDate || null,
                }),
            });

            if (payload?.data) {
                startTransition(() => {
                    setTodos((current) => [payload.data, ...current]);
                });
            }

            setTitle('');
            setNotes('');
            setDueDate('');
        } catch (saveError) {
            const message =
                saveError instanceof Error
                    ? saveError.message
                    : 'Unable to save the todo.';
            setError(message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleToggle = async (todo: Todo) => {
        setError(null);

        try {
            const updated = await requestJson<{ data: Todo }>(
                `${apiBase}/${todo.id}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({
                        is_completed: !todo.is_completed,
                    }),
                },
            );

            if (updated?.data) {
                startTransition(() => {
                    setTodos((current) =>
                        current.map((item) =>
                            item.id === todo.id ? updated.data : item,
                        ),
                    );
                });
            }
        } catch (toggleError) {
            const message =
                toggleError instanceof Error
                    ? toggleError.message
                    : 'Unable to update the todo.';
            setError(message);
        }
    };

    const handleDelete = async (todo: Todo) => {
        setError(null);

        try {
            await requestJson(`${apiBase}/${todo.id}`, {
                method: 'DELETE',
            });

            startTransition(() => {
                setTodos((current) =>
                    current.filter((item) => item.id !== todo.id),
                );
            });
        } catch (deleteError) {
            const message =
                deleteError instanceof Error
                    ? deleteError.message
                    : 'Unable to delete the todo.';
            setError(message);
        }
    };

    const beginEdit = (todo: Todo) => {
        setEditingId(todo.id);
        setEditTitle(todo.title);
        setEditNotes(todo.notes ?? '');
        setEditDueDate(toDateInputValue(todo.due_at));
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditTitle('');
        setEditNotes('');
        setEditDueDate('');
    };

    const handleUpdate = async (todoId: number) => {
        const trimmedTitle = editTitle.trim();
        const trimmedNotes = editNotes.trim();

        if (!trimmedTitle) {
            setError('A title is required to save changes.');
            return;
        }

        setError(null);

        try {
            const payload = await requestJson<{ data: Todo }>(
                `${apiBase}/${todoId}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({
                        title: trimmedTitle,
                        notes: trimmedNotes ? trimmedNotes : null,
                        due_at: editDueDate || null,
                    } satisfies TodoPayload),
                },
            );

            if (payload?.data) {
                startTransition(() => {
                    setTodos((current) =>
                        current.map((item) =>
                            item.id === todoId ? payload.data : item,
                        ),
                    );
                });
            }

            cancelEdit();
        } catch (updateError) {
            const message =
                updateError instanceof Error
                    ? updateError.message
                    : 'Unable to update the todo.';
            setError(message);
        }
    };

    return (
        <>
            <Head title="Todo Studio">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=space-grotesk:400,500,600,700&display=swap"
                    rel="stylesheet"
                />
            </Head>
            <div
                className="relative min-h-screen overflow-hidden bg-[color:var(--paper)] text-[color:var(--ink)]"
                style={themeStyles}
            >
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -top-40 left-[-10%] h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(229,138,46,0.35),transparent_70%)] blur-2xl" />
                    <div className="absolute bottom-[-12rem] right-[-6rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(45,79,80,0.35),transparent_70%)] blur-2xl" />
                    <div className="absolute inset-x-0 top-24 mx-auto h-px w-[70%] bg-gradient-to-r from-transparent via-[color:var(--accent-3)] to-transparent opacity-40" />
                </div>

                <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-14 lg:flex-row lg:gap-16 lg:px-10 lg:py-20">
                    <section className="flex w-full flex-col gap-8 lg:max-w-sm">
                        <div className="space-y-4">
                            <p className="text-xs uppercase tracking-[0.4em] text-[color:var(--accent-3)]">
                                Personal workflow
                            </p>
                            <h1 className="text-4xl font-semibold leading-tight lg:text-5xl">
                                Shape your day with calm, focused todos.
                            </h1>
                            <p className="text-base text-[color:var(--accent-2)]">
                                Capture tasks, add the details that matter, and
                                keep only what is in motion.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-[color:var(--washed)] bg-white/70 p-6 shadow-[0_25px_60px_-40px_rgba(27,20,16,0.6)] backdrop-blur">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">
                                    Total todos
                                </span>
                                <span className="text-2xl font-semibold">
                                    {todos.length}
                                </span>
                            </div>
                            <div className="mt-3 flex items-center justify-between text-sm text-[color:var(--accent-2)]">
                                <span>Completed</span>
                                <span>{completedCount}</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-[color:var(--accent-2)]">
                                <span>Active</span>
                                <span>{todos.length - completedCount}</span>
                            </div>
                        </div>
                    </section>

                    <section className="flex w-full flex-1 flex-col gap-6">
                        <form
                            className="rounded-3xl border border-[color:var(--washed)] bg-white/80 p-6 shadow-[0_40px_90px_-60px_rgba(27,20,16,0.7)] backdrop-blur"
                            onSubmit={handleCreate}
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                                <div className="flex-1 space-y-2">
                                    <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                                        New todo
                                    </label>
                                    <input
                                        value={title}
                                        onChange={(event) =>
                                            setTitle(event.target.value)
                                        }
                                        className="w-full rounded-2xl border border-[color:var(--washed)] bg-white px-4 py-3 text-base text-[color:var(--ink)] shadow-sm focus:border-[color:var(--accent)] focus:outline-none"
                                        placeholder="Finish the launch deck"
                                    />
                                </div>
                                <div className="w-full space-y-2 lg:w-48">
                                    <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                                        Due
                                    </label>
                                    <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(event) =>
                                            setDueDate(event.target.value)
                                        }
                                        className="w-full rounded-2xl border border-[color:var(--washed)] bg-white px-3 py-3 text-sm text-[color:var(--ink)] shadow-sm focus:border-[color:var(--accent)] focus:outline-none"
                                    />
                                </div>
                            </div>
                            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center">
                                <textarea
                                    value={notes}
                                    onChange={(event) =>
                                        setNotes(event.target.value)
                                    }
                                    className="min-h-[90px] w-full flex-1 resize-none rounded-2xl border border-[color:var(--washed)] bg-white px-4 py-3 text-sm text-[color:var(--ink)] shadow-sm focus:border-[color:var(--accent)] focus:outline-none"
                                    placeholder="Add context, links, or the next step."
                                />
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="inline-flex h-12 items-center justify-center rounded-2xl bg-[color:var(--accent)] px-6 text-sm font-semibold uppercase tracking-[0.2em] text-white shadow-lg shadow-[rgba(229,138,46,0.35)] transition hover:translate-y-[-1px] hover:bg-[#ec9b44] disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {isSaving ? 'Saving' : 'Add todo'}
                                </button>
                            </div>
                        </form>

                        <div className="flex flex-col gap-3 rounded-3xl border border-[color:var(--washed)] bg-white/70 p-4 shadow-[0_30px_80px_-55px_rgba(27,20,16,0.6)] backdrop-blur lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex flex-wrap items-center gap-2">
                                {(['all', 'active', 'completed'] as const).map(
                                    (value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setFilter(value)}
                                            className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                                                filter === value
                                                    ? 'bg-[color:var(--accent)] text-white'
                                                    : 'bg-white text-[color:var(--accent-2)] hover:bg-[color:var(--washed)]'
                                            }`}
                                        >
                                            {value}
                                        </button>
                                    ),
                                )}
                            </div>
                            <div className="flex w-full items-center gap-2 lg:w-auto">
                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    className="w-full rounded-full border border-[color:var(--washed)] bg-white px-4 py-2 text-sm focus:border-[color:var(--accent)] focus:outline-none lg:w-64"
                                    placeholder="Search todos"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            {error ? (
                                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            ) : null}

                            {isLoading ? (
                                <div className="rounded-3xl border border-[color:var(--washed)] bg-white/80 p-6">
                                    <div className="space-y-3">
                                        <div className="h-5 w-2/3 animate-pulse rounded-full bg-[color:var(--washed)]" />
                                        <div className="h-4 w-1/3 animate-pulse rounded-full bg-[color:var(--washed)]" />
                                        <div className="h-4 w-1/2 animate-pulse rounded-full bg-[color:var(--washed)]" />
                                    </div>
                                </div>
                            ) : filteredTodos.length === 0 ? (
                                <div className="rounded-3xl border border-[color:var(--washed)] bg-white/80 p-6 text-sm text-[color:var(--accent-2)]">
                                    Nothing here yet. Add your first todo to get
                                    started.
                                </div>
                            ) : (
                                filteredTodos.map((todo) => (
                                    <div
                                        key={todo.id}
                                        className={`rounded-3xl border border-[color:var(--washed)] bg-white/85 p-5 shadow-[0_20px_60px_-45px_rgba(27,20,16,0.6)] transition starting:translate-y-2 starting:opacity-0 ${
                                            todo.is_completed
                                                ? 'opacity-75'
                                                : ''
                                        }`}
                                    >
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                            <div className="flex flex-1 gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleToggle(todo)
                                                    }
                                                    className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                                                        todo.is_completed
                                                            ? 'border-[color:var(--accent)] bg-[color:var(--accent)] text-white'
                                                            : 'border-[color:var(--accent-3)] text-transparent'
                                                    }`}
                                                    aria-label="Toggle todo"
                                                >
                                                    <span className="text-xs">
                                                        ✓
                                                    </span>
                                                </button>
                                                <div className="space-y-2">
                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <h3
                                                            className={`text-lg font-semibold ${
                                                                todo.is_completed
                                                                    ? 'line-through'
                                                                    : ''
                                                            }`}
                                                        >
                                                            {todo.title}
                                                        </h3>
                                                        <span className="rounded-full bg-[color:var(--washed)] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[color:var(--accent-2)]">
                                                            {formatDate(
                                                                todo.due_at,
                                                            )}
                                                        </span>
                                                    </div>
                                                    {todo.notes ? (
                                                        <p className="text-sm text-[color:var(--accent-2)]">
                                                            {todo.notes}
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => beginEdit(todo)}
                                                    className="rounded-full border border-[color:var(--washed)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[color:var(--accent-2)] transition hover:border-[color:var(--accent)]"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(todo)
                                                    }
                                                    className="rounded-full border border-transparent bg-[color:var(--accent-2)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#1f393a]"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>

                                        {editingId === todo.id ? (
                                            <div className="mt-5 rounded-2xl border border-[color:var(--washed)] bg-white/90 p-4">
                                                <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                                                    <div className="flex-1 space-y-2">
                                                        <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                                                            Update title
                                                        </label>
                                                        <input
                                                            value={editTitle}
                                                            onChange={(event) =>
                                                                setEditTitle(
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="w-full rounded-2xl border border-[color:var(--washed)] bg-white px-4 py-2 text-sm focus:border-[color:var(--accent)] focus:outline-none"
                                                        />
                                                    </div>
                                                    <div className="w-full space-y-2 lg:w-48">
                                                        <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-3)]">
                                                            Due date
                                                        </label>
                                                        <input
                                                            type="date"
                                                            value={editDueDate}
                                                            onChange={(event) =>
                                                                setEditDueDate(
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="w-full rounded-2xl border border-[color:var(--washed)] bg-white px-3 py-2 text-sm focus:border-[color:var(--accent)] focus:outline-none"
                                                        />
                                                    </div>
                                                </div>
                                                <textarea
                                                    value={editNotes}
                                                    onChange={(event) =>
                                                        setEditNotes(
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="mt-3 min-h-[90px] w-full resize-none rounded-2xl border border-[color:var(--washed)] bg-white px-4 py-3 text-sm focus:border-[color:var(--accent)] focus:outline-none"
                                                />
                                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleUpdate(todo.id)
                                                        }
                                                        className="rounded-full bg-[color:var(--accent)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#ec9b44]"
                                                    >
                                                        Save changes
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={cancelEdit}
                                                        className="rounded-full border border-[color:var(--washed)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[color:var(--accent-2)] transition hover:border-[color:var(--accent-2)]"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
