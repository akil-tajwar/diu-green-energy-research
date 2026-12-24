import React from "react";
import { FiMapPin } from "react-icons/fi";
import gercLogo from "../assets/gerc-logo.png";
import { FOOTER, NAV } from "../data/content";

export default function Footer() {
  return (
    <footer id="contact" className="bg-forest text-mist on-dark border-t-[3px] border-leaf">
      <div className="wrap py-14 grid md:grid-cols-[1.3fr_1fr_1fr] gap-10">
        <div>
          <div className="flex items-center gap-4">
            <span className="grid place-items-center w-16 h-16 rounded-2xl bg-white p-2"><img src={gercLogo} alt="" className="w-full h-full object-contain" /></span>
            <div className="leading-tight">
              <p className="display font-bold text-white text-xl">{FOOTER.name}</p>
              <p className="text-sm text-mist/80">Dhaka International University</p>
            </div>
          </div>
          <p className="mt-6 flex gap-3 text-[.95rem] leading-relaxed max-w-sm"><FiMapPin className="mt-1 shrink-0 text-mint" /> {FOOTER.address}</p>
        </div>
        <div>
          <p className="eyebrow mb-4">Explore</p>
          <ul className="grid grid-cols-2 gap-y-2 text-[.95rem]">
            {NAV.map((n) => <li key={n.label}><a href={n.href} className="hover:text-mint transition-colors">{n.label}</a></li>)}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Contact</p>
          <ul className="space-y-2 text-[.95rem]">
            {FOOTER.contacts.map((c, i) => <li key={i}><a href={c.href} className="hover:text-mint transition-colors">{c.label}</a></li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-mint/10"><p className="wrap py-5 text-xs text-mist/60">© {new Date().getFullYear()} Dhaka International University · Green Energy Research Centre</p></div>
    </footer>
  );
}
