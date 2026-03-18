<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class RegistrationService
{
    /**
     * Create a new user together with their default profile.
     * Multi-step write is wrapped in a transaction so the two inserts succeed or fail together.
     */
    public function register(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'program' => $data['program'] ?? null,
                'year' => $data['year'] ?? null,
                'password' => Hash::make($data['password']),
            ]);

            $user->profile()->create([
                'phone_number' => $data['phone_number'] ?? null,
            ]);

            event(new Registered($user));

            return $user;
        });
    }
}
