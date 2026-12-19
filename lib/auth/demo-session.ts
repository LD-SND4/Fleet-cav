import "server-only";

import { cookies } from "next/headers";

import { isTestSessionEnabled, testSessionCookie, testSessionValue } from "./test-session";

export async function isDemoSession() {
  return isTestSessionEnabled() && (await cookies()).get(testSessionCookie)?.value === testSessionValue;
}
