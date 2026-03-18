<?php

namespace App\Services;

use App\Enums\Day;
use App\Models\User;

class DashboardService
{
    public function getStats(User $user): array
    {
        $today = Day::from(now()->dayName);

        return [
            'schedules' => $user->schedules()->where('is_active', true)->count(),
            'todayClasses' => $user->schedules()->where('is_active', true)->where('day', $today)->count(),
            'uploads' => $user->timetableUploads()->count(),
            'notifications' => $user->notificationLogs()->count(),
        ];
    }
}
