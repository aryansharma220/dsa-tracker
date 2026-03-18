"use client";

import { useState } from "react";

export function FeedbackBubble() {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");

  async function onSendFeedback() {
    const finalMessage = message.trim();
    if (!finalMessage) {
      setStatus("Please describe the issue first.");
      return;
    }

    setSubmitting(true);
    setStatus("");

    try {
      const pageUrl = typeof window !== "undefined" ? window.location.href : "";
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: subject.trim() || "DSA Tracker feedback",
          senderEmail: senderEmail.trim(),
          message: finalMessage,
          pageUrl,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Could not send feedback right now.");
      }

      setStatus("Feedback sent. Thank you!");
      setSubject("");
      setSenderEmail("");
      setMessage("");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to send feedback.";
      setStatus(errorMessage);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="feedback-shell">
      {open && (
        <section className="feedback-panel card p-4" aria-label="Send feedback">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Report an Issue</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border border-border-color px-2 py-1 text-xs"
            >
              Close
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs">
              Subject
              <input
                className="input mt-1"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Issue title"
              />
            </label>

            <label className="block text-xs">
              Your email (optional)
              <input
                className="input mt-1"
                value={senderEmail}
                onChange={(event) => setSenderEmail(event.target.value)}
                placeholder="name@example.com"
                type="email"
              />
            </label>

            <label className="block text-xs">
              Message
              <textarea
                className="input mt-1 min-h-24 resize-y"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Describe the issue and steps to reproduce it..."
              />
            </label>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onSendFeedback}
              className="btn-gloss px-3 py-2 text-sm font-medium"
              disabled={submitting}
            >
              {submitting ? "Sending..." : "Send Feedback"}
            </button>
            <p className="text-xs opacity-70">{status}</p>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setStatus("");
        }}
        className="feedback-fab"
        aria-label={open ? "Close feedback" : "Open feedback"}
        title={open ? "Close feedback" : "Send feedback"}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 6.4C4 5.07452 5.07452 4 6.4 4H17.6C18.9255 4 20 5.07452 20 6.4V13.6C20 14.9255 18.9255 16 17.6 16H10.6L6.4 20V16C5.07452 16 4 14.9255 4 13.6V6.4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 9H16M8 12H13"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <span className="feedback-fab-label">
          <span>Feed</span>
          <span>back</span>
        </span>
      </button>
    </div>
  );
}
