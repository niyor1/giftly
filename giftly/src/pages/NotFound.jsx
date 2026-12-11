import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Logo from "../components/Logo";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-4 py-12 text-center">
      <Logo symbol alt="" className="size-16" />
      <h1 className="text-4xl font-extrabold tracking-tight">Page not found</h1>
      <p className="text-text-secondary">This link doesn't lead to a Giftly page.</p>
      <Link to="/" className="action-primary mt-2 px-5"><ArrowLeft size={17} />Back to home</Link>
    </section>
  );
}
