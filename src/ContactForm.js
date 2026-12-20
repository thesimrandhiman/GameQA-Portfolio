import React, { useState } from "react";

const ENDPOINT = "https://formspree.io/f/xdkgblrr";
const empty = { name: "", email: "", message: "" };

const problem = (name, value) => {
  const text = value.trim();
  if (name === "name" && !text) return "Enter your name.";
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))
    return "Enter an email address, like name@example.com.";
  if (name === "message" && text.length < 10) return "Write at least 10 characters.";
  return "";
};

export default function ContactForm() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  const onChange = ({ target: { name, value } }) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: problem(name, value) }));
  };
  const onBlur = ({ target: { name, value } }) => {
    if (value) setErrors((e) => ({ ...e, [name]: problem(name, value) }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, problem(k, v)]));
    setErrors(found);
    const first = Object.keys(found).find((k) => found[k]);
    if (first) {
      document.getElementById(`contact-${first}`).focus();
      return;
    }
    setStatus("sending");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      const response = await fetch(ENDPOINT, { method: "POST", body, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(String(response.status));
      setForm(empty);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <p className="sent" role="status">
        Message sent. I'll reply to the address you gave.
      </p>
    );
  }

  const field = (name, label, props) => {
    const Tag = props.type ? "input" : "textarea";
    return (
      <div className={`field-${name}`}>
        <label htmlFor={`contact-${name}`}>{label}</label>
        <Tag
          id={`contact-${name}`}
          name={name}
          value={form[name]}
          onChange={onChange}
          onBlur={onBlur}
          required
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `error-${name}` : undefined}
          {...props}
        />
        {errors[name] && (
          <p className="error" id={`error-${name}`}>
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      {field("name", "Name", { type: "text", autoComplete: "name" })}
      {field("email", "Email", { type: "email", autoComplete: "email" })}
      {field("message", "Message", { rows: 5 })}
      <div className="field-send">
        <button className="button" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        {status === "failed" && (
          <p className="error" role="alert">
            The message didn't send. Check your connection and try again, or write to me on LinkedIn.
          </p>
        )}
      </div>
    </form>
  );
}
