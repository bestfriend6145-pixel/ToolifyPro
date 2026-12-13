import { ArrowLeftRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';

type UnitCategory =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'area'
  | 'volume'
  | 'speed'
  | 'time'
  | 'data';

interface UnitDef {
  id: string;
  label: string;
  factorToBase?: number;
}

const UNIT_DATA: Record<UnitCategory, { name: string; units: UnitDef[] }> = {
  length: {
    name: 'Length',
    units: [
      { id: 'm', label: 'Meters (m)', factorToBase: 1 },
      { id: 'km', label: 'Kilometers (km)', factorToBase: 1000 },
      { id: 'cm', label: 'Centimeters (cm)', factorToBase: 0.01 },
      { id: 'mm', label: 'Millimeters (mm)', factorToBase: 0.001 },
      { id: 'mi', label: 'Miles (mi)', factorToBase: 1609.344 },
      { id: 'yd', label: 'Yards (yd)', factorToBase: 0.9144 },
      { id: 'ft', label: 'Feet (ft)', factorToBase: 0.3048 },
      { id: 'in', label: 'Inches (in)', factorToBase: 0.0254 },
    ],
  },
  weight: {
    name: 'Weight / Mass',
    units: [
      { id: 'kg', label: 'Kilograms (kg)', factorToBase: 1 },
      { id: 'g', label: 'Grams (g)', factorToBase: 0.001 },
      { id: 'mg', label: 'Milligrams (mg)', factorToBase: 0.000001 },
      { id: 'lb', label: 'Pounds (lb)', factorToBase: 0.45359237 },
      { id: 'oz', label: 'Ounces (oz)', factorToBase: 0.0283495231 },
      { id: 't', label: 'Metric Tons (t)', factorToBase: 1000 },
    ],
  },
  temperature: {
    name: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius (°C)' },
      { id: 'f', label: 'Fahrenheit (°F)' },
      { id: 'k', label: 'Kelvin (K)' },
    ],
  },
  area: {
    name: 'Area',
    units: [
      { id: 'sqm', label: 'Square Meters (m²)', factorToBase: 1 },
      { id: 'sqkm', label: 'Square Kilometers (km²)', factorToBase: 1_000_000 },
      { id: 'sqft', label: 'Square Feet (ft²)', factorToBase: 0.09290304 },
      { id: 'acre', label: 'Acres', factorToBase: 4046.8564224 },
      { id: 'ha', label: 'Hectares (ha)', factorToBase: 10000 },
    ],
  },
  volume: {
    name: 'Volume',
    units: [
      { id: 'l', label: 'Liters (L)', factorToBase: 1 },
      { id: 'ml', label: 'Milliliters (mL)', factorToBase: 0.001 },
      { id: 'gal', label: 'US Gallons (gal)', factorToBase: 3.785411784 },
      { id: 'cup', label: 'US Cups', factorToBase: 0.2365882365 },
      { id: 'floz', label: 'US Fluid Ounces (fl oz)', factorToBase: 0.0295735296 },
    ],
  },
  speed: {
    name: 'Speed',
    units: [
      { id: 'mps', label: 'Meters / sec (m/s)', factorToBase: 1 },
      { id: 'kmh', label: 'Kilometers / hour (km/h)', factorToBase: 1 / 3.6 },
      { id: 'mph', label: 'Miles / hour (mph)', factorToBase: 0.44704 },
      { id: 'kn', label: 'Knots (kn)', factorToBase: 0.5144444444 },
    ],
  },
  time: {
    name: 'Time',
    units: [
      { id: 's', label: 'Seconds (s)', factorToBase: 1 },
      { id: 'min', label: 'Minutes (min)', factorToBase: 60 },
      { id: 'hr', label: 'Hours (hr)', factorToBase: 3600 },
      { id: 'day', label: 'Days', factorToBase: 86400 },
      { id: 'wk', label: 'Weeks', factorToBase: 604800 },
    ],
  },
  data: {
    name: 'Digital Storage',
    units: [
      { id: 'b', label: 'Bytes (B)', factorToBase: 1 },
      { id: 'kb', label: 'Kilobytes (KB)', factorToBase: 1024 },
      { id: 'mb', label: 'Megabytes (MB)', factorToBase: 1024 ** 2 },
      { id: 'gb', label: 'Gigabytes (GB)', factorToBase: 1024 ** 3 },
      { id: 'tb', label: 'Terabytes (TB)', factorToBase: 1024 ** 4 },
    ],
  },
};

