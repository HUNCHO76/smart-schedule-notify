<?php

namespace App\Enums;

enum NotificationType: string
{
    case Sms = 'sms';
    case Voice = 'voice';
}
