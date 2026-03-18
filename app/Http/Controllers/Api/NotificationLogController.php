<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\NotificationLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationLogController extends Controller
{
    public function __construct(private readonly NotificationLogService $notificationLogService) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $this->notificationLogService->getRecentLogs($request->user())
        );
    }
}
