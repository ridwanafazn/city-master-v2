/** CSS class that sets the colour of a training day. See tokens.css. */
export function dayTone(day?: number | null): string {
  return `tone-${(((day ?? 1) - 1) % 5) + 1}`
}
