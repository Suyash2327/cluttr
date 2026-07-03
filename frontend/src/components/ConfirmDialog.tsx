import { useState } from "react";
import { LuLoaderCircle, LuTriangleAlert } from "react-icons/lu";
import { Modal } from "./Modal";

interface Props {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel = "Delete", onConfirm, onClose }: Props) {
  const [working, setWorking] = useState(false);

  async function handleConfirm() {
    setWorking(true);
    try {
      await onConfirm();
    } finally {
      setWorking(false);
    }
  }

  return (
    <Modal onClose={onClose} size="sm" labelledBy="confirm-title">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-2xl text-danger">
          <LuTriangleAlert />
        </span>
        <div>
          <h2 id="confirm-title" className="font-display text-xl font-semibold text-ink">
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted">{message}</p>
        </div>
        <div className="mt-1 flex w-full gap-3">
          <button onClick={onClose} className="btn btn-ghost flex-1">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={working}
            className="btn flex-1 bg-danger text-white shadow-[0_12px_22px_-10px_rgba(220,38,38,0.6)]"
          >
            {working ? <LuLoaderCircle className="animate-spin text-base" /> : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
