export function Field({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  min,
  max,
  minLength,
  maxLength,
  step,
  autoComplete,
  placeholder,
  inputMode,
  readOnly = false,
}) {
  return (
    <label className="form-field" htmlFor={name}>
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        max={max}
        minLength={minLength}
        maxLength={maxLength}
        step={step}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        readOnly={readOnly}
      />
    </label>
  );
}

export function SelectField({ label, name, value, onChange, options, required = false }) {
  return (
    <label className="form-field" htmlFor={name}>
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      <select id={name} name={name} value={value} onChange={onChange} required={required}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

export function TextareaField({ label, name, value, onChange, maxLength, rows = 3, required = false }) {
  return (
    <label className="form-field form-field-wide" htmlFor={name}>
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      <textarea id={name} name={name} value={value} onChange={onChange} maxLength={maxLength} rows={rows} required={required} />
    </label>
  );
}
