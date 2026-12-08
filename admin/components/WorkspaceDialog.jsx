"use client";

import { useLayoutEffect, useRef } from "react";

export default function WorkspaceDialog({ label, onDismiss, drawer = false, returnFocus, children }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    const node = dialog.current;
    const opener = returnFocus?.current ?? document.activeElement;
    node.showModal();
    node.querySelector("[data-dialog-focus]")?.focus();
    return () => {
      if (node.open) node.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [returnFocus]);

  return (
    <dialog
      ref={dialog}
      className={drawer ? "workspace-dialog workspace-dialog--drawer" : "workspace-dialog"}
      aria-labelledby={label}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      {children}
    </dialog>
  );
}
