<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class UserProfileService
{
    public function getProfile(User $user): array
    {
        $profile = $user->profile ?? $user->profile()->create();

        return [
            'full_name' => $user->name,
            'program' => $user->program,
            'year' => $user->year,
            'group' => $user->group,
            'phone_number' => $profile->phone_number ?? '',
            'sms_enabled' => (bool) $profile->sms_enabled,
            'voice_enabled' => (bool) $profile->voice_enabled,
            'reminder_30_min' => (bool) $profile->reminder_30_min,
            'reminder_10_min' => (bool) $profile->reminder_10_min,
        ];
    }

    /**
     * Update the user's name and profile preferences atomically.
     */
    public function updateProfile(User $user, array $data): void
    {
        DB::transaction(function () use ($user, $data) {
            $user->update([
                'name' => $data['full_name'],
                'program' => $data['program'] ?? null,
                'year' => $data['year'] ?? null,
            ]);

            $user->profile()->updateOrCreate(
                ['user_id' => $user->id],
                collect($data)->except(['full_name', 'program', 'year'])->toArray()
            );
        });
    }
}
