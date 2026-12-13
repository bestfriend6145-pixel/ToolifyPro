import { useMemo, useState } from 'react';

export function DiscountCalculatorTool() {
  const [price, setPrice] = useState('120');
  const [discount, setDiscount] = useState('25');
  const [extraDiscount, setExtraDiscount] = useState('10');
  const [taxRate, setTaxRate] = useState('0');

  const summary = useMemo(() => {
    const p = Math.max(0, Number(price) || 0);
    const d1 = Math.min(100, Math.max(0, Number(discount) || 0));
    const d2 = Math.min(100, Math.max(0, Number(extraDiscount) || 0));
    const tax = Math.max(0, Number(taxRate) || 0);

    const afterFirst = p * (1 - d1 / 100);
    const afterSecond = afterFirst * (1 - d2 / 100);
    const totalSavings = p - afterSecond;
    const taxAmount = afterSecond * (tax / 100);
    const finalTotal = afterSecond + taxAmount;
    const effectivePct = p > 0 ? (totalSavings / p) * 100 : 0;

    return {
      afterSecond,
      totalSavings,
      taxAmount,
      finalTotal,
      effectivePct,
    };
  }, [price, discount, extraDiscount, taxRate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="disc-price"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Original Price ($)
          </label>
          <input
            id="disc-price"
            type="number"
            min={0}
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="disc-pct"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Discount (%)
          </label>
          <input
            id="disc-pct"
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="disc-extra"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Extra Coupon (%)
          </label>
          <input
            id="disc-extra"
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={extraDiscount}
            onChange={(e) => setExtraDiscount(e.target.value)}
            className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="disc-tax"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Sales Tax (%)
          </label>
          <input
            id="disc-tax"
            type="number"
            min={0}
            max={50}
            step="0.1"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-5 dark:border-purple-900 dark:bg-purple-950/30">
          <div className="text-xs font-medium text-purple-700 dark:text-purple-300">
            Final Price
          </div>
          <div className="font-display tabular-nums mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            ${summary.finalTotal.toFixed(2)}
          </div>
          {summary.taxAmount > 0 && (
            <div className="tabular-nums mt-1 text-xs text-slate-500">
              Includes ${summary.taxAmount.toFixed(2)} tax
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500">Total You Save</div>
          <div className="font-display tabular-nums mt-1 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
            ${summary.totalSavings.toFixed(2)}
          </div>
          <div className="tabular-nums mt-1 text-xs text-slate-500">
            Effective discount: {summary.effectivePct.toFixed(1)}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500">Pre-Tax Sale Price</div>
          <div className="font-display tabular-nums mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            ${summary.afterSecond.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-slate-500">After stacked discounts</div>
        </div>
      </div>
    </div>
  );
}
