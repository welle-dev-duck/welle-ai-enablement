import { NextResponse, type NextRequest } from "next/server";
import { authOrigin, courseOrigin } from "@/lib/course-hosts";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host");
  const path = request.nextUrl.pathname;
  const courses = host === new URL(courseOrigin).host;
  const auth = host === new URL(authOrigin).host;
  const to = (origin: string, route: string) =>
    NextResponse.redirect(new URL(route + request.nextUrl.search, origin));
  if (path === "/" && courses) return to(courseOrigin, "/courses");
  if (path === "/" && auth)
    return NextResponse.redirect(
      new URL("/auth/sign-in?course=/library", authOrigin),
    );
  if (
    /^\/(courses|learn|redeem|orders|team|library|session)(\/|$)/.test(path) &&
    !courses
  ) {
    if (request.method !== "GET")
      return new NextResponse(null, { status: 404 });
    return to(courseOrigin, path);
  }
  if (path === "/auth/course-return" && !auth) return to(authOrigin, path);
  if (
    path === "/auth/sign-in" &&
    request.nextUrl.searchParams.has("course") &&
    !auth
  )
    return to(authOrigin, path);
  return NextResponse.next();
}
export const config = {
  matcher: [
    "/",
    "/auth/:path*",
    "/courses/:path*",
    "/redeem/:path*",
    "/learn/:path*",
    "/library",
    "/team",
    "/session",
    "/orders",
  ],
};
