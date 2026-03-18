<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class NotificationLogService
{
    public function getRecentLogs(User $user): Collection
    {
        return $user->notificationLogs()
            ->orderBy('sent_at', 'desc')
            ->limit(50)
            ->get();
    }
}
