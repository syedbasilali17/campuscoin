<?php



namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;

use App\Models\Insight;

use App\Models\Transaction;

use Carbon\Carbon;

use Illuminate\Http\Request;

use Illuminate\Support\Facades\DB;

use Illuminate\Support\Facades\Http;



class InsightController extends Controller

{

    public function index(Request $request)

    {

        $user = $request->user();



        $request->validate([

            'month' => 'nullable|integer|min:1|max:12',

            'year' => 'nullable|integer|min:2000|max:2100',

        ]);



        $month = (int) ($request->month ?? now()->month);

        $year = (int) ($request->year ?? now()->year);



        $selectedDate = Carbon::create(

            $year,

            $month,

            1

        );



        $startOfMonth = $selectedDate

            ->copy()

            ->startOfMonth()

            ->toDateString();



        $endOfMonth = $selectedDate

            ->copy()

            ->endOfMonth()

            ->toDateString();


        $totals = Transaction::where(

                'user_id',

                $user->id

            )

            ->whereBetween(

                'transaction_date',

                [

                    $startOfMonth,

                    $endOfMonth

                ]

            )

            ->selectRaw("

                COALESCE(

                    SUM(

                        CASE

                            WHEN type = 'income'

                            THEN amount

                            ELSE 0

                        END

                    ),

                    0

                ) as total_income,



                COALESCE(

                    SUM(

                        CASE

                            WHEN type = 'expense'

                            THEN amount

                            ELSE 0

                        END

                    ),

                    0

                ) as total_expenses

            ")

            ->first();



        $totalIncome =

            (float) $totals->total_income;



        $totalExpenses =

            (float) $totals->total_expenses;



        $balance =

            $totalIncome - $totalExpenses;


        $savingsRate = 0;



        if ($totalIncome > 0) {

            $savingsRate = round(

                ($balance / $totalIncome) * 100,

                1

            );

        }


        $topCategory = Transaction::select(

                'categories.name',

                DB::raw(

                    'SUM(transactions.amount) as total'

                )

            )

            ->join(

                'categories',

                'transactions.category_id',

                '=',

                'categories.id'

            )

            ->where(

                'transactions.user_id',

                $user->id

            )

            ->where(

                'transactions.type',

                'expense'

            )

            ->whereBetween(

                'transactions.transaction_date',

                [

                    $startOfMonth,

                    $endOfMonth

                ]

            )

            ->groupBy(

                'categories.id',

                'categories.name'

            )

            ->orderByDesc('total')

            ->first();



        $categoryBreakdown = Transaction::select(

                'categories.name',

                DB::raw(

                    'SUM(transactions.amount) as total'

                )

            )

            ->join(

                'categories',

                'transactions.category_id',

                '=',

                'categories.id'

            )

            ->where(

                'transactions.user_id',

                $user->id

            )

            ->where(

                'transactions.type',

                'expense'

            )

            ->whereBetween(

                'transactions.transaction_date',

                [

                    $startOfMonth,

                    $endOfMonth

                ]

            )

            ->groupBy(

                'categories.id',

                'categories.name'

            )

            ->orderByDesc('total')

            ->get()

            ->map(function ($item) {

                return [

                    'category' => $item->name,

                    'amount' => (float) $item->total,

                ];

            })

            ->values()

            ->all();


        $previousDate = $selectedDate

            ->copy()

            ->subMonth();



        $previousStart =

            $previousDate

                ->copy()

                ->startOfMonth()

                ->toDateString();



        $previousEnd =

            $previousDate

                ->copy()

                ->endOfMonth()

                ->toDateString();



        $previousExpenses = Transaction::where(

                'user_id',

                $user->id

            )

            ->where(

                'type',

                'expense'

            )

            ->whereBetween(

                'transaction_date',

                [

                    $previousStart,

                    $previousEnd

                ]

            )

            ->sum('amount');



        $previousExpenses =

            (float) $previousExpenses;



        $expenseChange = null;



        if ($previousExpenses > 0) {

            $expenseChange = round(

                (

                    (

                        $totalExpenses -

                        $previousExpenses

                    )

                    /

                    $previousExpenses

                ) * 100,

                1

            );

        }



        $previousCategoryBreakdown =

            Transaction::select(

                    'categories.name',

                    DB::raw(

                        'SUM(transactions.amount) as total'

                    )

                )

                ->join(

                    'categories',

                    'transactions.category_id',

                    '=',

                    'categories.id'

                )

                ->where(

                    'transactions.user_id',

                    $user->id

                )

                ->where(

                    'transactions.type',

                    'expense'

                )

                ->whereBetween(

                    'transactions.transaction_date',

                    [

                        $previousStart,

                        $previousEnd

                    ]

                )

                ->groupBy(

                    'categories.id',

                    'categories.name'

                )

                ->get()

                ->keyBy(function ($item) {

                    return strtolower(

                        trim($item->name)

                    );

                });



        $categoryGrowthFacts = [];



        foreach ($categoryBreakdown as $category) {

            $categoryName =

                $category['category'];



            $currentAmount =

                (float) $category['amount'];



            $previousCategory =

                $previousCategoryBreakdown->get(

                    strtolower(

                        trim($categoryName)

                    )

                );



            $previousAmount =

                $previousCategory

                    ? (float) $previousCategory->total

                    : 0;



            $growthPercent = null;



            if ($previousAmount > 0) {

                $growthPercent = round(

                    (

                        (

                            $currentAmount -

                            $previousAmount

                        )

                        /

                        $previousAmount

                    ) * 100,

                    1

                );

            }



            $categoryGrowthFacts[] = [

                'category' =>

                    $categoryName,



                'current_amount' =>

                    $currentAmount,



                'previous_amount' =>

                    $previousAmount,



                'growth_percent' =>

                    $growthPercent,

            ];

        }



        $fallbackGrowthFlags = [];



        if ($expenseChange !== null) {

            if ($expenseChange > 10) {

                $fallbackGrowthFlags[] =

                    "Your spending increased by {$expenseChange}% compared with last month.";

            } elseif ($expenseChange < -10) {

                $decrease =

                    abs($expenseChange);



                $fallbackGrowthFlags[] =

                    "Your spending decreased by {$decrease}% compared with last month.";

            }

        }



        if ($topCategory) {

            $fallbackGrowthFlags[] =

                "{$topCategory->name} is your highest spending category this month.";

        }



        if (empty($fallbackGrowthFlags)) {

            $fallbackGrowthFlags[] =

                "No major spending changes were detected this month.";

        }





        $fallbackRecommendations = [];



        if ($totalIncome <= 0) {

            $fallbackRecommendations[] =

                "Add your income transactions to receive more accurate saving recommendations.";

        }



        if ($balance < 0) {

            $fallbackRecommendations[] =

                "Your expenses are higher than your income. Review non-essential spending.";

        }



        if (

            $totalIncome > 0 &&

            $savingsRate < 20

        ) {

            $fallbackRecommendations[] =

                "Review your monthly spending and consider setting a realistic savings target.";

        }



        if (

            $topCategory &&

            $totalExpenses > 0

        ) {

            $topShare = round(

                (

                    (float) $topCategory->total

                    /

                    $totalExpenses

                ) * 100,

                1

            );



            if ($topShare >= 40) {

                $fallbackRecommendations[] =

                    "{$topCategory->name} makes up {$topShare}% of your expenses. Consider reviewing this category.";

            }

        }



        if (

            $balance > 0 &&

            $savingsRate >= 20

        ) {

            $fallbackRecommendations[] =

                "You are maintaining a positive monthly saving balance. Keep monitoring your spending.";

        }



        if (empty($fallbackRecommendations)) {

            $fallbackRecommendations[] =

                "Keep recording your transactions regularly for more useful financial insights.";

        }




        $monthName =

            $selectedDate->format('F');



        $fallbackSummary =

            "In {$monthName} {$year}, you recorded Rs. " .

            number_format(

                $totalIncome,

                2

            ) .

            " in income and Rs. " .

            number_format(

                $totalExpenses,

                2

            ) .

            " in expenses. Your balance is Rs. " .

            number_format(

                $balance,

                2

            ) .

            ".";




        $summary =

            $fallbackSummary;



        $growthFlags =

            $fallbackGrowthFlags;



        $recommendations =

            $fallbackRecommendations;



        $aiGenerated = false;



        if (

            $totalIncome > 0 ||

            $totalExpenses > 0

        ) {

            try {

                $financialFacts = [

                    'month' =>

                        $monthName,



                    'year' =>

                        $year,



                    'total_income' =>

                        round(

                            $totalIncome,

                            2

                        ),



                    'total_expenses' =>

                        round(

                            $totalExpenses,

                            2

                        ),



                    'balance' =>

                        round(

                            $balance,

                            2

                        ),



                    'savings_rate_percent' =>

                        $savingsRate,



                    'previous_month_expenses' =>

                        round(

                            $previousExpenses,

                            2

                        ),



                    'expense_change_percent' =>

                        $expenseChange,



                    'top_spending_category' =>

                        $topCategory

                            ? [

                                'name' =>

                                    $topCategory->name,



                                'amount' =>

                                    (float) $topCategory->total,

                            ]

                            : null,



                    'category_breakdown' =>

                        $categoryBreakdown,



                    'category_growth' =>

                        $categoryGrowthFacts,

                ];



                $factsJson = json_encode(

                    $financialFacts,

                    JSON_UNESCAPED_UNICODE |

                    JSON_UNESCAPED_SLASHES

                );



                $prompt = <<<PROMPT

You are CampusCoin's monthly financial insight assistant for students.



Analyze ONLY the verified financial facts supplied below.



VERIFIED DATA:

{$factsJson}



IMPORTANT RULES:

1\. Never invent, estimate, modify, or recalculate financial amounts.

2\. Use only the supplied data.

3\. Keep the language simple, concise, supportive, and practical.

4\. Do not give investment, loan, tax, legal, or high-risk financial advice.

5\. Do not shame the student for spending.

6\. Mention meaningful spending patterns only when supported by the data.

7\. If previous-month data is unavailable, do not claim spending increased or decreased.

8\. Recommendations must be directly connected to the supplied spending data.

9\. Do not use markdown.

10\. Return valid JSON only.



Return exactly this JSON structure:



{

  "summary": "A short 2-3 sentence monthly spending summary.",

  "growth_flags": [

    "A factual spending pattern.",

    "Another factual pattern if useful."

  ],

  "recommendations": [

    "One practical action.",

    "Another practical action."

  ]

}



Use maximum 3 growth_flags and maximum 3 recommendations.

PROMPT;



                $response =

                    Http::timeout(20)

                        ->retry(

                            2,

                            800,

                            function ($exception) {

                                return true;

                            },

                            false

                        )

                        ->post(

                            'https\://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key='

                            . env('GEMINI_API_KEY'),

                            [

                                'contents' => [

                                    [

                                        'parts' => [

                                            [

                                                'text' =>

                                                    $prompt

                                            ]

                                        ]

                                    ]

                                ],



                                'generationConfig' => [

                                    'temperature' =>

                                        0.2,



                                    'responseMimeType' =>

                                        'application/json',

                                ],

                            ]

                        );



                if ($response->successful()) {

                    $aiText = trim(

                        data_get(

                            $response->json(),

                            'candidates.0.content.parts.0.text',

                            ''

                        )

                    );




                    $aiText = preg_replace(

                        '/^```(?:json)?**\s***/i',

                        '',

                        $aiText

                    );



                    $aiText = preg_replace(

                        '/**\s***```$/',

                        '',

                        $aiText

                    );



                    $aiData = json_decode(

                        trim($aiText),

                        true

                    );



                    if (

                        is_array($aiData) &&

                        isset($aiData['summary']) &&

                        is_string(

                            $aiData['summary']

                        ) &&

                        trim(

                            $aiData['summary']

                        ) !== ''

                    ) {

                        $cleanSummary =

                            trim(

                                $aiData['summary']

                            );



                        $cleanFlags =

                            collect(

                                $aiData[

                                    'growth_flags'

                                ] ?? []

                            )

                                ->filter(

                                    fn ($item) =>

                                        is_string($item) &&

                                        trim($item) !== ''

                                )

                                ->map(

                                    fn ($item) =>

                                        trim($item)

                                )

                                ->take(3)

                                ->values()

                                ->all();



                        $cleanRecommendations =

                            collect(

                                $aiData[

                                    'recommendations'

                                ] ?? []

                            )

                                ->filter(

                                    fn ($item) =>

                                        is_string($item) &&

                                        trim($item) !== ''

                                )

                                ->map(

                                    fn ($item) =>

                                        trim($item)

                                )

                                ->take(3)

                                ->values()

                                ->all();



                        $summary =

                            $cleanSummary;



                        if (

                            !empty($cleanFlags)

                        ) {

                            $growthFlags =

                                $cleanFlags;

                        }



                        if (

                            !empty(

                                $cleanRecommendations

                            )

                        ) {

                            $recommendations =

                                $cleanRecommendations;

                        }



                        $aiGenerated = true;

                    }

                }

            } catch (\Throwable $e) {



                $aiGenerated = false;

            }

        }



        $insight = Insight::updateOrCreate(

            [

                'user_id' =>

                    $user->id,



                'month' =>

                    $month,



                'year' =>

                    $year,

            ],

            [

                'total_income' =>

                    $totalIncome,



                'total_expenses' =>

                    $totalExpenses,



                'balance' =>

                    $balance,



                'top_category' =>

                    $topCategory?->name,



                'summary' =>

                    $summary,



                'growth_flags' =>

                    $growthFlags,



                'recommendations' =>

                    $recommendations,

            ]

        );




        $history = Insight::where(

                'user_id',

                $user->id

            )

            ->orderByDesc('year')

            ->orderByDesc('month')

            ->limit(12)

            ->get([

                'id',

                'month',

                'year',

                'summary',

                'is_bookmarked',

                'created_at',

                'updated_at',

            ]);




        return response()->json([

            'success' => true,



    

            'ai_generated' =>

                $aiGenerated,



            'insight' => [

                'id' =>

                    $insight->id,



                'month' =>

                    $month,



                'year' =>

                    $year,



                'month_name' =>

                    $monthName,



                'total_income' =>

                    $totalIncome,



                'total_expenses' =>

                    $totalExpenses,



                'balance' =>

                    $balance,



                'savings_rate' =>

                    $savingsRate,



                'expense_change' =>

                    $expenseChange,



                'top_category' =>

                    $topCategory

                        ? [

                            'name' =>

                                $topCategory->name,



                            'amount' =>

                                (float) $topCategory->total,

                        ]

                        : null,



                'summary' =>

                    $summary,



                'growth_flags' =>

                    $growthFlags,



                'recommendations' =>

                    $recommendations,



                'is_bookmarked' =>

                    (bool)

                    $insight->is_bookmarked,

            ],



            'history' =>

                $history,

        ]);

    }



    public function bookmarked(Request $request)
    {
        $user = $request->user();

        $bookmarks = Insight::where('user_id', $user->id)
            ->where('is_bookmarked', true)
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->get([
                'id',
                'month',
                'year',
                'total_income',
                'total_expenses',
                'balance',
                'top_category',
                'summary',
                'growth_flags',
                'recommendations',
                'is_bookmarked',
                'created_at',
                'updated_at',
            ]);

        return response()->json([
            'success' => true,
            'bookmarks' => $bookmarks,
        ]);
    }




    public function toggleBookmark(

        Request $request,

        $id

    ) {

        $user = $request->user();



        $insight = Insight::where(

                'id',

                $id

            )

            ->where(

                'user_id',

                $user->id

            )

            ->first();



        if (!$insight) {

            return response()->json([

                'success' => false,

                'message' =>

                    'Insight not found.'

            ], 404);

        }



        $insight->is_bookmarked =

            !$insight->is_bookmarked;



        $insight->save();



        return response()->json([

            'success' => true,



            'message' =>

                $insight->is_bookmarked

                    ? 'Insight bookmarked successfully.'

                    : 'Insight removed from bookmarks.',



            'insight' => [

                'id' =>

                    $insight->id,



                'is_bookmarked' =>

                    (bool)

                    $insight->is_bookmarked,

            ],

        ]);

    }

}