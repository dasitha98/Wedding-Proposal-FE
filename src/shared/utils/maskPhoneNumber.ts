/** Reveals only the first 3 digits of a phone number, masking the rest. */
export function maskPhoneNumber(phoneNumber: string): string {
  const visible = phoneNumber.slice(0, 3);
  const masked = '•'.repeat(Math.max(phoneNumber.length - 3, 0));
  return `${visible} ${masked}`;
}
