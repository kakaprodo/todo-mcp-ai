<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTodoRequest;
use App\Http\Requests\UpdateTodoRequest;
use App\Http\Resources\TodoResource;
use App\Models\Todo;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class TodoController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): AnonymousResourceCollection
    {
        $todos = Todo::query()
            ->latest()
            ->get();

        return TodoResource::collection($todos);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTodoRequest $request): TodoResource
    {
        $data = $request->validated();

        if (! array_key_exists('is_completed', $data)) {
            $data['is_completed'] = false;
        }

        if ($data['is_completed'] === true) {
            $data['completed_at'] = now();
        }

        $todo = Todo::query()->create($data);

        return TodoResource::make($todo);
    }

    /**
     * Display the specified resource.
     */
    public function show(Todo $todo): TodoResource
    {
        return TodoResource::make($todo);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTodoRequest $request, Todo $todo): TodoResource
    {
        $data = $request->validated();

        if (array_key_exists('is_completed', $data)) {
            if ($data['is_completed'] === true) {
                $data['completed_at'] = $todo->completed_at ?? now();
            } else {
                $data['completed_at'] = null;
            }
        }

        $todo->update($data);

        return TodoResource::make($todo->fresh());
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Todo $todo): Response
    {
        $todo->delete();

        return response()->noContent();
    }
}
