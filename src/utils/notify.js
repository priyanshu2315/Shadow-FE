import toast from "react-hot-toast";

// The same text never appears twice at once, for example when several requests fail together.
export const notify = {
  success: (message) => toast.success(message, { id: message }),
  error: (message) => toast.error(message, { id: message, duration: 6000 }),
  saved: (name) => notify.success(`${name} saved`),
};
