"use client";

export default function PrintButton({ label = "Print / save PDF" }) {
  return (
    <button className="btn btn--primary btn--sm" type="button" onClick={() => window.print()}>
      {label}
    </button>
  );
}
