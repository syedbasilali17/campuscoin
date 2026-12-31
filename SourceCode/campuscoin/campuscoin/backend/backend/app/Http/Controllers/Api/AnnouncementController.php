<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    public function index(Request $request)
    {
        $today = now()->toDateString();

        $items = Announcement::query()
            ->where('is_active', true)

            // Start date aa chuki ho ya start date set na ho
            ->where(function ($query) use ($today) {
                $query->whereNull('start_date')
                    ->orWhereDate('start_date', '<=', $today);
            })

            ->where(function ($query) use ($today) {
                $query->whereNull('end_date')
                    ->orWhereDate('end_date', '>=', $today);
            })

            ->select([
                'id',
                'title',
                'message',
                'type',
                'start_date',
                'end_date',
                'created_at',
            ])

            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'success' => true,

            'announcements' => $items
                ->where('type', 'announcement')
                ->values(),

            'saving_tips' => $items
                ->where('type', 'saving_tip')
                ->values(),

            'total' => $items->count(),
        ]);
    }
}