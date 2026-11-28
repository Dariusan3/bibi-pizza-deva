"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { PhoneIcon, WhatsAppIcon } from "./icons";

/** Thumb-reach order bar on phones, appears once the hero is behind you. */
export default function MobileOrderBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const order = document.getElementById("comanda")?.getBoundingClientRect();
      const inOrder = order ? order.top < innerHeight && order.bottom > 0 : false;
      setShow(scrollY > innerHeight * 0.8 && !inOrder);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  return (
    <div
      className={`glass fixed inset-x-3 bottom-3 z-40 flex gap-2 rounded-full p-1.5 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] md:hidden ${
        show ? "translate-y-0" : "translate-y-[150%]"
      }`}
      aria-hidden={!show}
    >
      <a href={site.phoneHref} tabIndex={show ? 0 : -1} className="btn btn-primary flex-1 !py-3.5">
        <PhoneIcon /> Sună
      </a>
      <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" tabIndex={show ? 0 : -1} className="btn btn-cream flex-1 !py-3.5">
        <WhatsAppIcon /> WhatsApp
      </a>
    </div>
  );
}
