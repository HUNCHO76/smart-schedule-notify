<?php

namespace App\Http\Requests;

use App\Enums\Day;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'course_name' => ['required', 'string', 'max:255'],
            'day' => ['required', Rule::enum(Day::class)],
            'start_time' => ['required', 'string'],
            'end_time' => ['required', 'string'],
            'room' => ['nullable', 'string', 'max:255'],
            'lecturer' => ['nullable', 'string', 'max:255'],
        ];
    }
}
