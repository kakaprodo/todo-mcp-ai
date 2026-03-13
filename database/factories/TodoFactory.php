<?php

namespace Database\Factories;

use App\Models\Todo;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Todo>
 */
class TodoFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $isCompleted = $this->faker->boolean(30);
        $completedAt = $isCompleted ? $this->faker->dateTimeBetween('-2 weeks', 'now') : null;

        return [
            'title' => $this->faker->sentence(4),
            'notes' => $this->faker->boolean(60) ? $this->faker->paragraph(2) : null,
            'is_completed' => $isCompleted,
            'due_at' => $this->faker->boolean(40) ? $this->faker->dateTimeBetween('now', '+3 weeks') : null,
            'completed_at' => $completedAt,
        ];
    }
}
