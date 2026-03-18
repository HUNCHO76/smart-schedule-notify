<?php

namespace App\Models;

use App\Enums\NotificationStatus;
use App\Enums\NotificationType;
use App\Enums\ReminderType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationLog extends Model
{
    protected $fillable = [
        'user_id',
        'schedule_id',
        'notification_type',
        'reminder_type',
        'message',
        'status',
        'sent_at',
    ];

    protected $casts = [
        'notification_type' => NotificationType::class,
        'reminder_type' => ReminderType::class,
        'status' => NotificationStatus::class,
        'sent_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class);
    }
}
