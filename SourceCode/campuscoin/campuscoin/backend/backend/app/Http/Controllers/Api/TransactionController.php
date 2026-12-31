<?php



namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;







use App\Models\Transaction;







use App\Models\TransactionHistory;







use App\Models\Category;



use App\Models\AiCategoryFeedback;

use App\Models\TransactionActivity;







use Illuminate\Http\Request;







use Illuminate\Support\Facades\DB;







use Illuminate\Support\Facades\Http;















use Illuminate\Support\Facades\Validator;







use Carbon\Carbon;















class TransactionController extends Controller







{







  







   















    public function index(Request $request)







    {







        $transactions = Transaction::with('category')







            ->where('user_id', $request->user()->id)







            ->orderBy('transaction_date', 'desc')







            ->get();















        return response()->json([







            'success' => true,







            'transactions' => $transactions







        ]);







    }























   













    















    public function store(Request $request)







    {







        $user = $request->user();















        $validated = $request->validate([







            'category_id' => 'required|exists:categories,id',







            'amount' => 'required|numeric|min:0.01',







            'type' => 'required|in:income,expense',







            'description' => 'nullable|string|max:255',



            'ai_suggested_category_id' => 'nullable|exists:categories,id',







            'transaction_date' => 'required|date',







            'is_recurring' => 'nullable|boolean',















            'recurrence_frequency' =>







                'nullable|required_if:is_recurring,true|in:weekly,monthly',







        ]);















        $category = Category::findOrFail(







            $validated['category_id']







        );






















        if (







            $category->user_id !== null &&







            (int) $category->user_id !== (int) $user->id







        ) {







            return response()->json([







                'success' => false,







                'message' => 'You cannot use this category.'







            ], 403);







        }















   






        if ($category->type !== $validated['type']) {







            return response()->json([







                'success' => false,







                'message' =>







                    'Category type does not match transaction type.'







            ], 422);







        }















        $aiSuggestedCategory = null;







        if (!empty($validated['ai_suggested_category_id'])) {



            $aiSuggestedCategory = Category::findOrFail($validated['ai_suggested_category_id']);







            if (



                $aiSuggestedCategory->type !== $validated['type'] ||



                ($aiSuggestedCategory->user_id !== null &&



                    (int) $aiSuggestedCategory->user_id !== (int) $user->id)



            ) {



                return response()->json([



                    'success' => false,



                    'message' => 'Invalid AI suggested category.'



                ], 422);



            }



        }







        $nextRecurringDate = null;















        if ($validated['is_recurring'] ?? false) {







            $date = Carbon::parse(







                $validated['transaction_date']







            );















            if (







                $validated['recurrence_frequency'] === 'weekly'







            ) {







                $nextRecurringDate =







                    $date->copy()->addWeek();







            }















            if (







                $validated['recurrence_frequency'] === 'monthly'







            ) {







                $nextRecurringDate =







                    $date->copy()->addMonthNoOverflow();







            }







        }


















$isDuplicate = false;



$isUnusual = false;



$intelligenceMessages = [];












$duplicateQuery = Transaction::where(



        'user_id',



        $user->id



    )



    ->where(



        'type',



        $validated['type']



    )



    ->where(



        'category_id',



        $category->id



    )



    ->where(



        'amount',



        $validated['amount']



    )



    ->whereDate(



        'transaction_date',



        $validated['transaction_date']



    );







$description =



    trim(



        (string)



        ($validated['description'] ?? '')



    );







if ($description !== '') {



    $duplicateQuery->where(



        'description',



        $description



    );



} else {



    $duplicateQuery->where(function ($query) {



        $query



            ->whereNull('description')



            ->orWhere('description', '');



    });



}







if ($duplicateQuery->exists()) {



    $isDuplicate = true;







    $intelligenceMessages[] =



        'Possible duplicate transaction detected.';



}












if ($validated['type'] === 'expense') {







    $historicalAmounts = Transaction::where(



            'user_id',



            $user->id



        )



        ->where(



            'type',



            'expense'



        )



        ->where(



            'category_id',



            $category->id



        )



        ->orderBy('amount')



        ->pluck('amount')



        ->map(



            fn ($amount) =>



                (float) $amount



        )



        ->values();







    if ($historicalAmounts->count() >= 3) {







        $count =



            $historicalAmounts->count();







        $middle =



            intdiv($count, 2);







        if ($count % 2 === 0) {



            $median =



                (



                    $historicalAmounts[



                        $middle - 1



                    ] +



                    $historicalAmounts[



                        $middle



                    ]



                ) / 2;



        } else {



            $median =



                $historicalAmounts[



                    $middle



                ];



        }







        $newAmount =



            (float)



            $validated['amount'];



















        if (



            $median > 0 &&



            $newAmount >= ($median * 2.5) &&



            ($newAmount - $median) >= 500



        ) {



            $isUnusual = true;







            $intelligenceMessages[] =



                'This expense is significantly higher than your usual ' .



                $category->name .



                ' spending.';



        }



    }



}







$intelligenceMessage =



    !empty($intelligenceMessages)



        ? implode(



            ' ',



            $intelligenceMessages



        )



        : null;















        $transaction = Transaction::create([







            'user_id' => $user->id,















            'category_id' => $category->id,















            'amount' => $validated['amount'],















            'type' => $validated['type'],















            'description' =>







                $validated['description'] ?? null,







            'ai_suggested_category_id' =>







                $aiSuggestedCategory?->id,







                'is_duplicate' =>



    $isDuplicate,







'is_unusual' =>



    $isUnusual,







'intelligence_message' =>



    $intelligenceMessage,



















            'transaction_date' =>







                $validated['transaction_date'],















            'is_recurring' =>







                $validated['is_recurring'] ?? false,















            'recurrence_frequency' =>







                ($validated['is_recurring'] ?? false)







                    ? $validated['recurrence_frequency']







                    : null,















            'next_recurring_date' =>







                $nextRecurringDate,







        ]);















        



        if (



            $aiSuggestedCategory &&



            (int) $aiSuggestedCategory->id !== (int) $category->id &&



            !empty(trim((string) ($validated['description'] ?? '')))



        ) {



            $normalizedDescription = $this->normalizeDescription($validated['description']);







            $feedback = AiCategoryFeedback::firstOrNew([



                'user_id' => $user->id,



                'type' => $validated['type'],



                'normalized_description' => $normalizedDescription,



                'chosen_category_id' => $category->id,



            ]);







            $feedback->description = $validated['description'];



            $feedback->suggested_category_id = $aiSuggestedCategory->id;



            $feedback->correction_count = $feedback->exists



                ? $feedback->correction_count + 1



                : 1;



            $feedback->save();



        }







        $transaction->load('category');















        return response()->json([







            'success' => true,















            'message' =>







                'Transaction added successfully.',















            'transaction' => $transaction







        ], 201);







    }























   





















