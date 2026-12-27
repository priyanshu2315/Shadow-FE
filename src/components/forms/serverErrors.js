// Which field an error code of the API belongs to (docs/FRONTEND_API.md, section 14).
const FIELD_OF_CODE = {
  EMAIL_TAKEN: "email",
  INVALID_MEETING_LINK: "meetingUrl",
  LINK_REQUIRED: "meetingUrl",
  LINK_PER_CALL: "meetingUrl",
  END_BEFORE_START: "endTime",
  START_IN_PAST: "startTime",
  INVALID_LOCAL_TIME: "startTime",
  WEEKDAYS_REQUIRED: "weekdays",
  UNTIL_BEFORE_START: "untilDate",
  WRONG_PASSWORD: "currentPassword",
  BRIDGE_INVALID_CREDENTIALS: "agentToken",
};

// Puts the message next to its field, or above the button (FormError) when no field fits.
// `sent` holds the values of the refused request: a field that was corrected while the answer was
// on its way gets no error.
export function showServerError(form, error, sent) {
  const values = form.getValues();
  const field = FIELD_OF_CODE[error.code];
  if (field in values && values[field] !== sent[field]) return;
  const target = field in values ? field : "root.server";
  form.setError(target, { type: "server", message: error.message }, { shouldFocus: true });
}
