import { useState } from "react";
import { X, Mail } from "lucide-react";
import Dialog from "./Dialog";

export default function EmailModal({ onClose, onSubmit }) {
  const [email, setEmail] = useState("");
  return (
    <Dialog label="Email your gift list" onClose={onClose}>
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl font-bold">Email your gift list</h2>
        <button type="button" aria-label="Close" onClick={onClose} className="-mr-2 -mt-1 rounded-lg p-2 hover:bg-input"><X size={18} /></button>
      </div>
      <p className="mt-2 text-text-secondary">Open a draft in your email app with your gift ideas and product links.</p>
      <form className="mt-5" onSubmit={event => { event.preventDefault(); onSubmit(email.trim()); }}>
        <label htmlFor="email" className="field-label">Email address</label>
        <input id="email" type="email" required value={email} onChange={event => setEmail(event.target.value)}
          placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-border bg-input px-4 py-3" />
        <button type="submit" disabled={!email.trim()} className="action-primary mt-5 w-full"><Mail size={16} />Open email draft</button>
      </form>
    </Dialog>
  );
}