    public function update(Request $request, $id)







    {







        $user = $request->user();















        $transaction = Transaction::findOrFail($id);






















        if (







            (int) $transaction->user_id !==







            (int) $user->id







        ) {







            return response()->json([







                'success' => false,















                'message' =>







                    'You cannot edit this transaction.'







            ], 403);







        }















        $validated = $request->validate([







            'category_id' => 'required|exists:categories,id',















            'amount' =>







                'required|numeric|min:0.01',















            'type' =>







                'required|in:income,expense',















            'description' =>







                'nullable|string|max:255',















            'transaction_date' =>







                'required|date',















            'is_recurring' =>







                'nullable|boolean',















            'recurrence_frequency' =>







                'nullable|required_if:is_recurring,true|in:weekly,monthly',







        ]);















        $category = Category::findOrFail(







            $validated['category_id']







        );















     







        if (







            $category->user_id !== null &&







            (int) $category->user_id !==







            (int) $user->id







        ) {







            return response()->json([







                'success' => false,















                'message' =>







                    'You cannot use this category.'







            ], 403);







        }























        if ($category->type !== $validated['type']) {







            return response()->json([







                'success' => false,















                'message' =>







                    'Category type does not match transaction type.'







            ], 422);







        }















        $nextRecurringDate = null;















        if ($validated['is_recurring'] ?? false) {







            $date = Carbon::parse(







                $validated['transaction_date']







            );















            if (







                $validated['recurrence_frequency'] ===







                'weekly'







            ) {







                $nextRecurringDate =







                    $date->copy()->addWeek();







            }















            if (







                $validated['recurrence_frequency'] ===







                'monthly'







            ) {







                $nextRecurringDate =







                    $date->copy()->addMonthNoOverflow();







            }







        }















        DB::transaction(function () use (







            $transaction,







            $validated,







            $category,







            $nextRecurringDate







        ) {




















            TransactionHistory::create([







                'transaction_id' =>







                    $transaction->id,















                'user_id' =>







                    $transaction->user_id,















                'category_id' =>







                    $transaction->category_id,















                'amount' =>







                    $transaction->amount,















                'type' =>







                    $transaction->type,















                'description' =>







                    $transaction->description,















                'transaction_date' =>







                    $transaction->transaction_date,















                'is_recurring' =>







                    $transaction->is_recurring,















                'recurrence_frequency' =>







                    $transaction->recurrence_frequency,















                'next_recurring_date' =>







                    $transaction->next_recurring_date,















                'action' => 'updated',















                'action_at' => now(),







            ]);















         






            $transaction->update([







                'category_id' =>







                    $category->id,















                'amount' =>







                    $validated['amount'],















                'type' =>







                    $validated['type'],















                'description' =>







                    $validated['description'] ?? null,















                'transaction_date' =>







                    $validated['transaction_date'],















                'is_recurring' =>







                    $validated['is_recurring'] ?? false,















                'recurrence_frequency' =>







                    ($validated['is_recurring'] ?? false)







                        ? $validated['recurrence_frequency']







                        : null,















                'next_recurring_date' =>







                    $nextRecurringDate,







            ]);







        });















       

        TransactionActivity::create([

            'user_id' => $transaction->user_id,

            'transaction_id' => $transaction->id,

            'activity_type' => 'edited',

            'activity_at' => now(),

        ]);



        $transaction->refresh();















        $transaction->load('category');















        return response()->json([







            'success' => true,















            'message' =>







                'Transaction updated successfully.',















            'transaction' => $transaction







        ]);







    }













































