"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  bloodTypes,
  getAge,
  getTodayIsoDate,
  initialPersonalDetails,
  parsePersonalDetails,
  validatePersonalDetails,
  type PersonalDetails as PersonalDetailsType,
  type PersonalDetailsErrors,
} from "@/lib/profile-data";

const STORAGE_KEY = "patient-portal-personal-details";

export default function PersonalDetails() {
  const [details, setDetails] = useState(initialPersonalDetails);
  const [draft, setDraft] = useState(initialPersonalDetails);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<PersonalDetailsErrors>({});
  const [message, setMessage] = useState("");
  const [todayIsoDate, setTodayIsoDate] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setTodayIsoDate(getTodayIsoDate());
      try {
        const savedDetails = parsePersonalDetails(window.localStorage.getItem(STORAGE_KEY));
        if (savedDetails) {
          setDetails(savedDetails);
          setDraft(savedDetails);
        }
      } catch {
        // Keep the editable in-memory defaults when browser storage is unavailable.
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  function beginEditing() {
    setDraft(details);
    setErrors({});
    setMessage("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraft(details);
    setErrors({});
    setMessage("");
    setIsEditing(false);
  }

  function updateDraft(field: keyof PersonalDetailsType, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validatePersonalDetails(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const nextDetails = { ...draft, fullName: draft.fullName.trim() };
    setDetails(nextDetails);
    setDraft(nextDetails);
    setIsEditing(false);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDetails));
      setMessage("Personal details saved on this device.");
    } catch {
      setMessage("Details updated for this session. Browser storage is unavailable.");
    }
  }

  const age = todayIsoDate ? getAge(details.birthDate, todayIsoDate) : null;
  const profileInitial = details.fullName.trim().charAt(0).toUpperCase() || "?";

  return (
    <>
      <section className="profile-card">
        <span className="profile-avatar">{profileInitial}</span>
        <p className="eyebrow">PATIENT PROFILE</p>
        <h1>{details.fullName || "Your profile"}</h1>
        <p>Your personal health space.</p>
      </section>

      <section aria-labelledby="personal-details-title" className="personal-details-card">
        <div className="personal-details-heading">
          <div><p className="eyebrow">YOUR INFORMATION</p><h2 id="personal-details-title">Personal Details</h2></div>
          {!isEditing && <Button className="profile-edit-button" onClick={beginEditing}><Pencil aria-hidden="true" /> Edit</Button>}
        </div>

        {isEditing ? (
          <form className="personal-details-form" noValidate onSubmit={saveDetails}>
            <label className="profile-field profile-field-full">
              <span>Full name</span>
              <input autoComplete="name" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "full-name-error" : undefined} onChange={(event) => updateDraft("fullName", event.target.value)} value={draft.fullName} />
              {errors.fullName && <small className="field-error" id="full-name-error">{errors.fullName}</small>}
            </label>

            <label className="profile-field">
              <span>Birthdate</span>
              <input aria-invalid={Boolean(errors.birthDate)} aria-describedby={errors.birthDate ? "birth-date-error" : undefined} onChange={(event) => updateDraft("birthDate", event.target.value)} type="date" value={draft.birthDate} />
              {errors.birthDate && <small className="field-error" id="birth-date-error">{errors.birthDate}</small>}
            </label>

            <label className="profile-field">
              <span>Blood type</span>
              <select onChange={(event) => updateDraft("bloodType", event.target.value)} value={draft.bloodType}>
                <option value="">Not set</option>
                {bloodTypes.map((bloodType) => <option key={bloodType} value={bloodType}>{bloodType}</option>)}
              </select>
            </label>

            <label className="profile-field">
              <span>Height <small>(cm)</small></span>
              <input aria-invalid={Boolean(errors.heightCm)} aria-describedby={errors.heightCm ? "height-error" : undefined} inputMode="decimal" min="0" onChange={(event) => updateDraft("heightCm", event.target.value)} placeholder="Not set" step="any" type="number" value={draft.heightCm} />
              {errors.heightCm && <small className="field-error" id="height-error">{errors.heightCm}</small>}
            </label>

            <label className="profile-field">
              <span>Weight <small>(kg)</small></span>
              <input aria-invalid={Boolean(errors.weightKg)} aria-describedby={errors.weightKg ? "weight-error" : undefined} inputMode="decimal" min="0" onChange={(event) => updateDraft("weightKg", event.target.value)} placeholder="Not set" step="any" type="number" value={draft.weightKg} />
              {errors.weightKg && <small className="field-error" id="weight-error">{errors.weightKg}</small>}
            </label>

            <div className="profile-form-actions">
              <Button className="action-primary" type="submit"><Check aria-hidden="true" /> Save changes</Button>
              <Button className="action-outline" onClick={cancelEditing} type="button"><X aria-hidden="true" /> Cancel</Button>
            </div>
          </form>
        ) : (
          <dl className="personal-details-grid">
            <PersonalDetail label="Full name" value={details.fullName || "Not set"} />
            <PersonalDetail label="Birthdate" value={formatBirthDate(details.birthDate)} />
            <PersonalDetail label="Age" value={age === null ? "Not set" : `${age} years`} />
            <PersonalDetail label="Blood type" value={details.bloodType || "Not set"} />
            <PersonalDetail label="Height" value={details.heightCm ? `${details.heightCm} cm` : "Not set"} />
            <PersonalDetail label="Weight" value={details.weightKg ? `${details.weightKg} kg` : "Not set"} />
          </dl>
        )}
        {message && <p aria-live="polite" className="profile-save-message"><Check aria-hidden="true" size={15} />{message}</p>}
      </section>
    </>
  );
}

function PersonalDetail({ label, value }: { label: string; value: string }) {
  return <div className="personal-detail"><dt>{label}</dt><dd>{value}</dd></div>;
}

function formatBirthDate(value: string) {
  if (!value) return "Not set";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
