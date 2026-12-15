import { z } from "zod";
const site = new URL(process.env.WEB_URL ?? "http://localhost:3001");
export const homeUrl = site.origin + "/";
export const courseOrigin = site.protocol + "//courses." + site.host;
export const adminOrigin = site.protocol + "//admin." + site.host;
export const authOrigin = site.protocol + "//auth." + site.host;
export function coursePath(value: unknown) {
  if (typeof value !== "string") return "/courses";
  const [path, query, ...extra] = value.split("?");
  if (
    extra.length ||
    !/^\/(?:admin|inbox|library|profile|settings|team|orders|courses(?:\/[a-z0-9-]+)?|learn\/[a-z0-9-]+|redeem\/[a-z0-9-]+)$/.test(
      path,
    )
  )
    return "/courses";
  if (!query) return path;
  if (path.startsWith("/learn/") && query === "view=outline")
    return path + "?view=outline";
  const params = new URLSearchParams(query);
  if (path.startsWith("/learn/") && params.get("view") === "notes") {
    if (params.size === 1) return path + "?view=notes";
    const lesson = z.uuidv7().safeParse(params.get("lesson"));
    if (params.size === 2 && lesson.success)
      return path + "?lesson=" + lesson.data + "&view=notes";
    return "/courses";
  }
  if (
    path === "/library" &&
    params.size === 1 &&
    z.uuidv7().safeParse(params.get("completion") ?? params.get("certificate"))
      .success
  )
    return path + "?" + params.toString();
  if (path === "/team") {
    const valid = (key: string) =>
      z.uuidv7().safeParse(params.get(key)).success;
    if (
      (params.size === 1 && valid("decision")) ||
      (params.size === 2 && valid("team") && valid("application"))
    )
      return path + "?" + params.toString();
    return "/team";
  }
  if (
    ((path === "/orders" && params.has("receipt")) ||
      path.startsWith("/learn/")) &&
    params.size === 1 &&
    z.uuidv7().safeParse(params.get(path === "/orders" ? "receipt" : "lesson"))
      .success
  )
    return path + "?" + params.toString();
  if (!path.startsWith("/courses/")) return "/courses";
  for (const [key, item] of params) {
    if (params.getAll(key).length !== 1) return "/courses";
    if (
      key === "seats"
        ? !/^(?:[1-9][0-9]?|100)$/.test(item)
        : !["confirmation", "request"].includes(key) ||
          !z.uuidv7().safeParse(item).success
    )
      return "/courses";
  }
  return path + "?" + params.toString();
}
export function signInUrl(destination: string) {
  return (
    authOrigin +
    "/auth/sign-in?course=" +
    encodeURIComponent(coursePath(destination))
  );
}
