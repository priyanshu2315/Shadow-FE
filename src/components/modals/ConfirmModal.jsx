import { useState } from "react";
import { useDispatch } from "react-redux";
import { Button } from "../buttons/Button.jsx";
import { Alert } from "../feedback/Alert.jsx";
import { Modal } from "./Modal.jsx";

// Asks before `action` (a thunk call) is dispatched. An error stays visible in the dialog.
export function ConfirmModal({ title, confirmLabel, action, onDone, onClose, disabled = false, danger = false, children }) {
  const dispatch = useDispatch();
  const [state, setState] = useState({ busy: false, error: null });

  const confirm = async () => {
    setState({ busy: true, error: null });
    const result = await dispatch(action());
    if (result.meta.requestStatus === "rejected") {
      setState({ busy: false, error: result.payload.message });
      return;
    }
    onClose();
    onDone?.(result.payload);
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-2 text-ink-2">{children}</div>
        {state.error && <Alert kind="error">{state.error}</Alert>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant={danger ? "danger" : "primary"} loading={state.busy} disabled={disabled} onClick={confirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
