import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "./Toast.jsx";
import { fullName } from "../utils.js";

// زرار بيتقفل لحد ما الطلب يخلص (مهم بسبب الـ rate limit)
export function ActionButton({ onClick, className, confirmText, children }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    try { await onClick(); }
    catch (error) { toast(error.message, true); }
    finally { setBusy(false); }
  };
  return (
    <button type="button" className={className} disabled={busy} onClick={run}>
      {children}
    </button>
  );
}

export function Form({ onSubmit, submit, extra, children }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const handle = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = {};
    for (const el of form.elements) {
      if (el.name) data[el.name] = el.type === "file" ? [...el.files] : el.value.trim();
    }
    setBusy(true);
    try { await onSubmit(data, form); }
    catch (error) { toast(error.message, true); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={handle}>
      {children}
      <div className="row">
        <button className="primary" disabled={busy}>{submit}</button>
        {extra}
      </div>
    </form>
  );
}

export function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input {...props} />
    </label>
  );
}

export const EmailField = (props) => (
  <Field label="الإيميل" name="email" type="email" required className="ltr" autoComplete="email" {...props} />
);
export const PasswordField = ({ label = "كلمة السر", name = "password" }) => (
  <Field label={label} name={name} type="password" required minLength={8} className="ltr" />
);
export const OtpField = () => (
  <Field label="كود التأكيد (6 أرقام)" name="otp" required pattern="\d{6}" maxLength={6} inputMode="numeric" className="ltr" />
);
export const PasswordHint = () => (
  <p className="muted">8 حروف على الأقل، فيها حرف كبير وصغير ورقم ورمز.</p>
);

export function Avatar({ user }) {
  const [broken, setBroken] = useState(null);
  const src = user?.profilePicture;
  return (
    <div className="avatar">
      {src && broken !== src
        ? <img src={src} alt="" onError={() => setBroken(src)} />
        : (user?.fName || "؟")[0].toUpperCase()}
    </div>
  );
}

export function UserRow({ user, children }) {
  return (
    <div className="card row">
      <Avatar user={user} />
      <div className="grow">
        <Link to={`/users/${user._id}`}>{fullName(user)}</Link>
        {user.isPrivate && <div className="muted">🔒 حساب خاص</div>}
      </div>
      {children}
    </div>
  );
}

export function Status({ error, reload }) {
  if (!error) return <p className="muted">جاري التحميل...</p>;
  return (
    <div className="card">
      <p>{error.message}</p>
      <button onClick={reload}>حاول تاني</button>
    </div>
  );
}
