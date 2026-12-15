import { developmentExamples } from "@/starter/development-examples";
import { NextResponse, type NextRequest } from "next/server";
import { adminOrigin, authOrigin, courseOrigin } from "@/lib/course-hosts";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host");
  const path = request.nextUrl.pathname;
  if (
    !developmentExamples &&
    /^\/(?:q|app\/(?:customers|customer-detail|projects|project-detail|quotes))(?:\/|$)/.test(
      path,
    )
  )
    return new NextResponse(null, { status: 404 });
  const courses = host === new URL(courseOrigin).host;
  const auth = host === new URL(authOrigin).host;
  const to = (origin: string, route: string) =>
    NextResponse.redirect(new URL(route + request.nextUrl.search, origin));
  const admin = host === new URL(adminOrigin).host;
  if (path === "/" && admin) return to(adminOrigin, "/admin");
  if (path === "/admin" && !admin) return to(adminOrigin, path);
  if (path === "/session" && admin) return NextResponse.next();
  if (path === "/" && courses) return to(courseOrigin, "/courses");
  if (path === "/" && auth)
    return NextResponse.redirect(
      new URL("/auth/sign-in?course=/library", authOrigin),
    );
  if (
    /^\/(courses|learn|redeem|inbox|orders|team|library|profile|settings|session)(\/|$)/.test(
      path,
    ) &&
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
    "/q/:path*",
    "/app/:path*",
    "/courses/:path*",
    "/redeem/:path*",
    "/learn/:path*",
    "/admin",
    "/library",
    "/profile",
    "/settings",
    "/team",
    "/session",
    "/inbox",
    "/orders",
  ],
};
