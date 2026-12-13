import { useMemo, useState } from 'react';

export function BmiCalculatorTool() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [cm, setCm] = useState('175');
  const [kg, setKg] = useState('70');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('9');
  const [lbs, setLbs] = useState('154');

  const analysis = useMemo(() => {
    let heightMeters = 0;
    let weightKg = 0;

    if (unit === 'metric') {
      heightMeters = Number(cm) / 100;
      weightKg = Number(kg);
    } else {
      const totalInches = Number(feet) * 12 + Number(inches);
      heightMeters = totalInches * 0.0254;
      weightKg = Number(lbs) * 0.45359237;
    }

    if (
      !Number.isFinite(heightMeters) ||
      !Number.isFinite(weightKg) ||
      heightMeters <= 0 ||
      weightKg <= 0
    ) {
      return null;
    }

    const bmi = weightKg / (heightMeters * heightMeters);
    const minHealthyKg = 18.5 * heightMeters * heightMeters;
    const maxHealthyKg = 24.9 * heightMeters * heightMeters;

    let category = 'Normal Weight';
    let badgeColor = 'text-emerald-700 dark:text-emerald-400';
    if (bmi < 18.5) {
      category = 'Underweight';
      badgeColor = 'text-sky-700 dark:text-sky-400';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
      badgeColor = 'text-amber-700 dark:text-amber-400';
    } else if (bmi >= 30) {
      category = 'Obesity';
      badgeColor = 'text-red-700 dark:text-red-400';
    }

    const scalePercent = Math.min(100, Math.max(0, ((bmi - 12) / (40 - 12)) * 100));

    return {
      bmi: bmi.toFixed(1),
      category,
      badgeColor,
      scalePercent,
      healthyRangeMetric: `${minHealthyKg.toFixed(1)} – ${maxHealthyKg.toFixed(1)} kg`,
      healthyRangeImperial: `${(minHealthyKg * 2.20462).toFixed(0)} – ${(
        maxHealthyKg * 2.20462
      ).toFixed(0)} lbs`,
    };
  }, [unit, cm, kg, feet, inches, lbs]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-sky-50/40 p-1.5 w-fit dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setUnit('metric')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            unit === 'metric'
              ? 'bg-purple-700 text-white dark:bg-purple-600'
              : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          Metric (cm / kg)
        </button>
        <button
          type="button"
          onClick={() => setUnit('imperial')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            unit === 'imperial'
              ? 'bg-purple-700 text-white dark:bg-purple-600'
              : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          Imperial (ft / in / lbs)
        </button>
      </div>

      {unit === 'metric' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bmi-cm"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Height (cm)
            </label>
            <input
              id="bmi-cm"
              type="number"
              min={50}
              max={260}
              value={cm}
              onChange={(e) => setCm(e.target.value)}
              className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="bmi-kg"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Weight (kg)
            </label>
            <input
              id="bmi-kg"
              type="number"
              min={10}
              max={400}
              step="0.1"
              value={kg}
              onChange={(e) => setKg(e.target.value)}
              className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="bmi-ft"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Height (Feet)
            </label>
            <input
              id="bmi-ft"
              type="number"
              min={1}
              max={8}
              value={feet}
              onChange={(e) => setFeet(e.target.value)}
              className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="bmi-in"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Height (Inches)
            </label>
            <input
              id="bmi-in"
              type="number"
              min={0}
              max={11}
              value={inches}
              onChange={(e) => setInches(e.target.value)}
              className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="bmi-lbs"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Weight (lbs)
            </label>
            <input
              id="bmi-lbs"
              type="number"
              min={20}
              max={900}
              value={lbs}
              onChange={(e) => setLbs(e.target.value)}
              className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>
      )}

      {analysis ? (
        <div className="space-y-5 rounded-xl border border-slate-200 bg-sky-50/40 p-6 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Your Body Mass Index
              </p>
              <p className="font-display tabular-nums mt-1 text-4xl font-extrabold text-slate-900 dark:text-white">
                {analysis.bmi}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className={`font-display text-lg font-bold ${analysis.badgeColor}`}>
                {analysis.category}
              </p>
              <p className="tabular-nums text-xs text-slate-600 dark:text-slate-400">
                Healthy range for your height:{' '}
                <strong>
                  {unit === 'metric' ? analysis.healthyRangeMetric : analysis.healthyRangeImperial}
                </strong>
              </p>
            </div>
          </div>

          {/* Visual BMI Scale */}
          <div>
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-amber-400 to-red-500">
              <div
                className="absolute top-0 h-full w-1.5 -translate-x-1/2 bg-slate-950 ring-2 ring-white dark:bg-white dark:ring-slate-950"
                style={{ left: `${analysis.scalePercent}%` }}
              />
            </div>
            <div className="tabular-nums mt-2 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Underweight (&lt;18.5)</span>
              <span>Normal (18.5–24.9)</span>
              <span>Overweight (25–29.9)</span>
              <span>Obesity (30+)</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Enter positive height and weight values to calculate BMI.</p>
      )}
    </div>
  );
}
