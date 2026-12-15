import { NextResponse } from "next/server";
import {
  adminOrigin,
  authOrigin,
  courseOrigin,
  coursePath,
  signInUrl,
} from "@/lib/course-hosts";

export async function POST(request: Request) {
  if (
    request.headers.get("origin") !== authOrigin ||
    ![new URL(courseOrigin).host, new URL(adminOrigin).host].includes(
      request.headers.get("host") ?? "",
    )
  )
    return new Response(null, { status: 403 });
  const data = await request.formData();
  const token = data.get("token");
  const to = coursePath(data.get("to"));
  const target = to === "/admin" ? adminOrigin : courseOrigin;
  if (request.headers.get("host") !== new URL(target).host)
    return new Response(null, { status: 403 });
  if (typeof token !== "string" || !token)
    return new Response(null, { status: 400 });
  const verify = () =>
    fetch(
      (process.env.BACKEND_URL ?? "http://localhost:3000/api") +
        "/auth/one-time-token/verify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: target },
        body: JSON.stringify({ token }),
        cache: "no-store",
      },
    );
  let result = await verify();
  // Only a throttled request is guaranteed not to have consumed the token.
  if (result.status === 429) {
    const seconds = Number(
      result.headers.get("Retry-After") ?? result.headers.get("X-Retry-After"),
    );
    if (Number.isInteger(seconds) && seconds > 0 && seconds <= 6) {
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
      if (!request.signal.aborted) result = await verify();
    }
  }
  if (!result.ok)
    return NextResponse.redirect(signInUrl(to) + "&reauth=1", 303);
  const response = NextResponse.redirect(new URL(to, target), 303);
  for (const cookie of result.headers.getSetCookie())
    response.headers.append("Set-Cookie", cookie);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
