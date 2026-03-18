<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Profile extends Model
{
    protected $fillable = [
        'user_id',
        'phone_number',
        'sms_enabled',
        'voice_enabled',
        'reminder_30_min',
        'reminder_10_min',
    ];

    protected $casts = [
        'sms_enabled' => 'boolean',
        'voice_enabled' => 'boolean',
        'reminder_30_min' => 'boolean',
        'reminder_10_min' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
