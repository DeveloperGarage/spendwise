import { describe, expect, it } from '@jest/globals';
import { ActivityItem } from '@/domain/models/activity';
import { describeActivityLine, formatActivityAt } from '@/lib/activity-line';

describe('formatActivityAt', () => {
  it('formats a date as dd/mm/yyyy', () => {
    expect(formatActivityAt('2026-11-08T10:00:00')).toBe('08/11/2026');
    expect(formatActivityAt('2026-01-31T23:59:00')).toBe('31/01/2026');
  });

  it('returns the input unchanged when it is not a valid date', () => {
    expect(formatActivityAt('not-a-date')).toBe('not-a-date');
    expect(formatActivityAt('')).toBe('');
  });
});

describe('describeActivityLine', () => {
  const base: Omit<ActivityItem, 'kind' | 'action' | 'snapshot'> = {
    id: 'act_1',
    at: '2026-11-08T10:00:00.000Z',
    actor: { id: 'u_1', displayName: 'Aman' },
    subjectId: 'e_1',
  };

  it('formats expense created', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'expense',
      action: 'created',
      snapshot: { note: 'Dinner', amount: 120000 },
    });
    expect(line.title).toEqual('Aman added expense Dinner · ₹1,200.00');
  });

  it('formats expense edited', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'expense',
      action: 'edited',
      snapshot: { note: 'Lunch' },
    });
    expect(line.title).toBe('Aman edited Lunch');
  })

  it('formats expense voided', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'expense',
      action: 'voided',
      snapshot: { note: 'Taxi' },
    });
    expect(line.title).toBe('Aman voided Taxi');
  });

  it('should format settlement created', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'settlement',
      action: 'created',
      snapshot: { amount: 50000 },
    });
    expect(line.title).toBe('Aman recorded a payment · ₹500.00');
  });

  it('should format settlement edited', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'settlement',
      action: 'edited',
      snapshot: { amount: 75000 },
    });
    expect(line.title).toBe('Aman edited a payment · ₹750.00');
  });

  it('should format settlement voided', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'settlement',
      action: 'voided',
      snapshot: {},
    });
    expect(line.title).toBe('Aman voided a payment');
  });

  it('should format unknown activity', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'unknown',
      action: 'unknown',
      snapshot: {},
    });
    expect(line.title).toBe('Aman unknown unknown');
  });

  it('should show "UNKNOWN CATEGORY" when "note" is not present in snapshot', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'expense',
      action: 'created',
      snapshot: { amount: 10000 },
    });
    expect(line.title).toBe('Aman added expense UNKNOWN CATEGORY · ₹100.00');
  });

  it('should show "SOMEONE" when display name is not available', () => {
    const line = describeActivityLine({
      ...base,
      actor: { id: 'u_1', displayName: '' },
      kind: 'expense',
      action: 'created',
      snapshot: { note: 'Dinner', amount: 120000 },
    });
    expect(line.title).toBe('Someone added expense Dinner · ₹1,200.00');
  });

  it('should show "UNKNOWN AMOUNT" when amount is not available', () => {
    const line = describeActivityLine({
      ...base,
      kind: 'expense',
      action: 'created',
      snapshot: { note: 'Dinner' },
    });
    expect(line.title).toBe('Aman added expense Dinner · UNKNOWN AMOUNT');
  });
});