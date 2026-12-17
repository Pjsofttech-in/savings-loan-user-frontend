import { useState } from "react";
import { submitShareApplication } from "../services/api";
import { Field, SelectField } from "./FormControls";

export default function ShareApplicationForm({ member, onBack, onSuccess }) {
  const [form, setForm] = useState({ shareType: "Ordinary", numberOfShares: "1", faceValue: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const total = (Number(form.numberOfShares) || 0) * (Number(form.faceValue) || 0);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await submitShareApplication({
        memberId: Number(member.id),
        shareType: form.shareType,
        numberOfShares: Number(form.numberOfShares),
        faceValue: Number(form.faceValue),
        applicationDate: new Date().toISOString().slice(0, 10),
        paymentStatus: "Pending",
        paymentMode: "Pending",
      });
      setSuccess(`Your share application ${result.id ? `#${result.id} ` : ""}was sent for admin review.`);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="form-page">
      <div className="form-heading">
        <button className="back-link" type="button" onClick={onBack}>← Back to member portal</button>
        <span className="eyebrow eyebrow-light">SHARE APPLICATION</span>
        <h1>Request your <em>shares.</em></h1>
        <p>Submit your request for the admin team to review. This form does not collect or mark a payment as complete.</p>
      </div>
      <form className="application-card" onSubmit={submit}>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {success && (
          <div className="alert alert-success" role="status">
            <span>{success}</span>
            <button className="inline-link" type="button" onClick={onSuccess}>Return to portal</button>
          </div>
        )}
        <section className="form-section">
          <div className="section-title"><span>01</span><div><h2>Share request</h2><p>Choose the share category and quantity you would like the admin team to review.</p></div></div>
          <div className="form-grid">
            <Field label="Member number" name="memberNumber" value={member.id} readOnly />
            <SelectField label="Share category" name="shareType" value={form.shareType} onChange={update} options={[
              { value: "Ordinary", label: "Ordinary" },
              { value: "Preference", label: "Preference" },
              { value: "Founder", label: "Founder" },
            ]} required />
            <Field label="Number of shares" name="numberOfShares" type="number" value={form.numberOfShares} onChange={update} required min="1" max="100000" step="1" />
            <Field label="Face value per share (₹)" name="faceValue" type="number" value={form.faceValue} onChange={update} required min="0.01" max="10000000" step="0.01" />
          </div>
        </section>
        <div className="amount-summary"><span>Requested share value</span><strong>{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(total)}</strong><small>Final allocation and payment details are confirmed by the admin team.</small></div>
        <div className="form-actions">
          <button className="button button-outline" type="button" onClick={onBack} disabled={submitting}>Cancel</button>
          <button className="button button-dark" type="submit" disabled={submitting || !form.faceValue}>{submitting ? "Sending application…" : "Submit share application"}</button>
        </div>
      </form>
    </main>
  );
}
