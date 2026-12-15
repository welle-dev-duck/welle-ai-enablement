import { NextResponse } from "next/server";
import {
  authOrigin,
  courseOrigin,
  coursePath,
  signInUrl,
} from "@/lib/course-hosts";

export async function POST(request: Request) {
  if (
    request.headers.get("origin") !== authOrigin ||
    request.headers.get("host") !== new URL(courseOrigin).host
  )
    return new Response(null, { status: 403 });
  const data = await request.formData();
  const token = data.get("token");
  const to = coursePath(data.get("to"));
  if (typeof token !== "string" || !token)
    return new Response(null, { status: 400 });
  const result = await fetch(
    (process.env.BACKEND_URL ?? "http://localhost:3000/api") +
      "/auth/one-time-token/verify",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: courseOrigin },
      body: JSON.stringify({ token }),
      cache: "no-store",
    },
  );
  if (!result.ok)
    return NextResponse.redirect(signInUrl(to) + "&reauth=1", 303);
  const response = NextResponse.redirect(new URL(to, courseOrigin), 303);
  for (const cookie of result.headers.getSetCookie())
    response.headers.append("Set-Cookie", cookie);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
