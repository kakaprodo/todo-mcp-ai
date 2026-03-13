import { Head } from '@inertiajs/react';
import {
    useDeferredValue,
    useEffect,
    useState


} from 'react';
import type { CSSProperties, FormEvent } from 'react';
import ChatbotPanel from '../components/ChatbotPanel';
import TodoDetail from '../components/todos/TodoDetail';
import TodoList from '../components/todos/TodoList';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
    clearTodosError,
    createTodo,
    deleteTodo,
    fetchTodos,
    toggleTodo,
    updateTodo

} from '../store/todosSlice';
import type { Todo } from '../store/todosSlice';

const themeStyles = {
    '--ink': '#1b1410',
    '--paper': '#fbf7f1',
    '--washed': '#f1e8dc',
    '--accent': '#e58a2e',
    '--accent-2': '#2d4f50',
    '--accent-3': '#7e7d6e',
} as CSSProperties;

export default function Welcome() {
    const dispatch = useAppDispatch();
    const { items: todos, status, error, isSaving } = useAppSelector(
        (state) => state.todos,
    );
    const isLoading = status === 'idle' || status === 'loading';

    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [formError, setFormError] = useState<string | null>(null);

    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>(
        'all',
    );
    const [search, setSearch] = useState('');
    const deferredSearch = useDeferredValue(search.trim().toLowerCase());

    const [selectedId, setSelectedId] = useState<number | null>(null);

    useEffect(() => {
        dispatch(fetchTodos());
    }, [dispatch]);

    useEffect(() => {
        if (selectedId && !todos.some((todo) => todo.id === selectedId)) {
            setSelectedId(null);
        }
    }, [selectedId, todos]);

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
    const selectedTodo =
        todos.find((todo) => todo.id === selectedId) ?? null;

    const handleCreate = async (event: FormEvent) => {
        event.preventDefault();

        const trimmedTitle = title.trim();
        const trimmedNotes = notes.trim();

        if (!trimmedTitle) {
            setFormError('Give your todo a short title first.');

            return;
        }

        try {
            setFormError(null);
            dispatch(clearTodosError());
            await dispatch(
                createTodo({
                    title: trimmedTitle,
                    notes: trimmedNotes ? trimmedNotes : null,
                    due_at: dueDate || null,
                }),
            ).unwrap();

            setTitle('');
            setNotes('');
            setDueDate('');
        } catch {
            setFormError(null);
        }
    };

    const handleToggle = async (todo: Todo) => {
        dispatch(clearTodosError());
        await dispatch(toggleTodo(todo));
    };

    const handleDelete = async (todo: Todo) => {
        dispatch(clearTodosError());
        await dispatch(deleteTodo(todo.id));
    };

    const handleUpdate = async (
        todoId: number,
        payload: Partial<Todo>,
    ): Promise<void> => {
        dispatch(clearTodosError());
        await dispatch(
            updateTodo({
                id: todoId,
                payload: {
                    title: payload.title,
                    notes: payload.notes ?? null,
                    due_at: payload.due_at ?? null,
                },
            }),
        ).unwrap();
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

                <main className="relative mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-14 lg:flex-row lg:gap-12 lg:px-10 lg:py-20">
                    <section className="flex w-full flex-col gap-8 lg:w-1/2">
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

                        <div className="flex gap-5 justify-between items-center rounded-md border border-[color:var(--washed)] bg-white/70 p-6 shadow-[0_25px_60px_-40px_rgba(27,20,16,0.6)] backdrop-blur">
                            <div className="flex gap-2 items-center justify-between">
                                <span className="text-sm font-medium">
                                    Total todos
                                </span>
                                <span className="text-2xl  font-semibold">
                                    {todos.length}
                                </span>
                            </div>
                            <div className=" gap-2 flex items-center justify-between text-sm text-[color:var(--accent-2)]">
                                <span>Completed</span>
                                <span className='font-bold'>{completedCount}</span>
                            </div>
                            <div className=" gap-2 flex items-center justify-between text-sm text-[color:var(--accent-2)]">
                                <span>Active</span>
                                <span className='font-bold'>{todos.length - completedCount}</span>
                            </div>
                        </div>

                        <form
                            className="rounded-md border border-[color:var(--washed)] bg-white/80 p-6 shadow-[0_40px_90px_-60px_rgba(27,20,16,0.7)] backdrop-blur"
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
                                        className="w-full rounded-md border border-[color:var(--washed)] bg-white px-4 py-3 text-base text-[color:var(--ink)] shadow-sm focus:border-[color:var(--accent)] focus:outline-none"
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
                                        className="w-full rounded-md border border-[color:var(--washed)] bg-white px-3 py-3 text-sm text-[color:var(--ink)] shadow-sm focus:border-[color:var(--accent)] focus:outline-none"
                                    />
                                </div>
                            </div>
                            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center">
                                <textarea
                                    value={notes}
                                    onChange={(event) =>
                                        setNotes(event.target.value)
                                    }
                                    className=" w-full flex-1 resize-none rounded-md border border-[color:var(--washed)] bg-white px-4 py-3 text-sm text-[color:var(--ink)] shadow-sm focus:border-[color:var(--accent)] focus:outline-none"
                                    placeholder="Add context, links, or the next step."
                                />
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="inline-flex h-12 items-center justify-center rounded-md bg-[color:var(--accent)] px-6 text-sm font-semibold uppercase tracking-[0.2em] text-white shadow-lg shadow-[rgba(229,138,46,0.35)] transition hover:translate-y-[-1px] hover:bg-[#ec9b44] disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {isSaving ? 'Saving' : 'Add todo'}
                                </button>
                            </div>
                        </form>
                        {formError ? (
                            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {formError}
                            </div>
                        ) : null}

                        <TodoList
                            todos={filteredTodos}
                            isLoading={isLoading}
                            error={error}
                            filter={filter}
                            search={search}
                            selectedId={selectedId}
                            onFilterChange={setFilter}
                            onSearchChange={setSearch}
                            onToggle={handleToggle}
                            onDelete={handleDelete}
                            onSelect={(todo) => setSelectedId(todo.id)}
                        />

                        <TodoDetail
                            todo={selectedTodo}
                            isSaving={isSaving}
                            onUpdate={handleUpdate}
                        />
                    </section>
                    <section className="fixed top-0 right-0">
                        <ChatbotPanel />
                    </section>
                </main>
            </div>
        </>
    );
}
