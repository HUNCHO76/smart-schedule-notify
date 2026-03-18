<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:255'],
            'program' => ['nullable', 'string', 'max:30'],
            'year' => ['nullable', 'integer', 'min:1', 'max:8'],
            'phone_number' => ['nullable', 'string', 'max:30'],
            'sms_enabled' => ['boolean'],
            'voice_enabled' => ['boolean'],
            'reminder_30_min' => ['boolean'],
            'reminder_10_min' => ['boolean'],
        ];
    }
}