function convertValue(
  category: UnitCategory,
  value: number,
  fromId: string,
  toId: string
): number {
  if (category === 'temperature') {
    let celsius = value;
    if (fromId === 'f') celsius = (value - 32) * (5 / 9);
    if (fromId === 'k') celsius = value - 273.15;

    if (toId === 'c') return celsius;
    if (toId === 'f') return celsius * (9 / 5) + 32;
    return celsius + 273.15;
  }

  const units = UNIT_DATA[category].units;
  const fromUnit = units.find((u) => u.id === fromId);
  const toUnit = units.find((u) => u.id === toId);
  if (!fromUnit?.factorToBase || !toUnit?.factorToBase) return 0;
  const baseVal = value * fromUnit.factorToBase;
  return baseVal / toUnit.factorToBase;
}

function formatConverted(val: number): string {
  if (!Number.isFinite(val)) return '—';
  if (Math.abs(val) >= 1e9 || (Math.abs(val) > 0 && Math.abs(val) < 1e-6)) {
    return val.toExponential(6);
  }
  return Number(val.toPrecision(8)).toString();
}

export function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [amount, setAmount] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  const handleCategoryChange = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const list = UNIT_DATA[nextCat].units;
    setFromUnit(list[0].id);
    setToUnit(list[1]?.id || list[0].id);
  };

  const units = UNIT_DATA[category].units;
  const numAmount = Number(amount);
  const valid = amount.trim() !== '' && !Number.isNaN(numAmount);

  const converted = useMemo(() => {
    if (!valid) return '—';
    return formatConverted(convertValue(category, numAmount, fromUnit, toUnit));
  }, [category, numAmount, fromUnit, toUnit, valid]);

  const allEquivalents = useMemo(() => {
    if (!valid) return [];
    return units.map((u) => ({
      unit: u,
      value: formatConverted(convertValue(category, numAmount, fromUnit, u.id)),
    }));
  }, [category, numAmount, fromUnit, units, valid]);

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-sky-50/40 p-2 dark:border-slate-800 dark:bg-slate-900/50">
        {(Object.keys(UNIT_DATA) as UnitCategory[]).map((catKey) => (
          <button
            key={catKey}
            type="button"
            onClick={() => handleCategoryChange(catKey)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              category === catKey
                ? 'bg-purple-700 text-white dark:bg-purple-600'
                : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {UNIT_DATA[catKey].name}
          </button>
        ))}
      </div>

      {/* Converter Inputs */}
      <div className="grid grid-cols-1 items-end gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="md:col-span-3">
          <label
            htmlFor="unit-amount"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            From Value
          </label>
          <input
            id="unit-amount"
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="tabular-nums mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <select
            aria-label="From unit"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-sky-50/40 px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:col-span-1 md:pb-6">
          <button
            type="button"
            aria-label="Swap units"
            onClick={() => {
              setFromUnit(toUnit);
              setToUnit(fromUnit);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-sky-50 text-purple-700 hover:border-purple-400 hover:bg-purple-50 dark:border-slate-700 dark:bg-slate-800 dark:text-purple-300"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div className="md:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Converted Result
            </span>
            <CopyButton text={valid ? converted : ''} label="Copy" className="px-2.5 py-1 text-xs" />
          </div>
          <div className="tabular-nums mt-1.5 flex h-11 items-center rounded-lg border border-purple-200 bg-purple-50/50 px-3.5 text-base font-bold text-purple-800 dark:border-purple-900 dark:bg-purple-950/30 dark:text-purple-200">
            {converted}
          </div>
          <select
            aria-label="To unit"
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-sky-50/40 px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* All Units Comparison */}
      {allEquivalents.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900/50">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            All {UNIT_DATA[category].name} Equivalents
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {allEquivalents.map(({ unit, value }) => (
              <div
                key={unit.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950"
              >
                <span className="truncate text-slate-600 dark:text-slate-400">{unit.label}</span>
                <span className="tabular-nums font-mono font-semibold text-slate-900 dark:text-white">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
