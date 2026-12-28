import React, { useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { CONTACT_TOPICS } from "../data/content";

const field = "mt-2 w-full rounded-lg bg-white/5 border border-mint/30 px-3 py-2.5 text-white";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export default function ContactForm() {
  const formRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setErrorMsg("");

    try {
      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, formRef.current, {
        publicKey: PUBLIC_KEY,
      });
      setStatus("success");
      formRef.current.reset();
    } catch (err) {
      console.error("EmailJS error:", err);
      setStatus("error");
      setErrorMsg(err?.text || err?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid sm:grid-cols-2 gap-5 text-sm font-semibold">
      <label>Your name<input name="name" required className={field} disabled={status === "sending"} /></label>
      <label>Email<input name="email" type="email" required className={field} disabled={status === "sending"} /></label>
      <label className="sm:col-span-2">Organisation <span className="font-normal opacity-70">(optional)</span><input name="organisation" className={field} disabled={status === "sending"} /></label>
      <label className="sm:col-span-2">What is it about?
        <select name="topic" className={field} disabled={status === "sending"}>
          {CONTACT_TOPICS.map((t) => <option key={t} className="text-fg">{t}</option>)}
        </select>
      </label>
      <label className="sm:col-span-2">Message<textarea name="message" rows={6} required className={field} disabled={status === "sending"} /></label>

      {status === "success" && (
        <p className="sm:col-span-2 text-mint text-sm font-normal">Message sent successfully. We&apos;ll get back to you soon.</p>
      )}
      {status === "error" && (
        <p className="sm:col-span-2 text-red-400 text-sm font-normal">{errorMsg}</p>
      )}

      <button type="submit" className="btn btn-mint justify-self-start disabled:opacity-60" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}