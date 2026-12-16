import { useState } from "react";
import { loginMember } from "../services/api";
import { Field } from "./FormControls";

export default function LoginForm({ notice, onLogin, onRegister, onCancel }) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const session = await loginMember({ loginId: loginId.trim(), password });
      setPassword("");
      onLogin(session);
    } catch (submitError) {
      setError(submitError.message);
      setPassword("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="form-page login-page">
      <div className="form-heading">
        <span className="eyebrow eyebrow-light">MEMBER ACCESS</span>
        <h1>Welcome <em>back.</em></h1>
        <p>Sign in with the mobile number or member ID associated with your account.</p>
      </div>
      <form className="application-card login-card" onSubmit={submit}>
        {notice && <div className="alert alert-success" role="status">{notice}</div>}
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <Field label="Mobile number or member ID" name="loginId" value={loginId} onChange={(event) => setLoginId(event.target.value)} required autoComplete="username" maxLength={100} />
        <Field label="Password" name="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" maxLength={128} />
        <div className="form-actions">
          <button className="button button-outline" type="button" onClick={onCancel} disabled={submitting}>Cancel</button>
          <button className="button button-dark" type="submit" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button>
        </div>
        <p className="form-note">Need an account? <button className="inline-link" type="button" onClick={onRegister}>Apply for membership</button></p>
      </form>
    </main>
  );
}
