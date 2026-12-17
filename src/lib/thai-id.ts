/** Keep digits only, at most 13. */
export function thaiIdDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 13);
}

/** X-XXXX-XXXXX-XX-X, the same format the doctor side uses for id_card. */
export function formatThaiId(value: string) {
  const digits = thaiIdDigits(value);
  const parts = [digits.slice(0, 1), digits.slice(1, 5), digits.slice(5, 10), digits.slice(10, 12), digits.slice(12, 13)];
  return parts.filter(Boolean).join("-");
}

/** 13 digits whose last digit matches the national ID mod-11 checksum. */
export function isValidThaiId(value: string) {
  const digits = thaiIdDigits(value);
  if (!/^\d{13}$/.test(value.replace(/-/g, "")) || digits.length !== 13) return false;
  let sum = 0;
  for (let index = 0; index < 12; index += 1) sum += Number(digits[index]) * (13 - index);
  return (11 - (sum % 11)) % 10 === Number(digits[12]);
}
