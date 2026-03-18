<?php

namespace App\Services;

use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class ScheduleService
{
    public function getActiveSchedules(User $user): Collection
    {
        return $user->schedules()
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get();
    }

    public function create(User $user, array $data): Schedule
    {
        return $user->schedules()->create([
            ...$data,
            'is_active' => true,
        ]);
    }

    public function remove(Schedule $schedule): void
    {
        $schedule->update(['is_active' => false]);
    }
}
