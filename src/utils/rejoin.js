// How long Shadow stays away after it heard the name of the user. The same limits as in the API.
export const DEFAULT_REJOIN_SECONDS = 120;
const MIN = 10;
const MAX = 7200;

export const toDuration = (total = DEFAULT_REJOIN_SECONDS) => ({
  minutes: String(Math.floor(total / 60)),
  seconds: String(total % 60),
});

// Both boxes empty means the usual time.
export const toSeconds = ({ minutes, seconds }) =>
  minutes === "" && seconds === "" ? DEFAULT_REJOIN_SECONDS : Number(minutes) * 60 + Number(seconds);

// What is wrong with the typed time, or undefined.
export function rejoinProblem(value) {
  if (Number(value.seconds) > 59) return "Use at most 59 seconds.";
  const total = toSeconds(value);
  if (total < MIN) return `Use at least ${MIN} seconds. Shadow needs this time to leave the room.`;
  if (total > MAX) return `Use at most ${MAX / 60} minutes.`;
  return undefined;
}
