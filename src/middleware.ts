import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const sessionId = request.cookies.get("admin_session")?.value;

    if (!sessionId) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    try {
      const baseUrl = request.nextUrl.origin;
      const res = await fetch(`${baseUrl}/api/admin/session`, {
        headers: { cookie: `admin_session=${sessionId}` },
      });

      if (!res.ok) {
        const response = NextResponse.redirect(new URL("/admin/login", request.url));
        response.cookies.delete("admin_session");
        return response;
      }
    } catch {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};