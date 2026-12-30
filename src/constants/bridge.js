// What the user reads for an error code of the Bridge endpoints. Texts of the server are not shown
// here, so no technical detail can reach the screen.
const ERROR_MESSAGES = {
  VALIDATION_ERROR: "This agent token cannot be used. Check that you copied all of it, without spaces.",
  BRIDGE_INVALID_CREDENTIALS: "Invalid agent token. Please check your token and try again.",
  BRIDGE_VERIFICATION_REQUIRED: "Bridge requires additional verification. Complete it in Bridge and try again.",
  BRIDGE_UNAVAILABLE: "Bridge is temporarily unavailable. Please try again later.",
  BRIDGE_NOT_READY:
    "Shadow could not confirm the agent identity on the Bridge page. Check that this is your agent token, or ask your administrator to check the Bridge setup.",
  CALL_IN_PROGRESS: "A meeting is currently active. Leave the meeting before replacing this connection.",
};

export function toBridgeError(error) {
  const message = ERROR_MESSAGES[error.code] ?? (error.status >= 500 ? "Something went wrong. Please try again." : error.message);
  return { ...error, message };
}

// In live mode Bridge opens in a browser on the server.
export const LIVE_CHECK = "Bridge checks the token. This can take up to 30 seconds.";

const SETUP_PENDING = {
  title: "Bridge setup pending",
  text: "The Bridge setup of this server is not finished. Until then tokens cannot be checked, new schedules cannot be created and no meetings are joined.",
  blocksToken: true,
};
const JOINING_OFF = {
  title: "Scheduling is switched off",
  text: "This server does not join meetings at the moment. New schedules cannot be created, and planned calls are skipped at their start time.",
  blocksToken: false,
};

// Why this server joins no meetings, or null. `config` is the answer of GET /bridge/config.
// In simulation `browserConfigured` is always false and means nothing.
export function serviceProblem(config) {
  if (config?.mode === "LIVE" && config.browserConfigured === false) return SETUP_PENDING;
  if (config?.executionEnabled === false) return JOINING_OFF;
  return null;
}

// The next step while the connection has the status NEEDS_ATTENTION.
export const attentionMessage = (reason) =>
  reason === "LOGIN_EXPIRED"
    ? "Bridge no longer accepts the saved sign-in. Enter a valid replacement token to continue attending scheduled meetings."
    : "Your Bridge connection needs attention. Reconnect your agent to continue attending scheduled meetings.";
