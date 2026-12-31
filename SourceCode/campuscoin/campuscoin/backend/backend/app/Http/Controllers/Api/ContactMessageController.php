<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Mail\ContactReplyMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class ContactMessageController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => [
                'required',
                'string',
                'min:2',
                'max:50',
                'regex:/^[A-Za-z\s.\'-]+$/'
            ],
            'email' => [
                'required',
                'email',
                'max:255'
            ],
            'subject' => [
                'required',
                'string',
                'in:question,feedback,suggestion,technical,other'
            ],
            'message' => [
                'required',
                'string',
                'min:10',
                'max:500'
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Please check the form fields.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $contactMessage = ContactMessage::create([
            'name' => trim($request->name),
            'email' => strtolower(trim($request->email)),
            'subject' => $request->subject,
            'message' => trim($request->message),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Message sent successfully.',
            'data' => [
                'id' => $contactMessage->id,
            ],
        ], 201);
    }
    public function index(Request $request)
{
    $messages = ContactMessage::orderByDesc('created_at')->get();

    return response()->json([
        'success' => true,
        'messages' => $messages,
    ]);
}

public function show(Request $request, $id)
{
    $message = ContactMessage::find($id);

    if (!$message) {
        return response()->json([
            'success' => false,
            'message' => 'Contact message not found.',
        ], 404);
    }

    if ($message->status === 'new') {
        $message->status = 'read';
        $message->save();
    }

    return response()->json([
        'success' => true,
        'message' => $message,
    ]);
}

public function reply(Request $request, $id)
{
    $validator = Validator::make($request->all(), [
        'reply' => [
            'required',
            'string',
            'min:2',
            'max:2000',
        ],
    ]);

    if ($validator->fails()) {
        return response()->json([
            'success' => false,
            'message' => 'Please enter a valid reply.',
            'errors' => $validator->errors(),
        ], 422);
    }

    $contactMessage = ContactMessage::find($id);

    if (!$contactMessage) {
        return response()->json([
            'success' => false,
            'message' => 'Contact message not found.',
        ], 404);
    }

    try {
        Mail::to($contactMessage->email)->send(
            new ContactReplyMail(
                $contactMessage->name,
                $contactMessage->subject,
                trim($request->reply)
            )
        );

        $contactMessage->admin_reply = trim($request->reply);
        $contactMessage->status = 'replied';
        $contactMessage->replied_at = now();
        $contactMessage->save();

        return response()->json([
            'success' => true,
            'message' => 'Reply sent successfully.',
            'data' => $contactMessage,
        ]);
    } catch (\Throwable $e) {
        Log::error('Contact reply email failed', [
            'contact_message_id' => $contactMessage->id,
            'error' => $e->getMessage(),
        ]);

        return response()->json([
            'success' => false,
            'message' => 'Unable to send the reply email. Please try again.',
        ], 500);
    }
}
}