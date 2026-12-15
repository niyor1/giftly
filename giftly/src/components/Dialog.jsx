import { useEffect, useRef } from "react";

export default function Dialog({ label, onClose, children, className = "" }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    element.querySelector("textarea, input:not([type=number]):not([type=checkbox])")?.focus();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} aria-label={label} className={`brand-dialog ${className}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}>
      <div className="bg-surface p-6">{children}</div>
    </dialog>
  );
}
