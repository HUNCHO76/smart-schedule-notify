<?php

namespace App\Services;

use App\Enums\UploadStatus;
use App\Models\TimetableUpload;
use App\Models\User;
use App\Support\GroupNameHelper;
use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class TimetableUploadService
{
    public function __construct(
        private readonly TimetableParserService $parserService,
        private readonly GroupDetectionService $groupDetectionService
    ) {}

    public function uploadAndDetect(User $user, UploadedFile $file): TimetableUpload
    {
        $path = $file->store('timetables', 'public');
        $absolutePath = Storage::disk('public')->path($path);

        $upload = $user->timetableUploads()->create([
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'status' => UploadStatus::Processing,
        ]);

        $text = $this->parserService->extractText($absolutePath);
        $parsedSchedules = $this->parserService->parseSchedules($text);
        $detectedGroups = $this->groupDetectionService->detectGroups($text);

        foreach ($parsedSchedules as $schedule) {
            $normalized = GroupNameHelper::normalize($schedule['group'] ?? null);
            if ($normalized !== null && ! in_array($normalized, $detectedGroups, true)) {
                $detectedGroups[] = $normalized;
            }
        }

        sort($detectedGroups);

        $suggestedGroup = $this->groupDetectionService->suggestGroupForUser($user, $detectedGroups);

        $upload->update([
            'status' => $parsedSchedules !== [] ? UploadStatus::Pending : UploadStatus::Failed,
            'parsed_schedules' => $parsedSchedules,
            'detected_groups' => $detectedGroups,
            'suggested_group' => $suggestedGroup,
        ]);

        return $upload->fresh();
    }

    /**
     * @return array<string, mixed>
     */
    public function confirmGroup(User $user, int $uploadId, ?string $selectedGroup, array $editedSchedules = []): array
    {
        $upload = TimetableUpload::query()
            ->where('id', $uploadId)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $normalizedSelectedGroup = $this->groupDetectionService->normalizeGroup($selectedGroup);

        $detectedGroups = array_values(array_filter(array_map(
            fn ($group): ?string => $this->groupDetectionService->normalizeGroup((string) $group),
            $upload->detected_groups ?? []
        )));

        if ($normalizedSelectedGroup !== null && $detectedGroups !== [] && ! in_array($normalizedSelectedGroup, $detectedGroups, true)) {
            throw ValidationException::withMessages([
                'selected_group' => 'Selected group does not exist in detected groups.',
            ]);
        }

        $candidateSchedules = $editedSchedules !== []
            ? $this->normalizeScheduleRows($editedSchedules)
            : $this->normalizeScheduleRows($upload->parsed_schedules ?? []);

        $availableGroups = array_values(array_unique(array_filter(array_map(
            fn (array $schedule): ?string => $this->groupDetectionService->normalizeGroup($schedule['group'] ?? null),
            $candidateSchedules
        ))));

        if ($normalizedSelectedGroup === null) {
            if (count($availableGroups) > 1) {
                throw ValidationException::withMessages([
                    'selected_group' => 'Multiple groups found. Please select a group before saving.',
                ]);
            }

            $normalizedSelectedGroup = $availableGroups[0] ?? null;
        }

        $filteredSchedules = $normalizedSelectedGroup === null
            ? $candidateSchedules
            : array_values(array_filter(
                $candidateSchedules,
                fn (array $schedule): bool => ($schedule['group'] ?? null) === $normalizedSelectedGroup
            ));

        if ($filteredSchedules === []) {
            throw ValidationException::withMessages([
                'selected_group' => 'No schedules found for selected group.',
            ]);
        }

        DB::transaction(function () use ($user, $upload, $normalizedSelectedGroup, $filteredSchedules): void {
            $user->schedules()->update(['is_active' => false]);

            foreach ($filteredSchedules as $schedule) {
                $user->schedules()->create([
                    'course_name' => (string) ($schedule['course_name'] ?? 'Unknown Course'),
                    'group' => $schedule['group'] ?? $normalizedSelectedGroup,
                    'day' => (string) ($schedule['day'] ?? 'Monday'),
                    'start_time' => (string) ($schedule['start_time'] ?? '08:00:00'),
                    'end_time' => (string) ($schedule['end_time'] ?? '09:00:00'),
                    'room' => $schedule['room'] ?? null,
                    'lecturer' => $schedule['lecturer'] ?? null,
                    'is_active' => true,
                ]);
            }

            $upload->update([
                'selected_group' => $normalizedSelectedGroup,
                'confirmed_at' => CarbonImmutable::now(),
                'status' => UploadStatus::Completed,
            ]);
        });

        return [
            'upload_id' => $upload->id,
            'selected_group' => $normalizedSelectedGroup,
            'saved_count' => count($filteredSchedules),
            'filtered_schedules' => $filteredSchedules,
        ];
    }

    public function store(User $user, UploadedFile $file): TimetableUpload
    {
        return $this->uploadAndDetect($user, $file);
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function normalizeScheduleRows(array $rows): array
    {
        $normalized = [];

        foreach ($rows as $row) {
            $start = $this->normalizeTime((string) ($row['start_time'] ?? ''));
            $end = $this->normalizeTime((string) ($row['end_time'] ?? ''));

            if ($start === null || $end === null) {
                continue;
            }

            $normalized[] = [
                'course_name' => trim((string) ($row['course_name'] ?? 'Unknown Course')),
                'group' => $this->groupDetectionService->normalizeGroup($row['group'] ?? null),
                'day' => (string) ($row['day'] ?? 'Monday'),
                'start_time' => $start,
                'end_time' => $end,
                'room' => isset($row['room']) ? trim((string) $row['room']) : null,
                'lecturer' => isset($row['lecturer']) ? trim((string) $row['lecturer']) : null,
            ];
        }

        return $normalized;
    }

    private function normalizeTime(string $value): ?string
    {
        $time = trim($value);

        if (! preg_match('/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/', $time, $match)) {
            return null;
        }

        return sprintf('%02d:%02d:%02d', (int) $match[1], (int) $match[2], isset($match[3]) ? (int) $match[3] : 0);
    }
}
