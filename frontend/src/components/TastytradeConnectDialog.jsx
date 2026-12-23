// free signals: https://194-242-56-10.sslip.io/m/gh
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, KeyRound, LoaderCircle, LockKeyhole, LogOut, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { clearLocalTastytradeCredentials, loadLocalTastytradeCredentials, saveLocalTastytradeCredentials } from "../lib/localCredentialVault";

const initialForm = { client_id: "", client_secret: "", refresh_token: "" };

export default function TastytradeConnectDialog({ open, connection, onClose, onConnect, onDisconnect }) {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(initialForm);
  const [accepted, setAccepted] = useState({ owner: false, readOnly: false });
  const [remember, setRemember] = useState(true);
  const [vaultStatus, setVaultStatus] = useState("idle");
  const [error, setError] = useState("");
  const validation = {
    client_id: form.client_id.trim().length >= 3,
    client_secret: form.client_secret.trim().length >= 8,
    refresh_token: form.refresh_token.trim().length >= 12,
  };
  const valid = Object.values(validation).every(Boolean) && accepted.owner && accepted.readOnly;

  useEffect(() => {
    if (open) {
      dialogRef.current?.showModal();
      loadLocalTastytradeCredentials().then((saved) => {
        if (saved) {
          setForm(saved);
          setRemember(true);
          setVaultStatus("saved");
        }
      }).catch(() => setVaultStatus("unavailable"));
    }
    else if (dialogRef.current?.open) dialogRef.current.close();
  }, [open]);

  const close = () => {
    setError("");
    onClose();
  };
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const offerPasswordManagerSave = async () => {
    if (!("PasswordCredential" in window) || !navigator.credentials?.store) return;
    try {
      await navigator.credentials.store(new window.PasswordCredential({ id: form.client_id, password: form.client_secret, name: "Gamma Tastytrade" }));
    } catch { /* Browser password managers decide whether to offer or store. */ }
  };
  const submit = async (event) => {
    event.preventDefault();
    if (!valid) return;
    setError("");
    try {
      if (remember) await offerPasswordManagerSave();
      await onConnect(form);
      if (remember) {
        await saveLocalTastytradeCredentials(form);
        setVaultStatus("saved");
      } else {
        await clearLocalTastytradeCredentials();
        setVaultStatus("idle");
      }
      setForm(initialForm);
    } catch (cause) {
      setError(cause.message);
    }
  };
  const connected = connection.status === "connected";

  return <dialog ref={dialogRef} className="connect-dialog" onCancel={close} onClick={(event) => { if (event.target === dialogRef.current) close(); }} aria-labelledby="tastytrade-dialog-title">
    <div className="connect-dialog-header"><div><span className="eyebrow"><ShieldCheck size={12} /> PRIVATE MARKET DATA</span><h2 id="tastytrade-dialog-title">Tastytrade connection</h2></div><button className="icon-button" onClick={close} aria-label="Close connection dialog"><X size={16} /></button></div>
    {connected ? <section className="connection-result"><span className="connection-result-mark"><ShieldCheck size={18} /></span><div><strong>Live session connected</strong><small>{connection.instruments.map((item) => item.product).join(" · ")} · browser-only stream</small></div><button className="button-secondary" onClick={() => { onDisconnect(); close(); }}><LogOut size={14} /> Disconnect</button></section> : <form className="connect-form" onSubmit={submit}>
      <section className="connect-disclaimer"><ShieldAlert size={17} /><div><strong>Read-only connection</strong><p>No trading permissions. Credentials mint one temporary quote session and are never stored on the server.</p></div></section>
      {[['client_id', 'Client ID', 'username'], ['client_secret', 'Client Secret', 'current-password'], ['refresh_token', 'Refresh Token', 'one-time-code']].map(([key, label, autoComplete]) => <label key={key} className={validation[key] ? "is-valid" : ""}><span>{label}</span><div className="connect-input"><input required name={key} type={key === "client_id" ? "text" : "password"} value={form[key]} autoComplete={autoComplete} onChange={(event) => update(key, event.target.value)} /><CheckCircle2 size={15} aria-hidden="true" /></div></label>)}
      <div className="connection-consents"><label><input type="checkbox" checked={accepted.owner} onChange={(event) => setAccepted((current) => ({ ...current, owner: event.target.checked }))} />I own and authorize these OAuth credentials.</label><label><input type="checkbox" checked={accepted.readOnly} onChange={(event) => setAccepted((current) => ({ ...current, readOnly: event.target.checked }))} />I understand this session is read-only and expires when disconnected.</label></div>
      <section className="local-vault-control"><div><strong>Remember this browser</strong><small>{vaultStatus === "saved" ? "Stored encrypted in this browser only." : vaultStatus === "unavailable" ? "Browser vault is unavailable." : "No credential is sent to or stored on the server."}</small></div><label className="switch-control"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} disabled={vaultStatus === "unavailable"} /><span aria-hidden="true" /></label></section>
      {vaultStatus === "saved" && <button type="button" className="forget-device" onClick={async () => { await clearLocalTastytradeCredentials(); setForm(initialForm); setRemember(false); setVaultStatus("idle"); }}>Forget this browser</button>}
      {(error || connection.error) && <div className="connect-error" role="alert">{error || connection.error}</div>}
      <div className="connect-dialog-actions"><span><LockKeyhole size={12} /> ES · NQ · MGC · BTC futures</span><button className="button-secondary" type="submit" disabled={!valid || connection.status === "connecting"}>{connection.status === "connecting" ? <LoaderCircle size={14} className="spin" /> : <KeyRound size={14} />} Connect</button></div>
    </form>}
  </dialog>;
}
