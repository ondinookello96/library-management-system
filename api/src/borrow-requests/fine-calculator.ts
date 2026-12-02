// api/src/borrow-requests/fine-calculator.ts
const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1.5,
): number {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    throw new Error('Invalid dueDate or returnDate provided to calculateFine');
  }

  const diffMs = returned.getTime() - due.getTime();
  if (diffMs <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(diffMs / MS_PER_DAY);
  return Number((overdueDays * ratePerDay).toFixed(2));
} 