export const format = (value: number, maximumFractionDigits = 0) =>
  value.toLocaleString("hu-HU", { maximumFractionDigits });
export const money = (value: number) => format(value) + "\u00a0Ft";
export function estimate({
  volume,
  minutes,
  rate,
  seats,
  extra,
  monthlySupport,
  price,
}: {
  volume: number;
  minutes: number;
  rate: number;
  seats: number;
  extra: number;
  monthlySupport: number;
  price: number;
}) {
  const hours = (volume * minutes) / 60;
  const annual = Math.round(hours * rate * 12);
  const fee = price * seats;
  const total = fee + monthlySupport * 3 + extra;
  const balance = annual - total;
  const percent = (balance * 100) / total;
  const payback = total / (hours * rate);
  const percentage =
    percent !== 0 && Math.abs(percent) < 0.05
      ? percent > 0
        ? "< +0,1%"
        : "> −0,1%"
      : (percent > 0 ? "+" : "") + format(percent, 1) + "%";
  const period = !hours
    ? "Nincs"
    : balance < 0
      ? "12 hónapon túl"
      : payback < 0.1
        ? "< 0,1 hó"
        : format(Math.ceil(payback * 10 - 1e-9) / 10, 1) + " hó";
  return {
    hours,
    annual,
    total,
    fee,
    balance,
    percentage,
    period,
    required: Math.ceil((total * 600) / (12 * volume * rate)) / 10,
  };
}
