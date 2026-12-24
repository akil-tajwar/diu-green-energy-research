import React from "react";
import { CONTACT_EMAIL, CONTACT_TOPICS } from "../data/content";

const field = "mt-2 w-full rounded-lg bg-white/5 border border-mint/30 px-3 py-2.5 text-white";

// No backend: opens the visitor's mail app with the message filled in.
export default function ContactForm() {
  const onSubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const body = `${d.message}\n\nName: ${d.name}\nEmail: ${d.email}\nOrganisation: ${d.organisation || "-"}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(d.topic)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={onSubmit} className="grid sm:grid-cols-2 gap-5 text-sm font-semibold">
      <label>Your name<input name="name" required className={field} /></label>
      <label>Email<input name="email" type="email" required className={field} /></label>
      <label className="sm:col-span-2">Organisation <span className="font-normal opacity-70">(optional)</span><input name="organisation" className={field} /></label>
      <label className="sm:col-span-2">What is it about?
        <select name="topic" className={field}>{CONTACT_TOPICS.map((t) => <option key={t} className="text-fg">{t}</option>)}</select>
      </label>
      <label className="sm:col-span-2">Message<textarea name="message" rows={6} required className={field} /></label>
      <button type="submit" className="btn btn-mint justify-self-start">Send message</button>
    </form>
  );
}
