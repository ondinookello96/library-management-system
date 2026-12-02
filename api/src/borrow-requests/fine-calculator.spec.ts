import { describe, it, expect } from '@jest/globals';

// api/src/borrow-requests/fine-calculator.spec.ts
import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when the book is returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T17:00:00.000Z');
    const onTimeReturn = new Date('2026-12-10T15:00:00.000Z');
    const earlyReturn = new Date('2026-12-08T10:00:00.000Z');

    expect(calculateFine(dueDate, onTimeReturn, 2)).toBe(0);
    expect(calculateFine(dueDate, earlyReturn, 2)).toBe(0);
  });

  it('calculates the overdue fine accurately for late returns', () => {
    const dueDate = new Date('2026-12-10T17:00:00.000Z');
    const threeDaysLate = new Date('2026-12-13T17:00:00.000Z');

    expect(calculateFine(dueDate, threeDaysLate, 2)).toBe(6);
  });
}); 