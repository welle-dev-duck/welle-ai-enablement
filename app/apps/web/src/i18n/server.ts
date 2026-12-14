import "server-only";
import { getTranslations } from "next-intl/server";
import { createTranslator } from "./translate";

export async function getT() {
  const messages = await getTranslations();
  return createTranslator(
    (key, values) => messages(key, values),
    (key) => messages.has(key),
  );
}
