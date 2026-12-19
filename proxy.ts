import { NextRequest, NextResponse } from "next/server";

import { getPermissionForPath, parseSerializedPermissions } from "@/lib/auth/permissions";
import { isTestSessionEnabled, testSessionCookie, testSessionValue } from "@/lib/auth/test-session";

const protectedPrefixes = ["/admin", "/dispatcher", "/driver", "/viewer"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const protectedRoute = protectedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (!protectedRoute) {
    return NextResponse.next();
  }

  const accessTokenCookie = request.cookies.get("fleetcav_access_token");
  const testSession = request.cookies.get(testSessionCookie);
  const permissionsCookie = request.cookies.get("fleetcav_permissions");
  const roleCookie = request.cookies.get("fleetcav_role");
  const userIdCookie = request.cookies.get("fleetcav_user_id");

  if (isTestSessionEnabled() && testSession?.value === testSessionValue) {
    return NextResponse.next();
  }

  if (accessTokenCookie && permissionsCookie && roleCookie && userIdCookie) {
    const requiredPermission = getPermissionForPath(pathname);
    const sessionPermissions = parseSerializedPermissions(permissionsCookie.value);

    if (!requiredPermission || sessionPermissions.includes(requiredPermission)) {
      return NextResponse.next();
    }

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("permissionDenied", requiredPermission);

    return NextResponse.redirect(loginUrl);
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.searchParams.set("next", pathname);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/dispatcher/:path*", "/driver/:path*", "/viewer/:path*"],
};
