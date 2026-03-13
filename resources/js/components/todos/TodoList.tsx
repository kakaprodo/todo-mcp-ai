import type { Todo } from '../../store/todosSlice';
import { formatDate } from './todoFormat';

type TodoListProps = {
    todos: Todo[];
    isLoading: boolean;
    error: string | null;
    filter: 'all' | 'active' | 'completed';
    search: string;
    selectedId: number | null;
    onFilterChange: (value: 'all' | 'active' | 'completed') => void;
    onSearchChange: (value: string) => void;
    onToggle: (todo: Todo) => void;
    onDelete: (todo: Todo) => void;
    onSelect: (todo: Todo) => void;
};

export default function TodoList({
    todos,
    isLoading,
    error,
    filter,
    search,
    selectedId,
    onFilterChange,
    onSearchChange,
    onToggle,
    onDelete,
    onSelect,
}: TodoListProps) {
    return (
        <div className="space-y-3">
            <div className="flex flex-col gap-3 rounded-3xl border border-[color:var(--washed)] bg-white/70 p-4 shadow-[0_30px_80px_-55px_rgba(27,20,16,0.6)] backdrop-blur lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'active', 'completed'] as const).map((value) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => onFilterChange(value)}
                            className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                                filter === value
                                    ? 'bg-[color:var(--accent)] text-white'
                                    : 'bg-white text-[color:var(--accent-2)] hover:bg-[color:var(--washed)]'
                            }`}
                        >
                            {value}
                        </button>
                    ))}
                </div>
                <div className="flex w-full items-center gap-2 lg:w-auto">
                    <input
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        className="w-full rounded-full border border-[color:var(--washed)] bg-white px-4 py-2 text-sm focus:border-[color:var(--accent)] focus:outline-none lg:w-64"
                        placeholder="Search todos"
                    />
                </div>
            </div>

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
            ) : todos.length === 0 ? (
                <div className="rounded-3xl border border-[color:var(--washed)] bg-white/80 p-6 text-sm text-[color:var(--accent-2)]">
                    Nothing here yet. Add your first todo to get started.
                </div>
            ) : (
                todos.map((todo) => (
                    <div
                        key={todo.id}
                        className={`rounded-3xl border border-[color:var(--washed)] bg-white/85 p-5 shadow-[0_20px_60px_-45px_rgba(27,20,16,0.6)] transition starting:translate-y-2 starting:opacity-0 ${
                            todo.is_completed ? 'opacity-75' : ''
                        } ${
                            selectedId === todo.id
                                ? 'ring-2 ring-[color:var(--accent)]'
                                : ''
                        }`}
                    >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex flex-1 gap-4">
                                <button
                                    type="button"
                                    onClick={() => onToggle(todo)}
                                    className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                                        todo.is_completed
                                            ? 'border-[color:var(--accent)] bg-[color:var(--accent)] text-white'
                                            : 'border-[color:var(--accent-3)] text-transparent'
                                    }`}
                                    aria-label="Toggle todo"
                                >
                                    <span className="text-xs">✓</span>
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
                                            {formatDate(todo.due_at)}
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
                                    onClick={() => onSelect(todo)}
                                    className="rounded-full border border-[color:var(--washed)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[color:var(--accent-2)] transition hover:border-[color:var(--accent)]"
                                >
                                    Details
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(todo)}
                                    className="rounded-full border border-transparent bg-[color:var(--accent-2)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#1f393a]"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}
