"use client";

import { useRef, useState } from "react";
import { inputClass, SubmitButton } from "@/components/ui";
import { ApiError, createGoal, type Goal } from "@/lib/api";

function Field({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name}>{label}</label>
      {children}
      {error && (
        <p id={`${name}-error`} className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function formErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Your session has ended. Sign out, then sign in again.";
    if (error.status === 422) return "Check the goal details and try again.";
  }
  return "Could not save the goal. Try again.";
}

export function GoalForm({ onCreated }: { onCreated: (goal: Goal) => void }) {
  const titleRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const goal = await createGoal({
        title: String(data.get("title")),
        category: String(data.get("category")),
        description: String(data.get("description")) || null,
        target_date: String(data.get("target_date")) || null,
      });
      form.reset();
      titleRef.current?.focus();
      onCreated(goal);
    } catch (error) {
      setError(formErrorMessage(error));
      if (error instanceof ApiError) setFieldErrors(error.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  function fieldProps(name: string) {
    const invalid = name in fieldErrors;
    return {
      id: name,
      name,
      className: inputClass,
      "aria-invalid": invalid,
      "aria-describedby": invalid ? `${name}-error` : undefined,
    };
  }

  // Limits mirror GoalCreate for early feedback. FastAPI remains the authority.
  return (
    <form method="post" onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Field name="title" label="Title" error={fieldErrors.title}>
        <input {...fieldProps("title")} ref={titleRef} required maxLength={150} />
      </Field>
      <Field name="category" label="Category" error={fieldErrors.category}>
        <input {...fieldProps("category")} required maxLength={50} />
      </Field>
      <Field name="description" label="Description (optional)" error={fieldErrors.description}>
        <textarea {...fieldProps("description")} rows={3} maxLength={5000} />
      </Field>
      <Field name="target_date" label="Target date (optional)" error={fieldErrors.target_date}>
        <input {...fieldProps("target_date")} type="date" />
      </Field>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <SubmitButton disabled={submitting}>{submitting ? "Adding…" : "Add goal"}</SubmitButton>
    </form>
  );
}
