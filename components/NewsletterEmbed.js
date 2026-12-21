"use client";

import { useRef, useState } from "react";
import styles from "./NewsletterEmbed.module.css";

export default function NewsletterEmbed({ formUrl }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);

  function showForm() {
    if (!formUrl || !dialog.current) return;
    dialog.current.showModal();
    setOpen(true);
  }

  return (
    <div className="newsletter-form">
      <button
        type="button"
        className="btn-secondary on-dark"
        disabled={!formUrl}
        onClick={showForm}
        aria-haspopup="dialog"
      >
        Iscriviti alla newsletter
      </button>
      <p className="nl-consent">
        <a href="/privacy-policy">Informativa privacy</a>
      </p>
      {!formUrl && <p className="nl-msg" role="status">Iscrizione disattivata in anteprima.</p>}
      {formUrl && (
        <dialog
          ref={dialog}
          className={styles.dialog}
          aria-labelledby="newsletter-title"
          onClose={() => setOpen(false)}
        >
          <div className={styles.header}>
            <h2 id="newsletter-title">Iscriviti alla newsletter</h2>
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Chiudi iscrizione">×</button>
          </div>
          {open && (
            <>
              <p className={styles.notice}>
                Leggi l&apos;<a href="/privacy-policy" target="_blank" rel="noopener noreferrer">informativa privacy</a> prima di iscriverti.
              </p>
              <iframe
                className={styles.frame}
                src={formUrl}
                title="Modulo di iscrizione alla newsletter CICO (Brevo)"
                referrerPolicy="strict-origin-when-cross-origin"
              />
              <p className={styles.notice}>
                <a href={formUrl} target="_blank" rel="noopener noreferrer">Apri il modulo in una nuova scheda</a>
              </p>
            </>
          )}
        </dialog>
      )}
    </div>
  );
}
