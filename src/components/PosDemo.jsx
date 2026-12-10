import React from "react";

export default function PosDemo({ dialogRef, onClose }) {
  return (
    <dialog
      className="pos-dialog"
      ref={dialogRef}
      aria-label="Baig's POS interactive demo"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
      }}
    >
      <iframe
        className="pos-demo-frame"
        src={`${import.meta.env.BASE_URL}pos-demo/index.html`}
        title="Baig's POS interactive demo"
      />
    </dialog>
  );
}
