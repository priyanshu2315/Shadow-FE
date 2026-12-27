import { useState } from "react";
import { useDispatch } from "react-redux";
import { Button } from "../buttons/Button.jsx";
import { Alert } from "../feedback/Alert.jsx";
import { Modal } from "./Modal.jsx";

// Asks before `action` (a thunk call) is dispatched. An error stays visible in the dialog.
// `closesOn`: the error code that means there is nothing left to confirm.
export function ConfirmModal({ title, confirmLabel, action, onDone, onClose, closesOn, disabled = false, danger = false, children }) {
  const dispatch = useDispatch();
  const [state, setState] = useState({ busy: false, error: null });

  // The request cannot be taken back, so the dialog stays until the answer is there.
  const close = () => {
    if (state.busy) return false;
    onClose();
    return true;
  };

  const confirm = async () => {
    setState({ busy: true, error: null });
    const result = await dispatch(action());
    if (result.meta.requestStatus === "rejected") {
      setState({ busy: false, error: result.payload.message });
      if (closesOn && result.payload.code === closesOn) onClose();
      return;
    }
    onClose();
    onDone?.(result.payload);
  };

  return (
    <Modal title={title} onClose={close}>
      <div className="space-y-4">
        <div className="space-y-2 text-ink-2">{children}</div>
        {state.error && <Alert kind="error">{state.error}</Alert>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button disabled={state.busy} onClick={close}>
            Cancel
          </Button>
          <Button variant={danger ? "danger" : "primary"} loading={state.busy} disabled={disabled} onClick={confirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
