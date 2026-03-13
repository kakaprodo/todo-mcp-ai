import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export type Todo = {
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

type TodosState = {
    items: Todo[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
    isSaving: boolean;
};

const apiBase = '/api/v1/todos';

const requestJson = async <T,>(
    url: string,
    options: RequestInit = {},
): Promise<T> => {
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
        return null as T;
    }

    return response.json();
};

const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
        return error.message;
    }

    return 'Something went wrong. Please try again.';
};

export const fetchTodos = createAsyncThunk<Todo[], void, { rejectValue: string }>(
    'todos/fetchTodos',
    async (_, { rejectWithValue }) => {
        try {
            const payload = await requestJson<{ data: Todo[] }>(apiBase);
            return payload?.data ?? [];
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    },
);

export const createTodo = createAsyncThunk<
    Todo,
    TodoPayload,
    { rejectValue: string }
>('todos/createTodo', async (payload, { rejectWithValue }) => {
    try {
        const response = await requestJson<{ data: Todo }>(apiBase, {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        return response.data;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error));
    }
});

export const updateTodo = createAsyncThunk<
    Todo,
    { id: number; payload: TodoPayload },
    { rejectValue: string }
>('todos/updateTodo', async ({ id, payload }, { rejectWithValue }) => {
    try {
        const response = await requestJson<{ data: Todo }>(
            `${apiBase}/${id}`,
            {
                method: 'PUT',
                body: JSON.stringify(payload),
            },
        );

        return response.data;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error));
    }
});

export const toggleTodo = createAsyncThunk<
    Todo,
    Todo,
    { rejectValue: string }
>('todos/toggleTodo', async (todo, { rejectWithValue }) => {
    try {
        const response = await requestJson<{ data: Todo }>(
            `${apiBase}/${todo.id}`,
            {
                method: 'PUT',
                body: JSON.stringify({
                    is_completed: !todo.is_completed,
                }),
            },
        );

        return response.data;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error));
    }
});

export const deleteTodo = createAsyncThunk<
    number,
    number,
    { rejectValue: string }
>('todos/deleteTodo', async (id, { rejectWithValue }) => {
    try {
        await requestJson(`${apiBase}/${id}`, {
            method: 'DELETE',
        });

        return id;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error));
    }
});

const initialState: TodosState = {
    items: [],
    status: 'idle',
    error: null,
    isSaving: false,
};

const todosSlice = createSlice({
    name: 'todos',
    initialState,
    reducers: {
        clearTodosError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTodos.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchTodos.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchTodos.rejected, (state, action) => {
                state.status = 'failed';
                state.error =
                    action.payload ?? 'Unable to load todos right now.';
            })
            .addCase(createTodo.pending, (state) => {
                state.isSaving = true;
                state.error = null;
            })
            .addCase(createTodo.fulfilled, (state, action) => {
                state.isSaving = false;
                state.items = [action.payload, ...state.items];
            })
            .addCase(createTodo.rejected, (state, action) => {
                state.isSaving = false;
                state.error =
                    action.payload ?? 'Unable to save the todo right now.';
            })
            .addCase(updateTodo.pending, (state) => {
                state.isSaving = true;
                state.error = null;
            })
            .addCase(updateTodo.fulfilled, (state, action) => {
                state.isSaving = false;
                state.items = state.items.map((todo) =>
                    todo.id === action.payload.id ? action.payload : todo,
                );
            })
            .addCase(updateTodo.rejected, (state, action) => {
                state.isSaving = false;
                state.error =
                    action.payload ?? 'Unable to update the todo right now.';
            })
            .addCase(toggleTodo.fulfilled, (state, action) => {
                state.items = state.items.map((todo) =>
                    todo.id === action.payload.id ? action.payload : todo,
                );
            })
            .addCase(toggleTodo.rejected, (state, action) => {
                state.error =
                    action.payload ?? 'Unable to update the todo right now.';
            })
            .addCase(deleteTodo.fulfilled, (state, action) => {
                state.items = state.items.filter(
                    (todo) => todo.id !== action.payload,
                );
            })
            .addCase(deleteTodo.rejected, (state, action) => {
                state.error =
                    action.payload ?? 'Unable to delete the todo right now.';
            });
    },
});

export const { clearTodosError } = todosSlice.actions;

export default todosSlice.reducer;