    public function destroy(Request $request, $id)







    {







        $user = $request->user();















        $transaction = Transaction::findOrFail($id);















    






        if (







            (int) $transaction->user_id !==







            (int) $user->id







        ) {







            return response()->json([







                'success' => false,















                'message' =>







                    'You cannot delete this transaction.'







            ], 403);







        }















        DB::transaction(function () use ($transaction) {















            TransactionHistory::create([







                'transaction_id' =>







                    $transaction->id,















                'user_id' =>







                    $transaction->user_id,















                'category_id' =>







                    $transaction->category_id,















                'amount' =>







                    $transaction->amount,















                'type' =>







                    $transaction->type,















                'description' =>







                    $transaction->description,















                'transaction_date' =>







                    $transaction->transaction_date,















                'is_recurring' =>







                    $transaction->is_recurring,















                'recurrence_frequency' =>







                    $transaction->recurrence_frequency,















                'next_recurring_date' =>







                    $transaction->next_recurring_date,















                'action' => 'deleted',















                'action_at' => now(),







            ]);















            $transaction->delete();







        });















        return response()->json([







            'success' => true,















            'message' =>







                'Transaction deleted successfully.'







        ]);







    }




























 














    public function importCsv(Request $request)



{



    $user = $request->user();







    




    $request->validate([



        'file' => 'required|file|mimes:csv,txt|max:2048',



    ]);







    $file = $request->file('file');







    $handle = fopen($file->getRealPath(), 'r');







    if (!$handle) {



        return response()->json([



            'success' => false,



            'message' => 'Could not read CSV file.'



        ], 422);



    }










    $header = fgetcsv($handle);







    if (!$header) {



        fclose($handle);







        return response()->json([



            'success' => false,



            'message' => 'CSV file is empty.'



        ], 422);



    }











    if (isset($header[0])) {



        $header[0] = preg_replace(



            '/^\xEF\xBB\xBF/',



            '',



            $header[0]



        );



    }







    $header = array_map(



        fn ($value) => strtolower(trim($value)),



        $header



    );







    $requiredHeaders = [



        'type',



        'category',



        'amount',



        'description',



        'transaction_date',



    ];







    if ($header !== $requiredHeaders) {



        fclose($handle);







        return response()->json([



            'success' => false,



            'message' =>



                'Invalid CSV format. Required columns: type, category, amount, description, transaction_date.'



        ], 422);



    }









    $availableCategories = Category::where(



        function ($query) use ($user) {



            $query



                ->whereNull('user_id')



                ->orWhere('user_id', $user->id);



        }



    )->get();











    $categoriesByKey = $availableCategories->keyBy(



        function ($category) {



            return strtolower(



                trim($category->type . '|' . $category->name)



            );



        }



    );







    $validRows = [];



    $pendingAiRows = [];



    $errors = [];







    $rowNumber = 1;







    $normalCategoryCount = 0;



    $learnedCategoryCount = 0;



    $aiCategoryCount = 0;










    $normalizeDescription = function ($description) {



        $description = strtolower(trim((string) $description));







        $description = preg_replace(



            '/[^\pL\pN\s]+/u',



            ' ',



            $description



        );







        $description = preg_replace(



            '/****\s****+/',



            ' ',



            $description



        );







        return trim($description);



    };











    $buildRow = function (



        $data,



        $category,



        $aiSuggestedCategoryId = null



    ) use ($user) {



        return [



            'user_id' => $user->id,







            'category_id' => $category->id,







            'amount' => $data['amount'],







            'type' => $data['type'],







            'description' =>



                $data['description'] !== ''



                    ? $data['description']



                    : null,







            'transaction_date' =>



                $data['transaction_date'],







            'ai_suggested_category_id' =>



                $aiSuggestedCategoryId,







            'is_recurring' => false,







            'recurrence_frequency' => null,







            'next_recurring_date' => null,







            'created_at' => now(),







            'updated_at' => now(),



        ];



    };










    while (($row = fgetcsv($handle)) !== false) {



        $rowNumber++;







       

        if (



            count(



                array_filter(



                    $row,



                    fn ($value) =>



                        trim((string) $value) !== ''



                )



            ) === 0



        ) {



            continue;



        }







      



        if (count($row) !== count($requiredHeaders)) {



            $errors[] = [



                'row' => $rowNumber,



                'message' => 'Invalid number of columns.'



            ];







            continue;



        }







        $data = array_combine($header, $row);







        $data = array_map(



            fn ($value) => trim((string) $value),



            $data



        );







        $data['type'] = strtolower($data['type']);







      



        $validator = Validator::make(



            $data,



            [



                'type' =>



                    'required|in:income,expense',







                'category' =>



                    'nullable|string|max:100',







                'amount' =>



                    'required|numeric|min:0.01',







                'description' =>



                    'nullable|string|max:255',







                'transaction_date' =>



                    'required|date_format:Y-m-d',



            ]



        );







        if ($validator->fails()) {



            $errors[] = [



                'row' => $rowNumber,







                'message' =>



                    $validator



                        ->errors()



                        ->first()



            ];







            continue;



        }










        if ($data['category'] !== '') {



            $categoryKey = strtolower(



                $data['type'] .



                '|' .



                $data['category']



            );







            $category = $categoriesByKey->get(



                $categoryKey



            );







            if ($category) {



                $validRows[] = $buildRow(



                    $data,



                    $category,



                    null



                );







                $normalCategoryCount++;







                continue;



            }



        }







  



        if ($data['description'] === '') {



            $errors[] = [



                'row' => $rowNumber,







                'message' =>



                    'Category is missing or invalid and description is empty, so AI cannot determine a category.'



            ];







            continue;



        }







        $normalizedDescription =



            $normalizeDescription(



                $data['description']



            );







       



        $feedback = AiCategoryFeedback::where(



            'user_id',



            $user->id



        )



            ->where(



                'type',



                $data['type']



            )



            ->where(



                'normalized_description',



                $normalizedDescription



            )



            ->orderByDesc('correction_count')



            ->orderByDesc('updated_at')



            ->first();







        if ($feedback) {



            $learnedCategory =



                $availableCategories->first(



                    function ($category) use (



                        $feedback,



                        $data



                    ) {



                        return



                            (int) $category->id ===



                            (int) $feedback->chosen_category_id



                            &&



                            strtolower(



                                trim($category->type)



                            ) === $data['type'];



                    }



                );







            if ($learnedCategory) {



                $validRows[] = $buildRow(



                    $data,



                    $learnedCategory,



                    $learnedCategory->id



                );







                $learnedCategoryCount++;







                continue;



            }



        }







        



        $pendingAiRows[] = [



            'row_number' => $rowNumber,



            'data' => $data,



        ];



    }







    fclose($handle);







 





    foreach (



        array_chunk($pendingAiRows, 50)



        as $batch



    ) {



        







        $expenseCategoryNames =



            $availableCategories



                ->where('type', 'expense')



                ->pluck('name')



                ->values()



                ->all();







        $incomeCategoryNames =



            $availableCategories



                ->where('type', 'income')



                ->pluck('name')



                ->values()



                ->all();







        $transactionsForAi = array_map(



            function ($item) {



                return [



                    'row' =>



                        $item['row_number'],







                    'type' =>



                        $item['data']['type'],







                    'description' =>



                        $item['data']['description'],



                ];



            },



            $batch



        );







        $expenseList = implode(



            ', ',



            $expenseCategoryNames



        );







        $incomeList = implode(



            ', ',



            $incomeCategoryNames



        );







        $transactionsJson = json_encode(



            $transactionsForAi,



            JSON_UNESCAPED_UNICODE |



            JSON_UNESCAPED_SLASHES



        );







        $prompt = <<<PROMPT



You are the AI transaction categorization assistant for CampusCoin, a student budgeting application.







Categorize each transaction using ONLY the allowed categories below.







Expense categories:



{$expenseList}







Income categories:



{$incomeList}







Transactions:



{$transactionsJson}







Rules:



\\- For an expense transaction, choose only from Expense categories.



\\- For an income transaction, choose only from Income categories.



\\- Never invent a category.



\\- Return valid JSON only.



\\- Do not include markdown.



\\- Do not include explanations.



\\- Return one object for every provided row.



\\- Preserve the exact row number.







Required response format:



[



  {"row": 2, "category": "Transport"},



  {"row": 3, "category": "Entertainment"}



]



PROMPT;







        try {



            $response = Http::timeout(20)->post(



                'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key='



                . config('services.gemini.key'),



                [



                    'contents' => [



                        [



                            'parts' => [



                                [



                                    'text' => $prompt



                                ]



                            ]



                        ]



                    ],







                    'generationConfig' => [



                        'temperature' => 0.1,



                        'responseMimeType' =>



                            'application/json',



                    ],



                ]



            );







            if ($response->failed()) {



                foreach ($batch as $item) {



                    $errors[] = [



                        'row' =>



                            $item['row_number'],







                        'message' =>



                            'AI categorization service is currently unavailable.'



                    ];



                }







                continue;



            }







            $aiText = trim(



                data_get(



                    $response->json(),



                    'candidates.0.content.parts.0.text',



                    ''



                )



            );











            $aiText = preg_replace(



                '/^```(?:json)?\s*/i',



                '',



                $aiText



            );







            $aiText = preg_replace(



                '/****\s******\\*\\\`\\\`\\\`**$/',



                '',



                $aiText



            );







            $aiResults = json_decode(



                trim($aiText),



                true



            );







            if (!is_array($aiResults)) {



                foreach ($batch as $item) {



                    $errors[] = [



                        'row' =>



                            $item['row_number'],







                        'message' =>



                            'AI returned an invalid categorization response.'



                    ];



                }







                continue;



            }









            $aiByRow = [];







            foreach ($aiResults as $result) {



                if (



                    isset(



                        $result['row'],



                        $result['category']



                    )



                ) {



                    $aiByRow[



                        (int) $result['row']



                    ] = trim(



                        (string)



                        $result['category']



                    );



                }



            }







           



            foreach ($batch as $item) {



                $csvRowNumber =



                    $item['row_number'];







                $data =



                    $item['data'];







                $suggestedName =



                    $aiByRow[



                        $csvRowNumber



                    ] ?? null;







                if (!$suggestedName) {



                    $errors[] = [



                        'row' =>



                            $csvRowNumber,







                        'message' =>



                            'AI could not determine a category.'



                    ];







                    continue;



                }









                $suggestedCategory =



                    $availableCategories->first(



                        function ($category) use (



                            $suggestedName,



                            $data



                        ) {



                            return



                                strtolower(



                                    trim(



                                        $category->name



                                    )



                                ) ===



                                strtolower(



                                    trim(



                                        $suggestedName



                                    )



                                )



                                &&



                                strtolower(



                                    trim(



                                        $category->type



                                    )



                                ) ===



                                $data['type'];



                        }



                    );







                if (!$suggestedCategory) {



                    $errors[] = [



                        'row' =>



                            $csvRowNumber,







                        'message' =>



                            "AI returned an unavailable category '{$suggestedName}'."



                    ];







                    continue;



                }







                $validRows[] = $buildRow(



                    $data,



                    $suggestedCategory,



                    $suggestedCategory->id



                );







                $aiCategoryCount++;



            }



        } catch (\Throwable $e) {







            foreach ($batch as $item) {



                $errors[] = [



                    'row' =>



                        $item['row_number'],







                    'message' =>



                        'AI categorization failed for this row.'



                ];



            }



        }



    }











    if (empty($validRows)) {



        return response()->json([



            'success' => false,







            'message' =>



                'No valid transactions were found in the CSV file.',







            'imported_count' => 0,







            'failed_count' =>



                count($errors),







            'normal_category_count' =>



                $normalCategoryCount,







            'learned_category_count' =>



                $learnedCategoryCount,







            'ai_category_count' =>



                $aiCategoryCount,







            'errors' => $errors,



        ], 422);



    }







    


    DB::transaction(



        function () use ($validRows) {



            foreach (



                array_chunk(



                    $validRows,



                    500



                ) as $chunk



            ) {



                Transaction::insert($chunk);



            }



        }



    );










    return response()->json([



        'success' => true,







        'message' =>



            count($errors) > 0



                ? 'CSV imported with some invalid rows skipped.'



                : 'CSV transactions imported successfully.',







        'imported_count' =>



            count($validRows),







        'failed_count' =>



            count($errors),







        'normal_category_count' =>



            $normalCategoryCount,







        'learned_category_count' =>



            $learnedCategoryCount,







        'ai_category_count' =>



            $aiCategoryCount,







        'errors' => $errors,



    ]);



}































public function suggestCategory(Request $request)
{
    $user = $request->user();
    $validated = $request->validate([
        'description' => 'required|string|min:2|max:255',
        'type' => 'required|in:income,expense',
    ]);

    $categories = Category::where('type', $validated['type'])
        ->where(function ($query) use ($user) {
            $query->whereNull('user_id')->orWhere('user_id', $user->id);
        })->get(['id', 'name']);

    if ($categories->isEmpty()) {
        return response()->json(['success' => false, 'message' => 'No categories available.'], 404);
    }

    $normalizedDescription = $this->normalizeDescription($validated['description']);

    $learnedFeedback = AiCategoryFeedback::where('user_id', $user->id)
        ->where('type', $validated['type'])
        ->where('normalized_description', $normalizedDescription)
        ->orderByDesc('correction_count')->orderByDesc('updated_at')->first();

    if ($learnedFeedback) {
        $learnedCategory = $categories->firstWhere('id', (int) $learnedFeedback->chosen_category_id);
        if ($learnedCategory) {
            return response()->json([
                'success' => true, 'source' => 'learned',
                'suggested_category' => ['id' => $learnedCategory->id, 'name' => $learnedCategory->name],
            ]);
        }
    }

    $apiKey = config('services.gemini.key');
    if (!empty($apiKey)) {
        $categoryNames = $categories->pluck('name')->implode(', ');
        $prompt = "CampusCoin student budgeting categorization.\nTransaction type: {$validated['type']}\nDescription: {$validated['description']}\nAvailable categories: {$categoryNames}\nChoose exactly one category from the list. Return only its exact name. No explanation.";

        try {
            $response = Http::withHeaders([
                    'x-goog-api-key' => $apiKey,
                    'Content-Type' => 'application/json',
                ])->acceptJson()->timeout(10)->retry(2, 250, throw: false)
                ->post('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent', [
                    'contents' => [[ 'parts' => [[ 'text' => $prompt ]] ]],
                    'generationConfig' => ['temperature' => 0.1, 'maxOutputTokens' => 30],
                ]);

            if ($response->successful()) {
                $suggestedName = trim((string) data_get($response->json(), 'candidates.0.content.parts.0.text', ''));
                $suggestedName = trim($suggestedName, " \t\n\r\0\x0B`*\"'");
                $suggestedCategory = $categories->first(function ($category) use ($suggestedName) {
                    return mb_strtolower(trim($category->name)) === mb_strtolower(trim($suggestedName));
                });
                if ($suggestedCategory) {
                    return response()->json([
                        'success' => true, 'source' => 'gemini',
                        'suggested_category' => ['id' => $suggestedCategory->id, 'name' => $suggestedCategory->name],
                    ]);
                }
            }
        } catch (\Throwable $e) {
            
        }
    }

    $fallbackCategory = $this->fallbackCategorySuggestion($normalizedDescription, $validated['type'], $categories);
    return response()->json([
        'success' => true,
        'source' => 'fallback',
        'suggested_category' => ['id' => $fallbackCategory->id, 'name' => $fallbackCategory->name],
    ]);
}

private function fallbackCategorySuggestion(string $description, string $type, $categories)
{
    $rules = $type === 'income' ? [
        'Allowance' => ['allowance', 'pocket money', 'parents', 'parent'],
        'Part-time Job' => ['part time', 'part-time', 'job', 'salary', 'wage', 'freelance', 'client', 'work payment'],
        'Scholarship' => ['scholarship', 'stipend', 'grant'],
        'Gift' => ['gift', 'birthday money', 'eid money', 'eidi'],
        'Other Income' => ['refund', 'cashback', 'bonus', 'income', 'received', 'earning'],
    ] : [
        'Food' => ['food', 'lunch', 'dinner', 'breakfast', 'meal', 'burger', 'pizza', 'cafe', 'coffee', 'tea', 'restaurant', 'snack', 'canteen', 'biryani'],
        'Transport' => ['uber', 'careem', 'indrive', 'taxi', 'bus', 'rickshaw', 'transport', 'fuel', 'petrol', 'fare', 'ride', 'train'],
        'Academics' => ['book', 'books', 'course', 'exam', 'fee', 'fees', 'tuition', 'stationery', 'pen', 'notebook', 'university', 'college', 'school', 'assignment', 'printing', 'photocopy'],
        'Subscriptions' => ['subscription', 'spotify', 'youtube premium', 'icloud', 'google one', 'software plan', 'membership'],
        'Entertainment' => ['movie', 'cinema', 'netflix', 'game', 'gaming', 'concert', 'outing', 'entertainment'],
        'Hostel/Rent' => ['hostel', 'rent', 'room rent', 'accommodation'],
        'Miscellaneous' => ['misc', 'miscellaneous', 'other'],
    ];

    foreach ($rules as $categoryName => $keywords) {
        $category = $categories->first(fn ($item) => mb_strtolower(trim($item->name)) === mb_strtolower($categoryName));
        if (!$category) continue;
        foreach ($keywords as $keyword) {
            if (str_contains($description, mb_strtolower($keyword))) return $category;
        }
    }

    $defaultName = $type === 'income' ? 'Other Income' : 'Miscellaneous';
    return $categories->first(fn ($item) => mb_strtolower(trim($item->name)) === mb_strtolower($defaultName))
        ?? $categories->first();
}


