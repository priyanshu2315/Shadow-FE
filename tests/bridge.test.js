import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it } from "vitest";
import { serviceProblem } from "../src/constants/bridge.js";
import { attachStore, client } from "../src/redux/axiosClient.js";
import { checkConnection, disconnectBridge, saveConnection, testConnection } from "../src/redux/actions/bridgeActions.js";
import authReducer from "../src/redux/slices/authSlice.js";
import bridgeReducer from "../src/redux/slices/bridgeSlice.js";
import liveReducer from "../src/redux/slices/liveSlice.js";
import { onlyAvailable } from "../src/pages/schedules/scheduleForm.js";
import { bridgeSchema } from "../src/validation/bridgeSchema.js";

const TOKEN = "secret-agent-token";
const CONNECTED = {
  status: "CONNECTED",
  maskedIdentifier: "AG***01",
  lastVerifiedAt: "2027-01-01T02:30:00.289Z",
  reason: null,
  reasonLabel: null,
};

let store;
let requests;
let recorded;

// Replaces the network and records requests and Redux actions, as Redux DevTools would.
function answerWith(status, data) {
  client.defaults.adapter = async (config) => {
    requests.push(config);
    const response = { status, data, headers: {}, config };
    if (status < 400) return response;
    throw Object.assign(new Error("Request failed"), { isAxiosError: true, config, response });
  };
}

beforeEach(() => {
  requests = [];
  recorded = [];
  store = configureStore({
    reducer: { auth: authReducer, bridge: bridgeReducer, live: liveReducer },
    preloadedState: { auth: { token: "shadow-session", expiresAt: null, user: { name: "Priya" }, signedOut: false } },
    middleware: (defaults) =>
      defaults().concat(() => (next) => (action) => {
        recorded.push(action);
        return next(action);
      }),
  });
  attachStore(store);
});

describe("agent token field", () => {
  const messageOf = (agentToken) => bridgeSchema.validate({ agentToken }).then(() => null, (error) => error.message);

  it("removes spaces around the token and accepts any other shape", async () => {
    expect(await bridgeSchema.validate({ agentToken: `  ${TOKEN}\n` })).toEqual({ agentToken: TOKEN });
    expect(await messageOf("x".repeat(16_384))).toBeNull();
    expect(await messageOf(` ${"x".repeat(16_384)} `)).toBeNull();
  });

  it("refuses an empty token, spaces inside and more than 16,384 characters", async () => {
    expect(await messageOf("   ")).toBe("Enter your Bridge agent token.");
    expect(await messageOf("two parts")).toMatch(/no spaces/);
    expect(await messageOf("two\tparts")).toMatch(/no spaces/);
    expect(await messageOf("x".repeat(16_385))).toMatch(/too long/);
  });
});

