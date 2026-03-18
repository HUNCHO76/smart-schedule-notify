<?php

namespace App\Support;

class GroupNameHelper
{
    /**
     * Normalize inconsistent group values like BCS__1 to BCS_1.
     */
    public static function normalize(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $group = strtoupper(trim($value));
        $group = preg_replace('/\s+/', '', $group) ?? $group;
        $group = preg_replace('/_+/', '_', $group) ?? $group;
        $group = trim($group, '_');

        return $group !== '' ? $group : null;
    }

    /**
     * Build a canonical group from profile attributes (program + year).
     */
    public static function fromProfile(?string $program, int|string|null $year): ?string
    {
        if ($program === null || $year === null || $year === '') {
            return null;
        }

        return self::normalize(sprintf('%s_%s', $program, $year));
    }
}