    public function markViewed(Request $request, $id)

    {

        $user = $request->user();



        $transaction = Transaction::with('category')

            ->where('id', $id)

            ->where('user_id', $user->id)

            ->first();



        if (!$transaction) {

            return response()->json([

                'success' => false,

                'message' => 'Transaction not found.'

            ], 404);

        }



        TransactionActivity::create([

            'user_id' => $user->id,

            'transaction_id' => $transaction->id,

            'activity_type' => 'viewed',

            'activity_at' => now(),

        ]);



        return response()->json([

            'success' => true,

            'message' => 'Transaction viewed.',

            'transaction' => $transaction

        ]);

    }



  

    public function recentActivities(Request $request)

    {

        $user = $request->user();



        $activities = TransactionActivity::with('transaction.category')

            ->where('user_id', $user->id)

            ->whereHas('transaction', function ($query) use ($user) {

                $query->where('user_id', $user->id);

            })

            ->orderByDesc('activity_at')

            ->limit(10)

            ->get();



        return response()->json([

            'success' => true,

            'activities' => $activities

        ]);

    }



    private function normalizeDescription(?string $description): string
    {
        $value = mb_strtolower(trim((string) $description));
        $value = preg_replace('/[^\p{L}\p{N}\s]+/u', ' ', $value);
        $value = preg_replace('/\s+/u', ' ', $value);
        return trim($value);
    }

}
