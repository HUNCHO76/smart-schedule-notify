<?php

namespace App\Enums;

enum NotificationStatus: string
{
    case Sent = 'sent';
    case Pending = 'pending';
    case Failed = 'failed';
}
