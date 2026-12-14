import { describe, it, expect } from "vitest";
import { defaultMessage, isMessageKey } from "./default-message";
import { createTranslator } from "./translate";
import { resolveLocale } from "./locale.types";

describe("Hungarian messages", () => {
  it("selects Hungarian even with an unsupported preference", () => {
    expect(resolveLocale("hu")).toBe("hu");
    expect(resolveLocale("en")).toBe("hu");
    expect(resolveLocale(null)).toBe("hu");
  });
  it("translates known keys and protects dynamic labels", () => {
    const t = createTranslator(defaultMessage, isMessageKey);
    expect(t("authFlow.title")).toBe("Üdv a Welle felületén!");
    expect(t.dynamic("app.missing")).toBe(
      defaultMessage("errors.api.internal"),
    );
    expect(t.dynamic("Kovács Anna")).toBe("Kovács Anna");
    expect(t.dynamic("authFlow.resendIn", { seconds: 5 })).toBe(
      "Újraküldés 5 mp múlva",
    );
    expect(defaultMessage("authFlow.resendIn")).not.toContain("{seconds}");
    expect(defaultMessage("unknown.key")).toBe("unknown.key");
    expect(isMessageKey("app.features")).toBe(false);
  });
});
