// Emails about a call link to /calls/:id#signin=<token>.
export const signInToken = (hash) => new URLSearchParams(hash.replace(/^#/, "")).get("signin");

export const isInFuture = (instant) => Date.parse(instant) > Date.now();
