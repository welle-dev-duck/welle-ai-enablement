import { expect, it } from "vitest";
import { estimate } from "./estimate";
const initial = {
  price: 30000,
  seats: 1,
  monthlySupport: 0,
  volume: 8,
  minutes: 10,
  rate: 16000,
  extra: 0,
};
it("prices the course per participant and rounds payback up to tenths", () => {
  expect(estimate({ ...initial, seats: 2 })).toMatchObject({
    total: 60000,
    annual: 256000,
    period: "2,9 hó",
    required: 2.4,
  });
});
it("adds three months of support and first-year extras once", () => {
  expect(
    estimate({
      ...initial,
      price: 2980000,
      monthlySupport: 329000,
      extra: 10000,
    }),
  ).toMatchObject({ total: 3977000, period: "12 hónapon túl" });
});
it("handles zero savings", () => {
  expect(estimate({ ...initial, minutes: 0 })).toMatchObject({
    percentage: "-100%",
    period: "Nincs",
    balance: -30000,
  });
});
