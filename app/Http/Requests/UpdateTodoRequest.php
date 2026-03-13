<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTodoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:160'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'is_completed' => ['nullable', 'boolean'],
            'due_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'A title is required.',
            'title.max' => 'The title may not be greater than 160 characters.',
            'notes.max' => 'Notes may not be greater than 1000 characters.',
            'is_completed.boolean' => 'Completion must be true or false.',
            'due_at.date' => 'The due date must be a valid date.',
        ];
    }
}
