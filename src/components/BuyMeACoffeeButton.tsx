import React from "react";

type Props = {
  className?: string;
};

export const BuyMeACoffeeButton: React.FC<Props> = ({ className }) => {
  return (
    <a
      href="https://buymeacoffee.com/kevinfsz3"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Buy me a coffee"
      className={
        `inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold ` +
        `bg-[#FFDD00] text-black shadow-sm transition-all ` +
        `hover:brightness-95 hover:shadow-md hover:-translate-y-0.5 ` +
        `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ` +
        `ring-offset-background ` +
        (className || "")
      }
    >
      {/* Simple coffee cup icon (inline SVG) */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M4 8h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z" stroke="currentColor" strokeWidth="2" />
        <path d="M16 10h3a2 2 0 0 1 0 4h-3" stroke="currentColor" strokeWidth="2" />
        <path d="M6 8V5m4 3V5m4 3V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="text-sm md:text-base">Buy me a coffee</span>
    </a>
  );
};
