// Label and colour of every status. The text is always shown, never the colour alone.
export const SCHEDULE_STATUS = {
  SCHEDULED: { label: "Scheduled", variant: "blue" },
  PAUSED: { label: "Paused", variant: "amber" },
  FINISHED: { label: "Finished", variant: "gray" },
  CANCELLED: { label: "Cancelled", variant: "gray" },
};

export const CALL_STATUS = {
  NEEDS_LINK: { label: "Needs link", variant: "amber" },
  SCHEDULED: { label: "Scheduled", variant: "blue" },
  JOINING: { label: "Joining", variant: "teal" },
  WAITING_FOR_HOST: { label: "Waiting for host", variant: "purple" },
  IN_PROGRESS: { label: "In progress", variant: "green" },
  RECONNECTING: { label: "Reconnecting", variant: "amber" },
  COMPLETED: { label: "Completed", variant: "green" },
  SKIPPED: { label: "Skipped", variant: "gray" },
  FAILED: { label: "Failed", variant: "red" },
  CANCELLED: { label: "Cancelled", variant: "gray" },
};

export const SUMMARY_STATUS = {
  OFF: { label: "Off", variant: "gray" },
  PENDING: { label: "Pending", variant: "teal" },
  GENERATING: { label: "Generating", variant: "purple" },
  READY: { label: "Ready", variant: "green" },
  UNAVAILABLE: { label: "Unavailable", variant: "gray" },
  FAILED: { label: "Failed", variant: "red" },
};

export const CONNECTION_STATUS = {
  NOT_CONNECTED: { label: "Not connected", variant: "gray" },
  CONNECTED: { label: "Connected", variant: "green" },
  NEEDS_ATTENTION: { label: "Needs attention", variant: "amber" },
};

export const CHANGE_STATUS = {
  UPDATED: { label: "Changed", variant: "blue" },
  ADDED: { label: "New", variant: "green" },
  REMOVED: { label: "Removed", variant: "red" },
  OVERRIDDEN: { label: "Own settings", variant: "purple" },
};
