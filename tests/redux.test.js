import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { attachStore, client } from "../src/redux/axiosClient.js";
import { fetchActiveCalls, fetchCall, fetchCalls, skipCall } from "../src/redux/actions/callActions.js";
import { login } from "../src/redux/actions/authActions.js";
import authReducer from "../src/redux/slices/authSlice.js";
import callReducer from "../src/redux/slices/callSlice.js";
import liveReducer from "../src/redux/slices/liveSlice.js";
import { notify } from "../src/utils/notify.js";

// Replaces the network. `reply(config)` returns { status, data } or a promise of it.
function answerWith(reply) {
  client.defaults.adapter = async (config) => {
    const { status, data } = await reply(config);
    const response = { status, data, headers: {}, config };
    if (status < 400) return response;
    throw Object.assign(new Error("Request failed"), { isAxiosError: true, config, response });
  };
}

const list = (...ids) => ({ status: 200, data: { data: { array: ids.map((id) => ({ id })), totalCount: ids.length } } });

let store;
beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(notify, "error").mockImplementation(() => {});
  store = configureStore({
    reducer: { auth: authReducer, calls: callReducer, live: liveReducer },
    preloadedState: { auth: { token: "token-1", expiresAt: null, user: { name: "Priya" }, signedOut: false } },
  });
  attachStore(store);
});

describe("requests", () => {
  it("unwraps the answer and sends the token", async () => {
    let sent;
    answerWith((config) => {
      sent = config;
      return list("a");
    });
    await store.dispatch(fetchCalls({ query: { scope: "past", sortBy: "startAt", sortOrder: "asc" } }));
    expect(sent.headers.Authorization).toBe("Bearer token-1");
    expect(sent.params).toEqual({ scope: "past", sortOrder: "asc" });
    expect(store.getState().calls).toMatchObject({ list: [{ id: "a" }], totalCount: 1, loaded: true, loading: false });
  });

  it("shows an error once and keeps it for the page", async () => {
    answerWith(() => ({ status: 500, data: { error: "Something broke.", code: "INTERNAL_ERROR" } }));
    await store.dispatch(fetchCalls({ query: {} }));
    expect(store.getState().calls.error).toEqual({ status: 500, code: "INTERNAL_ERROR", message: "Something broke." });
    expect(notify.error).toHaveBeenCalledExactlyOnceWith("Something broke.");
  });

  it("explains a missing connection", async () => {
    client.defaults.adapter = async (config) => {
      throw Object.assign(new Error("Network Error"), { isAxiosError: true, config, code: "ERR_NETWORK" });
    };
    await store.dispatch(fetchCalls({ query: {} }));
    expect(store.getState().calls.error).toMatchObject({ status: 0, code: "NETWORK_ERROR" });
  });

  it("signs out on 401, but not because of a wrong password", async () => {
    answerWith(() => ({ status: 401, data: { error: "Wrong.", code: "INVALID_LOGIN" } }));
    const result = await store.dispatch(login({ email: "a@b.co", password: "x" }));
    expect(result.payload.code).toBe("INVALID_LOGIN");
    expect(store.getState().auth.token).toBe("token-1");

    answerWith(() => ({ status: 401, data: { error: "Please sign in again.", code: "UNAUTHENTICATED" } }));
    await store.dispatch(fetchCalls({ query: {} }));
    expect(store.getState().auth.token).toBeNull();
  });
});

describe("loading lists", () => {
  it("ignores a cancelled request, whatever the order of the answers", async () => {
    const release = {};
    answerWith(async ({ params, signal }) => {
      await new Promise((resolve, reject) => {
        release[params.search] = resolve;
        signal.addEventListener("abort", () => reject(new client.CancelledForTest()));
      });
      return list(params.search);
    });
    client.CancelledForTest = class extends Error {
      code = "ERR_CANCELED";
      __CANCEL__ = true;
    };

    const first = store.dispatch(fetchCalls({ query: { search: "old" } }));
    await vi.waitFor(() => expect(release.old).toBeDefined());
    first.abort();
    const second = store.dispatch(fetchCalls({ query: { search: "new" } }));
    await first;
    // The end of the first request must not look like the end of the second one.
    expect(store.getState().calls).toMatchObject({ loading: true, error: null });

    await vi.waitFor(() => expect(release.new).toBeDefined());
    release.new();
    await second;
    expect(store.getState().calls).toMatchObject({ list: [{ id: "new" }], loading: false, error: null });
    expect(notify.error).not.toHaveBeenCalled();
  });

  it("keeps the shown data when a quiet reload fails", async () => {
    answerWith(() => list("a"));
    await store.dispatch(fetchCalls({ query: {} }));
    answerWith(() => ({ status: 503, data: { error: "Down.", code: "SERVICE_DEGRADED" } }));
    await store.dispatch(fetchCalls({ query: {}, background: true }));
    expect(store.getState().calls).toMatchObject({ list: [{ id: "a" }], error: null });
    expect(notify.error).not.toHaveBeenCalled();
  });

  it("keeps the running calls apart from the list on the page", async () => {
    answerWith(({ params }) => list(params.scope === "active" ? "running" : "a"));
    await store.dispatch(fetchCalls({ query: { scope: "past" } }));
    await store.dispatch(fetchActiveCalls({ scheduleId: "s" }));
    expect(store.getState().calls).toMatchObject({ list: [{ id: "a" }], active: { list: [{ id: "running" }], loaded: true } });
  });

  it("notices when the shown record was deleted", async () => {
    answerWith(() => ({ status: 200, data: { data: { id: "a" } } }));
    await store.dispatch(fetchCall({ id: "a" }));
    answerWith(() => ({ status: 404, data: { error: "Call not found.", code: "NOT_FOUND" } }));
    await store.dispatch(fetchCall({ id: "a", background: true }));
    expect(store.getState().calls.current.error.status).toBe(404);
  });

  it("reloads after a change, and when a record has moved on (409)", async () => {
    answerWith(() => ({ status: 200, data: { data: { id: "a" } } }));
    await store.dispatch(skipCall("a"));
    expect(store.getState().live.version).toBe(1);
    answerWith(() => ({ status: 409, data: { error: "Too late.", code: "CALL_NOT_EDITABLE" } }));
    await store.dispatch(skipCall("a"));
    expect(store.getState().live.version).toBe(2);
  });
});
