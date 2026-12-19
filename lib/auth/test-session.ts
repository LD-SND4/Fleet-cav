export const testLoginEmail = "demo@fleet-cav.test";
export const testSessionCookie = "fleetcav_test_session";
export const testSessionValue = "enabled";

export function isTestSessionEnabled() {
  return process.env.NODE_ENV !== "production";
}
