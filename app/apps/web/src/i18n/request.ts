import "server-only";
import { getRequestConfig } from "next-intl/server";
import { defaultLocale } from "./locale.types";
import messages from "../../messages/hu.json";

export default getRequestConfig(async () => ({
  locale: defaultLocale,
  timeZone: "Europe/Budapest",
  messages,
}));
