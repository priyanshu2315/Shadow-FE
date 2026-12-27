export function Logo({ dark = false }) {
  return (
    <img
      src="/shadow-logo.svg"
      alt="Shadow"
      width="280"
      height="201"
      className={dark ? "h-auto w-28 invert" : "h-auto w-36"}
    />
  );
}
