<?php

namespace App\Enums;

enum ReminderType: string
{
    case ThirtyMinutes = '30_min';
    case TenMinutes = '10_min';
}
