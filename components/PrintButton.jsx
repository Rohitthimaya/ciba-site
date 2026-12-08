"use client";

export default function PrintButton({ className = "button tealbg", label = "Print poster" }) {
  return (
    <button className={className} type="button" onClick={() => window.print()}>
      {label}
    </button>
  );
}
