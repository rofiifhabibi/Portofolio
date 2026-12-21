"use client";

import { useState } from "react";
import { PORTFOLIO_PROFILE, SOCIAL_LINKS } from "@/data/portfolio";
import { AsciiMiniWidget } from "./AsciiMiniWidget";
import { AsciiScrambleText } from "./AsciiScrambleText";

export function TransmissionSection() {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [subject, setSubject] = useState("Project Inquiry");
  const [message, setMessage] = useState("");

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = `mailto:${PORTFOLIO_PROFILE.email}?subject=${encodeURIComponent(
    `[Portfolio] ${subject}${senderName ? ` — ${senderName}` : ""}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <section
      id="contact"
      className="flex min-h-[calc(100vh-53px)] w-full flex-col justify-center py-16 sm:py-20"
    >
      <div className="w-full px-5 sm:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
          <div>
            <p className="mb-2 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
              04 · Contact
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              <AsciiScrambleText text="Start a Conversation" />
            </h2>
          </div>
          <AsciiMiniWidget type="signal" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Col 1-3: Direct Email */}
          <div className="flex flex-col justify-between rounded-lg border border-rule bg-surface p-6 lg:col-span-3">
            <div>
              <p className="mb-2 font-mono text-[10px] tracking-widest text-muted uppercase">
                Direct Email
              </p>
              <p className="mb-4 font-mono text-base font-semibold break-all text-ink">
                {PORTFOLIO_PROFILE.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="w-full cursor-pointer rounded-md border border-accent bg-accent px-4 py-2 font-mono text-xs font-semibold tracking-wider text-[#090a09] transition-opacity hover:opacity-90"
            >
              {copied ? "Copied to Clipboard" : "Copy Address"}
            </button>
          </div>

          {/* Col 4-6: Social Directory */}
          <div className="rounded-lg border border-rule bg-surface/50 p-6 lg:col-span-3">
            <p className="mb-4 font-mono text-[10px] tracking-widest text-muted uppercase">
              Social Directory
            </p>
            <ul className="space-y-3 text-sm">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between border-b border-rule pb-2 text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    <span className="font-medium">{link.label}</span>
                    <span className="font-mono text-xs text-muted group-hover:text-accent">
                      {link.handle} -&gt;
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 7-12: Serverless Mailto Composer */}
          <div className="rounded-lg border border-rule bg-surface p-6 lg:col-span-6">
            <div className="mb-5 flex items-center justify-between border-b border-rule pb-3 font-mono text-xs">
              <span className="font-medium text-ink">Message Composer</span>
              <span className="text-muted">Serverless</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sender-name"
                  className="mb-1.5 block font-mono text-[10px] tracking-widest text-muted uppercase"
                >
                  Your Name
                </label>
                <input
                  id="sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
              </div>
              <div>
                <label
                  htmlFor="sender-subject"
                  className="mb-1.5 block font-mono text-[10px] tracking-widest text-muted uppercase"
                >
                  Subject
                </label>
                <input
                  id="sender-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="sender-message"
                className="mb-1.5 block font-mono text-[10px] tracking-widest text-muted uppercase"
              >
                Message
              </label>
              <textarea
                id="sender-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your project, timeline, or engineering goals..."
                className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
              <span className="font-mono text-[11px] text-muted">
                Opens your default mail client
              </span>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 rounded-md border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#090a09] transition-opacity hover:opacity-90"
              >
                <span>Send Message</span>
                <span>-&gt;</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
