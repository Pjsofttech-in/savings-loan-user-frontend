import { useState } from "react";
import { registerMember } from "../services/api";
import { Field, SelectField } from "./FormControls";

const ID_DOCUMENT_OPTIONS = [
  "Aadhaar Card",
  "PAN Card",
  "Driving License",
  "Voter ID Card",
  "Passport",
  "Other Government ID",
];

const ADDRESS_PROOF_OPTIONS = [
  "Aadhaar Card",
  "Utility Bill",
  "Bank Statement",
  "Rental Agreement",
  "Other Government Document",
];

const REQUIRED_DOCUMENTS = [
  { key: "document", label: "Member identity document", typeKey: "documentType" },
  { key: "addressProofDocument", label: "Member address proof", typeKey: "addressProofType" },
  { key: "nomineeDocument", label: "Nominee identity document", typeKey: "nomineeDocumentType" },
  { key: "nomineeAddressProofDocument", label: "Nominee address proof", typeKey: "nomineeAddressProofType" },
];

const initialForm = {
  fullName: "",
  fatherName: "",
  dob: "",
  gender: "Male",
  occupation: "",
  memberType: "General",
  mobile: "",
  email: "",
  password: "",
  nomineeName: "",
  nomineeRelationship: "",
  nomineeMobile: "",
  street: "",
  city: "",
  taluka: "",
  district: "",
  state: "",
  pincode: "",
  documentType: ID_DOCUMENT_OPTIONS[0],
  addressProofType: ADDRESS_PROOF_OPTIONS[0],
  nomineeDocumentType: ID_DOCUMENT_OPTIONS[0],
  nomineeAddressProofType: ADDRESS_PROOF_OPTIONS[0],
};

function documentError(file, label) {
  if (!file) return `${label} is required.`;
  if (file.size > 10 * 1024 * 1024) return `${label} must be 10 MB or smaller.`;
  if (!/\.(pdf|jpe?g|png|webp)$/i.test(file.name)) {
    return `${label} must be a PDF or an image (JPG, PNG, WEBP).`;
  }
  return "";
}

