// Shared reducers for loading data. Only the newest request may change the state: the answer
// (or the cancellation) of an older one arrives later and is ignored.

const start = (state, { meta }) => {
  state.requestId = meta.requestId;
  if (meta.arg.background) return;
  state.loading = true;
  state.error = null;
};

const finish = (state, { meta }) => {
  if (state.requestId !== meta.requestId) return false;
  state.requestId = null;
  state.loading = false;
  return true;
};

const fail = (state, action) => {
  if (!finish(state, action) || action.meta.aborted || action.payload?.canceled) return;
  // A failed quiet reload keeps what is already on the screen, except when it no longer exists.
  if (action.meta.arg.background && state.loaded && action.payload?.status !== 404) return;
  state.error = action.payload ?? { message: "Something went wrong. Please try again." };
};

export const listState = { list: [], totalCount: 0, loaded: false, loading: false, error: null, requestId: null };

export function addListCases(builder, thunk) {
  builder
    .addCase(thunk.pending, start)
    .addCase(thunk.fulfilled, (state, action) => {
      if (!finish(state, action)) return;
      state.list = action.payload.array;
      state.totalCount = action.payload.totalCount;
      state.loaded = true;
      state.error = null;
    })
    .addCase(thunk.rejected, fail);
}

export const itemState = { data: null, loaded: false, loading: false, error: null, requestId: null };

// `part` picks the piece of the slice that holds the item, for example (state) => state.current.
export function addItemCases(builder, thunk, part = (state) => state) {
  builder
    .addCase(thunk.pending, (state, action) => start(part(state), action))
    .addCase(thunk.fulfilled, (state, action) => {
      const item = part(state);
      if (!finish(item, action)) return;
      Object.assign(item, { data: action.payload, loaded: true, error: null });
    })
    .addCase(thunk.rejected, (state, action) => fail(part(state), action));
}
