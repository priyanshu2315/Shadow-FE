// Only what differs from the saved call. An empty object means that nothing changed.
export function toCallChanges(call, values) {
  const meetingUrl = values.meetingUrl.trim();
  return {
    ...(meetingUrl && { meetingUrl }),
    ...(values.startTime !== call.startTime && { startTime: values.startTime }),
    ...(values.endTime !== call.endTime && { endTime: values.endTime }),
    ...(values.summaryEnabled !== call.summary.enabled && { summaryEnabled: values.summaryEnabled }),
  };
}
