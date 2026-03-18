<?php

namespace App\Models;

use App\Enums\UploadStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TimetableUpload extends Model
{
    protected $fillable = [
        'user_id',
        'file_name',
        'file_path',
        'status',
        'detected_groups',
        'parsed_schedules',
        'suggested_group',
        'selected_group',
        'confirmed_at',
    ];

    protected $casts = [
        'status' => UploadStatus::class,
        'detected_groups' => 'array',
        'parsed_schedules' => 'array',
        'confirmed_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