describe("agent token requests", () => {
  it("sends only the token, in the body, beside the Shadow session", async () => {
    answerWith(200, { data: { verified: true } });
    await store.dispatch(testConnection(() => ` ${TOKEN} `));
    expect(JSON.parse(requests[0].data)).toEqual({ agentToken: TOKEN });
    expect(requests[0].headers.Authorization).toBe("Bearer shadow-session");
    expect(`${requests[0].url}${JSON.stringify(requests[0].params ?? {})}`).not.toContain(TOKEN);
  });

  it("a test does not connect, saving does", async () => {
    answerWith(200, { data: { verified: true } });
    await store.dispatch(testConnection(() => TOKEN));
    expect(store.getState().bridge.connection.data).toBeNull();
    expect(store.getState().live.version).toBe(0);

    answerWith(200, { data: CONNECTED });
    await store.dispatch(saveConnection(() => TOKEN));
    expect(requests[1].method).toBe("put");
    expect(store.getState().bridge).toMatchObject({ connection: { data: CONNECTED }, tokenSavedAt: CONNECTED.lastVerifiedAt });
    expect(store.getState().live.version).toBe(1);
  });

  it("keeps the token out of the store and out of every action, also after an error", async () => {
    answerWith(200, { data: CONNECTED });
    await store.dispatch(saveConnection(() => TOKEN));
    answerWith(400, { error: `agentToken: ${TOKEN} is wrong`, code: "VALIDATION_ERROR" });
    await store.dispatch(saveConnection(() => TOKEN));
    expect(recorded.length).toBeGreaterThanOrEqual(4);
    expect(JSON.stringify([recorded, store.getState()])).not.toContain(TOKEN);
  });

  it.each([
    [422, "BRIDGE_INVALID_CREDENTIALS", /^Invalid agent token/],
    [422, "BRIDGE_VERIFICATION_REQUIRED", /^Bridge requires additional verification/],
    [503, "BRIDGE_UNAVAILABLE", /^Bridge is temporarily unavailable/],
    [409, "CALL_IN_PROGRESS", /^A meeting is currently active/],
    [503, "BRIDGE_NOT_READY", /^Shadow could not confirm the agent identity/],
    [500, "INTERNAL_ERROR", /^Something went wrong/],
  ])("explains %i %s and does not sign out", async (status, code, message) => {
    answerWith(status, { error: "TypeError: at line 12", code });
    const { payload } = await store.dispatch(saveConnection(() => TOKEN));
    expect(payload).toEqual({ status, code, message: expect.stringMatching(message) });
    expect(store.getState().auth.token).toBe("shadow-session");
  });

  it("waits longer than the 30 seconds a live check may need", async () => {
    answerWith(200, { data: { verified: true } });
    await store.dispatch(testConnection(() => TOKEN));
    await store.dispatch(saveConnection(() => TOKEN));
    for (const { timeout } of requests) expect(timeout).toBeGreaterThan(30_000);
  });

  it("checks the saved token without sending one, and shows the new state", async () => {
    answerWith(200, { data: CONNECTED });
    await store.dispatch(saveConnection(() => TOKEN));
    const verified = { ...CONNECTED, lastVerifiedAt: "2027-01-02T02:30:00.000Z" };
    answerWith(200, { data: verified });
    await store.dispatch(checkConnection());
    expect(requests[1]).toMatchObject({ method: "post", url: "/bridge/connection/check" });
    expect(requests[1].data).toBeUndefined();
    expect(requests[1].timeout).toBeGreaterThan(30_000);
    expect(store.getState().bridge).toMatchObject({ connection: { data: verified }, tokenSavedAt: verified.lastVerifiedAt });

    const expired = { ...verified, status: "NEEDS_ATTENTION", reason: "LOGIN_EXPIRED", reasonLabel: "Login expired" };
    answerWith(200, { data: expired });
    await store.dispatch(checkConnection());
    expect(store.getState().bridge.connection.data).toEqual(expired);

    answerWith(503, { error: "x", code: "BRIDGE_UNAVAILABLE" });
    const { payload } = await store.dispatch(checkConnection());
    expect(payload.message).toMatch(/^Bridge is temporarily unavailable/);
    expect(store.getState().bridge.connection.data).toEqual(expired);
  });

  it("reloads when Bridge was already disconnected", async () => {
    answerWith(404, { error: "Bridge is not connected.", code: "BRIDGE_NOT_CONNECTED" });
    await store.dispatch(disconnectBridge());
    expect(store.getState().live.version).toBe(1);
  });
});

describe("what the server can do", () => {
  const live = { mode: "LIVE", isSimulation: false, executionEnabled: true, browserConfigured: true };

  it("names the reason why no meetings are joined", () => {
    expect(serviceProblem(live)).toBeNull();
    expect(serviceProblem({ ...live, executionEnabled: false })).toMatchObject({ title: "Scheduling is switched off", blocksToken: false });
    expect(serviceProblem({ ...live, browserConfigured: false, executionEnabled: false })).toMatchObject({
      title: "Bridge setup pending",
      blocksToken: true,
    });
  });

  it("does not ask for a browser in simulation, and copes with answers without these fields", () => {
    expect(serviceProblem({ mode: "SIMULATION", executionEnabled: true, browserConfigured: false })).toBeNull();
    expect(serviceProblem({ mode: "LIVE" })).toBeNull();
    expect(serviceProblem(null)).toBeNull();
  });

  it("switches off what is not available in a copied schedule", () => {
    const off = { available: false };
    const values = { meetingName: "Standup", microphone: false, camera: true, summaryEnabled: true };
    expect(onlyAvailable(values, { microphone: off, camera: off, summary: off })).toEqual({
      meetingName: "Standup",
      microphone: false,
      camera: false,
      photoGalleryId: "",
      summaryEnabled: false,
    });
    expect(onlyAvailable(values, { microphone: off, camera: off, summary: { available: true } }).summaryEnabled).toBe(true);
  });
});
