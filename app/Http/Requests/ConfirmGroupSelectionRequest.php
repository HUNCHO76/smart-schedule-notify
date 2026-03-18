<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConfirmGroupSelectionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'upload_id' => ['required', 'integer', 'exists:timetable_uploads,id'],
            'selected_group' => ['nullable', 'string', 'max:60'],
            'schedules' => ['nullable', 'array', 'min:1'],
            'schedules.*.course_name' => ['required_with:schedules', 'string', 'max:255'],
            'schedules.*.group' => ['nullable', 'string', 'max:60'],
            'schedules.*.day' => ['required_with:schedules', 'string', 'in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday'],
            'schedules.*.start_time' => ['required_with:schedules', 'regex:/^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/'],
            'schedules.*.end_time' => ['required_with:schedules', 'regex:/^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/'],
            'schedules.*.room' => ['nullable', 'string', 'max:255'],
            'schedules.*.lecturer' => ['nullable', 'string', 'max:255'],
        ];
    }
}
