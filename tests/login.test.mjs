import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import assert from "node:assert/strict";
import test from "node:test";

test("production login, permissions and sign-out with local Supabase responses", async (t) => {
  const user = { id: "synthetic", email: "dispatch@example.test" };
  const mock = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    let body = "";
    for await (const chunk of req) body += chunk;
    if (req.url.startsWith("/auth/v1/token")) {
      if (JSON.parse(body).password !== "local-test") {
        res.statusCode = 400;
        return res.end(JSON.stringify({ message: "Invalid credentials" }));
      }
      return res.end(JSON.stringify({ user, access_token: "local", refresh_token: "local-refresh", expires_in: 3600, token_type: "bearer" }));
    }
    if (req.url === "/auth/v1/user") return res.end(JSON.stringify(user));
    if (req.url.startsWith("/rest/v1/rpc/get_current_user_permissions")) {
      return res.end(JSON.stringify([{ user_id: user.id, role_name: "dispatcher" }]));
    }
    if (req.url.startsWith("/rest/v1/shipments?")) {
      return res.end(JSON.stringify([{ id: "TEST", created_at: new Date().toISOString(), status: "Waiting",
        shipment_stops: [
          {address:"End", stop_order:2, latitude:10.5, longitude:-67},
          {address:"Start", stop_order:1, latitude:10, longitude:-66},
        ] }]));
    }
    if (req.url.startsWith("/route/v1/driving/-66,10;-67,10.5?")) {
      return res.end(JSON.stringify({ code: "Ok", routes: [{ geometry: "synthetic-test" }] }));
    }
    res.end("[]");
  });
  mock.listen(0, "127.0.0.1");
  await once(mock, "listening");
  t.after(() => mock.close());
  const host = "http://127.0.0.1";
  const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3159"], {
    env: { ...process.env, NODE_ENV: "production", NEXT_PUBLIC_SUPABASE_URL: host + ":" + mock.address().port,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "local", SUPABASE_SECRET_KEY: "local", OSRM_BASE_URL: host + ":" + mock.address().port },
    windowsHide: true,
  });
  t.after(() => app.kill());
  app.stderr.pipe(process.stderr);
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error("Server startup timed out")), 15000);
    app.once("exit", () => { clearTimeout(timeout); reject(Error("Server stopped")); });
    app.stdout.on("data", chunk => {
      if (chunk.toString().includes("Ready")) { clearTimeout(timeout); resolve(); }
    });
  });
  const request = (path, options) => fetch(host + ":3159" + path, { redirect: "manual", ...options });
  const login = body => request("/auth/account", { method: "POST", body });
  assert.doesNotMatch(await (await request("/login")).text(), /Open dispatcher demo|Abrir demo de despacho/);
  assert.equal((await request("/dispatcher", { headers: { cookie: "fleetcav_test_session=enabled" } })).status, 307);
  for (const body of ["{", "null", '{"email":42}', JSON.stringify({ email: user.email, password: "wrong" })]) {
    assert.equal((await login(body)).status, 400);
  }
  const result = await login(JSON.stringify({ email: user.email, password: "local-test" }));
  assert.equal((await result.json()).redirectTo, "/dispatcher");
  const cookies = result.headers.getSetCookie();
  const headers = { cookie: cookies.map(c => c.split(";")[0]).join("; ") };
  assert.match(cookies.find(c => c.startsWith("fleetcav_access_token=")), /HttpOnly/);
  assert.equal((await request("/login", { headers })).headers.has("set-cookie"), false);
  assert.equal((await (await request("/auth/account", { headers })).json()).role, "dispatcher");
  assert.equal((await request("/dispatcher", { headers })).status, 200);
  assert.equal((await request("/admin", { headers })).status, 307);
  const route = await request("/api/road-route?shipment=TEST", { headers });
  assert.deepEqual(await route.json(), { geometry: "synthetic-test", source: "osrm" });
  assert.equal((await request("/api/road-route?shipment=UNKNOWN", { headers })).status, 404);
  const logout = await request("/auth/account", { method: "DELETE", headers });
  assert.match(logout.headers.getSetCookie().find(c => c.startsWith("fleetcav_access_token=")), /Max-Age=0/);
});
