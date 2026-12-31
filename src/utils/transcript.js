// Shadow recognises a name a moment after it was said, sometimes when the sentence is already over.
const LATE_MS = 4000;

// The part of the text in which a name was heard, or undefined while it is not written yet.
export function findPart(mention, parts) {
  const heardAt = Date.parse(mention.heardAt);
  return parts.findLast(
    ({ startedAt, endedAt }) => Date.parse(startedAt) <= heardAt && heardAt - Date.parse(endedAt) < LATE_MS,
  );
}

// "heard as" only when it says more than the name itself.
export const heardAsText = ({ name, heardAs }) =>
  heardAs.toLowerCase() === name.toLowerCase() ? null : heardAs.toLowerCase();
