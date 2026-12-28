// Display-only helpers for the profile screen. user_metadata is user-editable, so it is used for
// presentation only and never for permissions.

export function displayName(fullName: unknown): string {
  return typeof fullName === 'string' && fullName.trim() !== '' ? fullName.trim() : 'Konbini member';
}

// "Aiko Tanaka" → "AT", "aiko" → "AI"; falls back to the email, then "会".
export function initialsOf(fullName: unknown, email: string | undefined): string {
  if (typeof fullName === 'string' && fullName.trim() !== '') {
    const parts = fullName.trim().split(/\s+/);
    const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2);
    return letters.toUpperCase();
  }
  if (email && email.trim() !== '') return email.trim().slice(0, 2).toUpperCase();
  return '会';
}

export function formatJoined(createdAt: string | undefined): string {
  if (!createdAt) return 'Unknown';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