export default function MemberRegistrationForm({ onSuccess, onCancel }) {
  const [form, setForm] = useState(initialForm);
  const [documents, setDocuments] = useState({});
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const updateDocument = (event) => {
    const { name, files } = event.target;
    const file = files?.[0] || null;
    setDocuments((current) => ({ ...current, [name]: file }));
    setErrors((current) => ({ ...current, [name]: documentError(file, REQUIRED_DOCUMENTS.find((item) => item.key === name).label) }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const nextErrors = {};
    if (new TextEncoder().encode(form.password).length > 72) {
      nextErrors.password = "Password must be no more than 72 UTF-8 bytes.";
    }

    let totalDocumentBytes = 0;
    for (const document of REQUIRED_DOCUMENTS) {
      const file = documents[document.key];
      totalDocumentBytes += file?.size || 0;
      const message = documentError(file, document.label);
      if (message) nextErrors[document.key] = message;
    }
    if (totalDocumentBytes > 25 * 1024 * 1024) {
      nextErrors.documentSize = "The combined documents exceed 25 MB. Choose smaller files.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerMember({ ...form, ...documents });
      onSuccess?.(result);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="form-page">
      <div className="form-heading">
        {onCancel && <button className="back-link" type="button" onClick={onCancel}>← Back to home</button>}
        <span className="eyebrow eyebrow-light">MEMBERSHIP APPLICATION</span>
        <h1>Apply for <em>membership.</em></h1>
        <p>Submit your details and supporting documents. Your application will be recorded as pending for review.</p>
      </div>

      <form className="application-card" onSubmit={submit}>
        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <section className="form-section">
          <div className="section-title">
            <span>01</span>
            <div><h2>Personal details</h2><p>Enter the details associated with your membership application.</p></div>
          </div>
          <div className="form-grid">
            <Field label="Full name" name="fullName" value={form.fullName} onChange={updateForm} required maxLength="150" autoComplete="name" />
            <Field label="Father's name" name="fatherName" value={form.fatherName} onChange={updateForm} maxLength="150" />
            <Field label="Date of birth" name="dob" type="date" value={form.dob} onChange={updateForm} />
            <SelectField label="Gender" name="gender" value={form.gender} onChange={updateForm} options={[
              { value: "Male", label: "Male" },
              { value: "Female", label: "Female" },
              { value: "Other", label: "Other" },
            ]} />
            <Field label="Occupation" name="occupation" value={form.occupation} onChange={updateForm} maxLength="100" />
            <SelectField label="Member type" name="memberType" value={form.memberType} onChange={updateForm} options={[
              { value: "General", label: "General" },
              { value: "Lifetime", label: "Lifetime" },
              { value: "Honorary", label: "Honorary" },
              { value: "Founder", label: "Founder" },
            ]} required />
            <Field label="Mobile number" name="mobile" type="tel" value={form.mobile} onChange={updateForm} required maxLength="20" autoComplete="tel" />
            <Field label="Email" name="email" type="email" value={form.email} onChange={updateForm} maxLength="150" autoComplete="email" />
            <Field label="Create password" name="password" type="password" value={form.password} onChange={updateForm} required minLength="8" maxLength="72" autoComplete="new-password" />
            {errors.password && <p className="field-help" role="alert">{errors.password}</p>}
          </div>
        </section>

        <section className="form-section">
          <div className="section-title">
            <span>02</span>
            <div><h2>Nominee details</h2><p>Provide nominee information and the required supporting documents.</p></div>
          </div>
          <div className="form-grid">
            <Field label="Nominee full name" name="nomineeName" value={form.nomineeName} onChange={updateForm} required maxLength="150" />
            <Field label="Relationship to nominee" name="nomineeRelationship" value={form.nomineeRelationship} onChange={updateForm} required maxLength="100" />
            <Field label="Nominee mobile number" name="nomineeMobile" type="tel" value={form.nomineeMobile} onChange={updateForm} maxLength="20" />
          </div>
        </section>

        <section className="form-section">
          <div className="section-title">
            <span>03</span>
            <div><h2>Address</h2><p>Enter the member's current residential address.</p></div>
          </div>
          <div className="form-grid">
            <Field label="Street address" name="street" value={form.street} onChange={updateForm} maxLength="300" />
            <Field label="City" name="city" value={form.city} onChange={updateForm} maxLength="100" />
            <Field label="Taluka" name="taluka" value={form.taluka} onChange={updateForm} maxLength="100" />
            <Field label="District" name="district" value={form.district} onChange={updateForm} maxLength="100" />
            <Field label="State" name="state" value={form.state} onChange={updateForm} maxLength="100" />
            <Field label="Pincode" name="pincode" value={form.pincode} onChange={updateForm} maxLength="12" inputMode="numeric" />
          </div>
        </section>

        <section className="form-section">
          <div className="section-title">
            <span>04</span>
            <div><h2>Identity and address documents</h2><p>PDF or image files only. Each file must be 10 MB or smaller.</p></div>
          </div>
          <div className="form-grid">
            {REQUIRED_DOCUMENTS.map((document) => {
              const isAddressProof = document.typeKey.toLowerCase().includes("address");
              const options = isAddressProof ? ADDRESS_PROOF_OPTIONS : ID_DOCUMENT_OPTIONS;
              return (
                <div className="form-field" key={document.key}>
                  <SelectField
                    label={`${document.label} type`}
                    name={document.typeKey}
                    value={form[document.typeKey]}
                    onChange={updateForm}
                    options={options.map((value) => ({ value, label: value }))}
                    required
                  />
                  <label className="form-field" htmlFor={document.key}>
                    <span>{document.label} file <b aria-hidden="true">*</b></span>
                    <input
                      id={document.key}
                      name={document.key}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={updateDocument}
                      required
                      aria-describedby={errors[document.key] ? `${document.key}-error` : undefined}
                    />
                  </label>
                  {errors[document.key] && <small className="field-error" id={`${document.key}-error`}>{errors[document.key]}</small>}
                </div>
              );
            })}
            {errors.documentSize && <p className="field-help" role="alert">{errors.documentSize}</p>}
          </div>
        </section>

        <div className="form-actions">
          {onCancel && <button className="button button-outline" type="button" onClick={onCancel} disabled={submitting}>Cancel</button>}
          <button className="button button-dark" type="submit" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit membership application"}
          </button>
        </div>
      </form>
    </main>
  );
}
