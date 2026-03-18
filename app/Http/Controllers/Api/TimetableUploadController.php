<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ConfirmGroupSelectionRequest;
use App\Http\Requests\StoreTimetableUploadRequest;
use App\Services\TimetableUploadService;
use Illuminate\Http\JsonResponse;
use Throwable;

class TimetableUploadController extends Controller
{
    public function __construct(private readonly TimetableUploadService $uploadService) {}

    public function upload(StoreTimetableUploadRequest $request): JsonResponse
    {
        try {
            $result = $this->uploadService->uploadAndDetect($request->user(), $request->file('file'));
        } catch (Throwable $exception) {
            return response()->json([
                'message' => __('messages.upload_parse_failed'),
                'error' => $exception->getMessage(),
                'parsed_schedules' => [],
                'detected_groups' => [],
                'suggested_group' => null,
                'manual_selection_required' => true,
            ], 422);
        }

        return response()->json([
            'message' => __('messages.upload_success'),
            'upload_id' => $result->id,
            'parsed_schedules' => $result->parsed_schedules ?? [],
            'detected_groups' => $result->detected_groups ?? [],
            'suggested_group' => $result->suggested_group,
            'manual_selection_required' => $result->suggested_group === null,
        ], 201);
    }

    public function confirmGroup(ConfirmGroupSelectionRequest $request): JsonResponse
    {
        $result = $this->uploadService->confirmGroup(
            $request->user(),
            (int) $request->validated('upload_id'),
            $request->validated('selected_group'),
            $request->validated('schedules', [])
        );

        return response()->json([
            'message' => __('messages.group_confirmed'),
            ...$result,
        ]);
    }

    public function store(StoreTimetableUploadRequest $request): JsonResponse
    {
        return $this->upload($request);
    }
}
