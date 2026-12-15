const site = new URL(process.env.WEB_URL ?? "http://localhost:3001");
export const courseOrigin = site.protocol + "//courses." + site.host;
export const authOrigin = site.protocol + "//auth." + site.host;
export function coursePath(value: unknown) {
  return typeof value === "string" &&
    /^\/(?:library|team|orders|courses(?:\/[a-z0-9-]+(?:\?seats=(?:[1-9][0-9]?|100))?)?|learn\/[a-z0-9-]+|redeem\/[a-z0-9-]+)$/.test(
      value,
    )
    ? value
    : "/courses";
}
export function signInUrl(destination: string) {
  return (
    authOrigin +
    "/auth/sign-in?course=" +
    encodeURIComponent(coursePath(destination))
  );
}
