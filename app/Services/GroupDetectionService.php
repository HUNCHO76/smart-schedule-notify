<?php

namespace App\Services;

use App\Models\User;
use App\Support\GroupNameHelper;

class GroupDetectionService
{
    /**
     * Supports BCS_1, BCS__2, BCSEC_1, BCSEC__2 and similar variants.
     */
    private const GROUP_REGEX = '/\b([A-Z]+_+\d+)\b/i';

    /**
     * Return unique normalized group identifiers from timetable text.
     *
     * @return list<string>
     */
    public function detectGroups(string $text): array
    {
        preg_match_all(self::GROUP_REGEX, $text, $matches);

        $groups = array_map(
            static fn (string $raw): ?string => GroupNameHelper::normalize($raw),
            $matches[1] ?? []
        );

        $groups = array_values(array_unique(array_filter($groups)));

        sort($groups);

        return $groups;
    }

    public function normalizeGroup(?string $group): ?string
    {
        return GroupNameHelper::normalize($group);
    }

    /**
     * Suggest group based on the authenticated user's profile.
     */
    public function suggestGroupForUser(User $user, array $detectedGroups): ?string
    {
        $userGroup = GroupNameHelper::fromProfile($user->program, $user->year);

        if ($userGroup !== null && in_array($userGroup, $detectedGroups, true)) {
            return $userGroup;
        }

        // If profile is incomplete and exactly one group exists, provide safe default suggestion.
        if ($userGroup === null && count($detectedGroups) === 1) {
            return $detectedGroups[0];
        }

        return null;
    }
}
