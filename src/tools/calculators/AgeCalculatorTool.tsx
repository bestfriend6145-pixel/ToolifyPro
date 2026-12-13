import { AlertCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AgeCalculatorTool() {
  const [birthDate, setBirthDate] = useState('1995-06-15');
  const [targetDate, setTargetDate] = useState(() => getTodayIso());

  const result = useMemo(() => {
    if (!birthDate || !targetDate) return { error: 'Please select both dates.' };
    const dob = new Date(`${birthDate}T00:00:00`);
    const target = new Date(`${targetDate}T00:00:00`);

    if (Number.isNaN(dob.getTime()) || Number.isNaN(target.getTime())) {
      return { error: 'Invalid date entered.' };
    }
    if (dob > target) {
      return { error: 'Date of birth cannot be later than the target date.' };
    }

    let years = target.getFullYear() - dob.getFullYear();
    let months = target.getMonth() - dob.getMonth();
    let days = target.getDate() - dob.getDate();

    if (days < 0) {
      const prevMonthLastDay = new Date(
        target.getFullYear(),
        target.getMonth(),
        0
      ).getDate();
      days += prevMonthLastDay;
      months -= 1;
    }

    if (months < 0) {
      months += 12;
      years -= 1;
    }

    const diffMs = target.getTime() - dob.getTime();
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const totalHours = totalDays * 24;

    const nextBday = new Date(
      target.getFullYear(),
      dob.getMonth(),
      dob.getDate()
    );
    if (nextBday < target) {
      nextBday.setFullYear(target.getFullYear() + 1);
    }
    const daysToNextBday = Math.round(
      (nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
    );

    const birthWeekday = dob.toLocaleDateString('en-US', { weekday: 'long' });

    return {
      error: '',
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      totalHours,
      daysToNextBday,
      birthWeekday,
    };
  }, [birthDate, targetDate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-sky-50/40 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
        <div>
          <label
            htmlFor="age-dob"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Date of Birth
          </label>
          <input
            id="age-dob"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="age-target"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Calculate Age At Date
          </label>
          <input
            id="age-target"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      {result.error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{result.error}</span>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-6 text-center dark:border-purple-900 dark:bg-purple-950/30">
            <p className="text-xs font-semibold tracking-wide text-purple-700 uppercase dark:text-purple-300">
              Exact Chronological Age
            </p>
            <p className="font-display tabular-nums mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
              {result.years} years, {result.months} months, {result.days} days
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Born on a <strong>{result.birthWeekday}</strong> ·{' '}
              {result.daysToNextBday === 0
                ? 'Happy Birthday!'
                : `${result.daysToNextBday} days until next birthday`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryTile label="Total Months" value={result.totalMonths!.toLocaleString()} />
            <SummaryTile label="Total Weeks" value={result.totalWeeks!.toLocaleString()} />
            <SummaryTile label="Total Days" value={result.totalDays!.toLocaleString()} />
            <SummaryTile label="Total Hours" value={result.totalHours!.toLocaleString()} />
          </div>
        </>
      )}
    </div>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      <div className="font-display tabular-nums mt-1 text-lg font-bold text-slate-900 dark:text-white">
        {value}
      </div>
    </div>
  );
}
