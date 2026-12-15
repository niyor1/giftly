import { useEffect, useRef, useState } from "react";

export default function ActionMenu({ label, trigger, children }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      if (!container.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return (
    <div
      className="relative" ref={container}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current.focus();
        }
      }}
    >
      <button type="button" aria-label={label} aria-expanded={open} ref={button}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg font-semibold text-primary-hover hover:bg-primary-subtle"
        onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open && (
        <div className="absolute top-full right-0 z-20 mt-1 min-w-48 rounded-xl border border-border bg-surface p-1.5 shadow-lg [&>button]:flex [&>button]:min-h-11 [&>button]:w-full [&>button]:items-center [&>button]:gap-2 [&>button]:rounded-lg [&>button]:px-3 [&>button:hover]:bg-input"
          onClick={() => { setOpen(false); button.current.focus(); }}>
          {children}
        </div>
      )}
    </div>
  );
}
