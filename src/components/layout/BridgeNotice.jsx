import { useSelector } from "react-redux";
import { serviceProblem } from "../../constants/bridge.js";
import { Alert } from "../feedback/Alert.jsx";

// Says why this server joins no meetings at the moment. Shows nothing when everything is set up.
export function BridgeNotice({ className = "" }) {
  const problem = useSelector((state) => serviceProblem(state.bridge.config.data));
  if (!problem) return null;
  return (
    <div className={className}>
      <Alert kind="warning" title={problem.title}>
        {problem.text}
      </Alert>
    </div>
  );
}
