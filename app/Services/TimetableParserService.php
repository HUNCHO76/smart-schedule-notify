<?php

namespace App\Services;

use App\Support\GroupNameHelper;
use Illuminate\Support\Str;
use Smalot\PdfParser\Parser;
use Throwable;

class TimetableParserService
{
    private const DAY_REGEX = '/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/i';
    private const TIME_RANGE_REGEX = '/\b([01]?\d|2[0-3]):([0-5]\d)\s*(?:-|–|—|to)\s*([01]?\d|2[0-3]):([0-5]\d)\b/u';
    private const COURSE_REGEX = '/\b(?:CYU|CSU)_[0-9]{5}\b/i';
    private const GENERIC_COURSE_REGEX = '/\b[A-Z]{2,6}_[0-9]{4,8}\b/';
    private const ROOM_REGEX = '/\b(?:LAB|TH|ROOM|RM|HALL)[ _-]?[A-Z0-9]+\b/i';
    private const GROUP_REGEX = '/\b([A-Z]+_+\d+)\b/i';

    public function __construct(private readonly Parser $pdfParser) {}

    public function extractText(string $absolutePath): string
    {
        if (! is_file($absolutePath)) {
            return '';
        }

        try {
            $pdf = $this->pdfParser->parseFile($absolutePath);
            $content = $pdf->getText();
        } catch (Throwable) {
            return '';
        }

        return $this->preprocessText($content);
    }

    /**
     * Parse a best-effort list of schedules from extracted timetable text.
     *
     * @return list<array<string, mixed>>
     */
    public function parseSchedules(string $text): array
    {
        $cleaned = $this->preprocessText($text);
        $lines = preg_split('/\r\n|\r|\n/', $cleaned) ?: [];
        $parsed = [];
        $currentDay = null;

        foreach ($lines as $index => $line) {
            $line = trim(preg_replace('/\s+/', ' ', $line) ?? '');

            if ($line === '') {
                continue;
            }

            $dayInLine = $this->extractDay($line);
            if ($dayInLine !== null) {
                $currentDay = $dayInLine;
            }

            if (! preg_match(self::COURSE_REGEX, $line) && ! preg_match(self::GENERIC_COURSE_REGEX, $line)) {
                continue;
            }

            preg_match(self::GROUP_REGEX, $line, $groupMatch);
            preg_match(self::COURSE_REGEX, $line, $courseMatch);
            if (! isset($courseMatch[0])) {
                preg_match(self::GENERIC_COURSE_REGEX, $line, $courseMatch);
            }
            preg_match(self::TIME_RANGE_REGEX, $line, $timeMatch);
            preg_match(self::ROOM_REGEX, $line, $roomMatch);

            if (! isset($timeMatch[0]) && isset($lines[$index + 1])) {
                preg_match(self::TIME_RANGE_REGEX, $lines[$index + 1], $timeMatch);
            }

            $group = GroupNameHelper::normalize($groupMatch[1] ?? null);
            $day = $dayInLine ?? $currentDay;
            $startTime = isset($timeMatch[1], $timeMatch[2]) ? sprintf('%02d:%02d', $timeMatch[1], $timeMatch[2]) : null;
            $endTime = isset($timeMatch[3], $timeMatch[4]) ? sprintf('%02d:%02d', $timeMatch[3], $timeMatch[4]) : null;

            if ($day === null || $startTime === null || $endTime === null) {
                continue;
            }

            $course = $courseMatch[0] ?? $this->guessCourseName($line, $groupMatch[1] ?? '', $day, $timeMatch[0] ?? '');
            $lecturer = $this->extractLecturer($line, $course, $day, $timeMatch[0] ?? '', $roomMatch[0] ?? null, $group);

            $parsed[] = [
                'course_name' => $course,
                'group' => $group,
                'day' => $day,
                'start_time' => $startTime,
                'end_time' => $endTime,
                'room' => $roomMatch[0] ?? null,
                'lecturer' => $lecturer,
            ];
        }

        return $parsed;
    }

    public function preprocessText(string $text): string
    {
        $cleaned = str_replace(["\r\n", "\r"], "\n", $text);
        $cleaned = preg_replace('/[\x{00A0}\x{2000}-\x{200B}\x{202F}\x{205F}\x{3000}]/u', ' ', $cleaned) ?? $cleaned;
        $cleaned = preg_replace('/[ \t]+/u', ' ', $cleaned) ?? $cleaned;

        $cleaned = $this->normalizeBrokenDays($cleaned);
        $cleaned = preg_replace('/\n{3,}/', "\n\n", $cleaned) ?? $cleaned;

        return trim($cleaned);
    }

    private function normalizeBrokenDays(string $text): string
    {
        $patterns = [
            '/\bM\s*o\s*n\s*d\s*a\s*y\b/i' => 'Monday',
            '/\bT\s*u\s*e\s*s\s*d\s*a\s*y\b/i' => 'Tuesday',
            '/\bW\s*e\s*d\s*n\s*e\s*s\s*d\s*a\s*y\b/i' => 'Wednesday',
            '/\bT\s*h\s*u\s*r\s*s\s*d\s*a\s*y\b/i' => 'Thursday',
            '/\bF\s*r\s*i\s*d\s*a\s*y\b/i' => 'Friday',
            '/\bS\s*a\s*t\s*u\s*r\s*d\s*a\s*y\b/i' => 'Saturday',
            '/\bS\s*u\s*n\s*d\s*a\s*y\b/i' => 'Sunday',
        ];

        return preg_replace(array_keys($patterns), array_values($patterns), $text) ?? $text;
    }

    private function extractDay(string $line): ?string
    {
        preg_match(self::DAY_REGEX, $line, $dayMatch);

        return $this->normalizeDay($dayMatch[1] ?? null);
    }

    private function normalizeDay(?string $day): ?string
    {
        if ($day === null) {
            return null;
        }

        $map = [
            'mon' => 'Monday',
            'tue' => 'Tuesday',
            'wed' => 'Wednesday',
            'thu' => 'Thursday',
            'fri' => 'Friday',
            'sat' => 'Saturday',
            'sun' => 'Sunday',
        ];

        $key = Str::lower(substr($day, 0, 3));

        return $map[$key] ?? null;
    }

    private function guessCourseName(string $line, string $group, string $day, string $time): string
    {
        $course = str_ireplace([$group, $day, $time], ' ', $line);
        $course = preg_replace('/\s+/', ' ', trim($course)) ?? trim($course);

        return $course !== '' ? $course : 'Unknown Course';
    }

    private function extractLecturer(
        string $line,
        string $course,
        string $day,
        string $time,
        ?string $room,
        ?string $group
    ): ?string {
        $tokens = [$course, $day, $time, $room, $group];
        $candidate = str_ireplace(array_filter($tokens), ' ', $line);
        $candidate = preg_replace('/\s+/', ' ', trim($candidate)) ?? trim($candidate);

        if ($candidate === '' || strlen($candidate) < 3) {
            return null;
        }

        return $candidate;
    }
}
