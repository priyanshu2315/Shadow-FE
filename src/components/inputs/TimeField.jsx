import { TextField } from "./TextField.jsx";

// Value: "HH:mm", 24-hour. The browser shows it in the format of the computer.
export const TimeField = (props) => <TextField type="time" {...props} />;
