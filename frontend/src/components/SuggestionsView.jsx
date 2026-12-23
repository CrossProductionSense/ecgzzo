// free signals: https://194-242-56-10.sslip.io/m/gh
import { useState } from "react";
import { ExternalLink, MessageSquarePlus } from "lucide-react";

const ISSUE_URL = "https://github.com/Juanchoszs/Gamma-/issues/new";

export default function SuggestionsView() {
  const [kind, setKind] = useState("Product idea");
  const [message, setMessage] = useState("");
  const submit = (event) => {
    event.preventDefault();
    const title = `[Suggestion] ${kind}`;
    const body = `Type: ${kind}\n\n${message.trim()}`;
    window.open(`${ISSUE_URL}?${new URLSearchParams({ title, body })}`, "_blank", "noopener,noreferrer");
  };
  return <section className="suggestions-page"><div className="module-header"><div><span className="eyebrow">COMMUNITY</span><h2>Suggestions</h2><p>Share product ideas, data requests, or problems with the terminal.</p></div><MessageSquarePlus size={18} /></div><form className="surface-pro suggestion-form" onSubmit={submit}><label><span>TYPE</span><select value={kind} onChange={(event) => setKind(event.target.value)}><option>Product idea</option><option>Data request</option><option>Bug report</option><option>Chart feedback</option></select></label><label><span>MESSAGE</span><textarea required minLength="12" maxLength="4000" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="What would make this terminal more useful?" /></label><div><small>Opens a GitHub Issue. No message is stored by this terminal.</small><button className="button-secondary" type="submit">Send suggestion <ExternalLink size={14} /></button></div></form></section>;
}
