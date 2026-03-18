<?php

namespace App\Models;

use App\Enums\Day;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Schedule extends Model
{
    protected $fillable = [
        'user_id',
        'course_name',
        'group',
        'day',
        'start_time',
        'end_time',
        'room',
        'lecturer',
        'is_active',
    ];

    protected $casts = [
        'day' => Day::class,
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
