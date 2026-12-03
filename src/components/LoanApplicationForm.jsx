import { useEffect, useState } from "react";
import { apiRequest, submitLoanApplication } from "../services/api";
import { Field, TextareaField } from "./FormControls";

function localDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function nextMonthStart() {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() + 1);
  return localDate(date);
}

const initialForm = {
  guarantor1Id: "",
  guarantor2Id: "",
  amount: "",
  termMonths: "12",
  annualInterestRate: "0",
  applicationDate: localDate(new Date()),
  dueDate: nextMonthStart(),
  purpose: "",
};

function currency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value) || 0);
}

export default function LoanApplicationForm({ member, onBack, onSuccess }) {
  const [form, setForm] = useState(initialForm);
  const [eligibility, setEligibility] = useState(null);
  const [eligibilityError, setEligibilityError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest(`/api/loans/eligibility/${encodeURIComponent(member.id)}`)
      .then((result) => { if (active) setEligibility(result); })
      .catch((loadError) => { if (active) setEligibilityError(loadError.message); });
    return () => { active = false; };
  }, [member.id]);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const limit = Number(eligibility?.eligibleLimit) || 0;
  const amount = Number(form.amount) || 0;
  const overLimit = Boolean(eligibility) && amount > limit;
  const estimatedTotal = amount + amount * (Number(form.annualInterestRate) || 0) / 100 * (Number(form.termMonths) || 0) / 12;

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.guarantor1Id === form.guarantor2Id) {
      setError("Enter two different guarantor member numbers.");
      return;
    }
    if (String(member.id) === form.guarantor1Id || String(member.id) === form.guarantor2Id) {
      setError("You cannot be your own guarantor.");
      return;
    }
    if (overLimit) {
      setError(`The requested amount is above your current eligible limit of ${currency(limit)}.`);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitLoanApplication({
        memberId: Number(member.id),
        guarantor1Id: Number(form.guarantor1Id),
        guarantor2Id: Number(form.guarantor2Id),
        amount,
        termMonths: Number(form.termMonths),
        annualInterestRate: Number(form.annualInterestRate),
        applicationDate: form.applicationDate,
        dueDate: form.dueDate,
        purpose: form.purpose,
      });
      setSuccess(`Your loan application ${result.loanNo ? `${result.loanNo} ` : ""}was sent for admin review.`);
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
        <span className="eyebrow eyebrow-light">LOAN APPLICATION</span>
        <h1>Request loan <em>support.</em></h1>
        <p>Check your current eligibility, then submit your request with two different member guarantors.</p>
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
          <div className="section-title"><span>01</span><div><h2>Eligibility and guarantors</h2><p>Eligibility is calculated from paid savings and share capital on your member record.</p></div></div>
          {eligibilityError && <div className="alert alert-error" role="alert">{eligibilityError}</div>}
          {eligibility && (
            <div className="eligibility-card">
              <div><span>Paid savings</span><strong>{currency(eligibility.savingsTotal)}</strong></div>
              <div><span>Share capital</span><strong>{currency(eligibility.shareCapitalTotal)}</strong></div>
              <div><span>Current eligible limit</span><strong>{currency(limit)}</strong></div>
            </div>
          )}
          <div className="form-grid">
            <Field label="Guarantor 1 member number" name="guarantor1Id" type="number" value={form.guarantor1Id} onChange={update} required min="1" step="1" />
            <Field label="Guarantor 2 member number" name="guarantor2Id" type="number" value={form.guarantor2Id} onChange={update} required min="1" step="1" />
            <p className="field-help">Enter the numeric member ID for each guarantor. They must be different members, and neither can be you.</p>
          </div>
        </section>
        <section className="form-section">
          <div className="section-title"><span>02</span><div><h2>Loan request</h2><p>These are the terms submitted for admin review.</p></div></div>
          <div className="form-grid">
            <Field label="Requested amount (₹)" name="amount" type="number" value={form.amount} onChange={update} required min="0.01" max={eligibility ? limit : undefined} step="0.01" />
            <Field label="Repayment term (months)" name="termMonths" type="number" value={form.termMonths} onChange={update} required min="1" max="600" step="1" />
            <Field label="Proposed annual interest (%)" name="annualInterestRate" type="number" value={form.annualInterestRate} onChange={update} required min="0" max="100" step="0.01" />
            <Field label="Application date" name="applicationDate" type="date" value={form.applicationDate} onChange={update} required />
            <Field label="Requested first due date" name="dueDate" type="date" value={form.dueDate} onChange={update} required min={form.applicationDate} />
            <TextareaField label="Purpose / notes" name="purpose" value={form.purpose} onChange={update} maxLength={500} />
          </div>
          {overLimit && <p className="inline-error" role="alert">This is above your eligible limit of {currency(limit)}.</p>}
          <div className="amount-summary"><span>Estimated total at proposed rate</span><strong>{currency(estimatedTotal)}</strong><small>Final loan terms are subject to admin approval.</small></div>
        </section>
        <div className="form-actions">
          <button className="button button-outline" type="button" onClick={onBack} disabled={submitting}>Cancel</button>
          <button className="button button-dark" type="submit" disabled={submitting || !eligibility || Boolean(eligibilityError) || limit <= 0 || overLimit}>{submitting ? "Sending application…" : "Submit loan application"}</button>
        </div>
      </form>
    </main>
  );
}
