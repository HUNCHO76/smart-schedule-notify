<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreScheduleRequest;
use App\Models\Schedule;
use App\Services\ScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    public function __construct(private readonly ScheduleService $scheduleService) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $this->scheduleService->getActiveSchedules($request->user())
        );
    }

    public function store(StoreScheduleRequest $request): JsonResponse
    {
        $schedule = $this->scheduleService->create($request->user(), $request->validated());

        return response()->json($schedule, 201);
    }

    public function destroy(Request $request, Schedule $schedule): JsonResponse
    {
        if ($schedule->user_id !== $request->user()->id) {
            return response()->json(['message' => __('messages.forbidden')], 403);
        }

        $this->scheduleService->remove($schedule);

        return response()->json(['message' => __('messages.schedule_removed')]);
    }
}
