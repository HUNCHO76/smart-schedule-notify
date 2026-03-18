<?php

namespace App\Http\Requests\Auth;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'program' => ['nullable', 'string', 'max:30'],
            'year' => ['nullable', 'integer', 'min:1', 'max:8'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'phone_number' => ['nullable', 'string', 'max:30'],
        ];
    }
}
