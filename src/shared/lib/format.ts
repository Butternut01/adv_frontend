export const kg = (value: number) =>
  `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}\u00a0kg`;

export const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
