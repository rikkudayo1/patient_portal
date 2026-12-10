export const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export type BloodType = (typeof bloodTypes)[number] | "";

export type PersonalDetails = {
  fullName: string;
  birthDate: string;
  bloodType: BloodType;
  heightCm: string;
  weightKg: string;
};

export type PersonalDetailsErrors = Partial<Record<keyof PersonalDetails, string>>;

export const initialPersonalDetails: PersonalDetails = {
  fullName: "Sarinya",
  birthDate: "",
  bloodType: "",
  heightCm: "",
  weightKg: "",
};

export function getAge(birthDate: string, todayIsoDate: string) {
  if (!isValidDate(birthDate) || !isValidDate(todayIsoDate)) return null;

  const [year, month, day] = birthDate.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = todayIsoDate.split("-").map(Number);
  let age = todayYear - year;
  const birthdayHasPassed = todayMonth > month || (todayMonth === month && todayDay >= day);
  if (!birthdayHasPassed) age -= 1;
  return age;
}

export function validatePersonalDetails(details: PersonalDetails): PersonalDetailsErrors {
  const errors: PersonalDetailsErrors = {};

  if (!details.fullName.trim()) errors.fullName = "Enter a full name.";
  if (details.birthDate && !isValidDate(details.birthDate)) {
    errors.birthDate = "Enter a valid birthdate.";
  } else if (details.birthDate && details.birthDate > getTodayIsoDate()) {
    errors.birthDate = "Birthdate can’t be in the future.";
  }

  if (!isOptionalPositiveNumber(details.heightCm)) errors.heightCm = "Enter a height greater than zero.";
  if (!isOptionalPositiveNumber(details.weightKg)) errors.weightKg = "Enter a weight greater than zero.";

  return errors;
}

export function parsePersonalDetails(value: string | null): PersonalDetails | null {
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return null;

    const details = parsed as Partial<PersonalDetails>;
    const isBloodType = details.bloodType === "" || bloodTypes.includes(details.bloodType as (typeof bloodTypes)[number]);
    if (
      typeof details.fullName !== "string" ||
      typeof details.birthDate !== "string" ||
      typeof details.heightCm !== "string" ||
      typeof details.weightKg !== "string" ||
      !isBloodType
    ) return null;

    return {
      fullName: details.fullName,
      birthDate: details.birthDate,
      bloodType: details.bloodType as BloodType,
      heightCm: details.heightCm,
      weightKg: details.weightKg,
    };
  } catch {
    return null;
  }
}

function isOptionalPositiveNumber(value: string) {
  return value === "" || (Number.isFinite(Number(value)) && Number(value) > 0);
}

function isValidDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, year, month, day] = match.map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function getTodayIsoDate(today = new Date()) {
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
