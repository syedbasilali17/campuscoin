<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Transaction;
use Carbon\Carbon;

class ProcessRecurringTransactions extends Command
{
    protected $signature = 'transactions:process-recurring';

    protected $description =
        'Create transactions that are due from recurring transactions';

    public function handle()
    {
        $today = Carbon::today();

        $recurringTransactions = Transaction::where('is_recurring', true)
            ->whereNotNull('recurrence_frequency')
            ->whereNotNull('next_recurring_date')
            ->whereDate('next_recurring_date', '<=', $today)
            ->get();

        foreach ($recurringTransactions as $transaction) {

            $dueDate = Carbon::parse(
                $transaction->next_recurring_date
            );

            Transaction::create([
                'user_id' => $transaction->user_id,
                'category_id' => $transaction->category_id,
                'amount' => $transaction->amount,
                'type' => $transaction->type,
                'description' => $transaction->description,
                'transaction_date' => $dueDate->toDateString(),

                'is_recurring' => false,
                'recurrence_frequency' => null,
                'next_recurring_date' => null,
            ]);

            if (
                $transaction->recurrence_frequency === 'weekly'
            ) {
                $transaction->next_recurring_date =
                    $dueDate->copy()->addWeek();
            }

            if (
                $transaction->recurrence_frequency === 'monthly'
            ) {
                $transaction->next_recurring_date =
                    $dueDate->copy()->addMonthNoOverflow();
            }

            $transaction->save();
        }

        $this->info(
            $recurringTransactions->count() .
            ' recurring transaction(s) processed.'
        );

        return Command::SUCCESS;
    }
}