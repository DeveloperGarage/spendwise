import { delay, http, HttpResponse } from 'msw';

import {Me, request} from '@/lib/api/clients';
import {
  categoriesFactory,
  expenseDetailFactory,
  expensesFactory,
  groupsFactory,
  membersFactory,
  summaryFactory,
} from './factories';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const STORAGE_KEY = 'spendwise.mock.session';

type MockSession = { signedIn: boolean; user: Me };

// Signed in by default: OAuth redirects can't be intercepted by a service worker.
const defaultSession: MockSession = {
  signedIn: true,
  user: {
    id: 'mock-user-1',
    displayName: '',
    email: 'dev@spendwise.local',
    profileCompleted: false,
  },
};

function load(): MockSession {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as MockSession) : structuredClone(defaultSession);
  } catch {
    return structuredClone(defaultSession);
  }
}

function save(session: MockSession) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

const unauthorized = () =>
  HttpResponse.json({ error: { code: 'unauthorized' } }, { status: 401 });

export const handlers = [
  http.post(`${API_URL}/auth/logout`, () => {
    save({ ...load(), signedIn: false });
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_URL}/me`, () => {
    const session = load();
    return session.signedIn ? HttpResponse.json(session.user) : unauthorized();
  }),

  http.patch(`${API_URL}/me`, async ({ request }) => {
    const session = load();
    if (!session.signedIn) return unauthorized();
    const { displayName } = (await request.json()) as { displayName?: string };
    const name = displayName?.trim();
    if (!name) {
      return HttpResponse.json({ error: { code: 'invalid_display_name' } }, { status: 400 });
    }
    session.user = { ...session.user, displayName: name, profileCompleted: true };
    save(session);
    return HttpResponse.json(session.user);
  }),

  http.get(`${API_URL}/groups`, ({ params }) => {
    return HttpResponse.json(groupsFactory({ userId: params.userId }, 10));
  }),

  http.get(`${API_URL}/groups/:groupId`, async ({ params }) => {
    console.log('Fetching group with ID:', params.groupId);
    await delay(2000); // Simulate network delay
    const groupId = Array.isArray(params.groupId) ? params.groupId[0] : params.groupId;
    const group = (groupsFactory({ userId: 'mock-user-1', id: groupId, name: groupId.split('-').join(' ') }, 1)[0]);
    return HttpResponse.json(group);
  }),

  http.get(`${API_URL}/groups/:groupId/expenses`, async ({ params }) => {
    await delay(2000); // Simulate network delay
    const groupId = Array.isArray(params.groupId) ? params.groupId[0] : params.groupId;
    return HttpResponse.json(expensesFactory({ groupId }));
  }),

  http.get(`${API_URL}/groups/:groupId/expenses/:expenseId`, ({ params }) => {
    const expenseId = Array.isArray(params.expenseId) ? params.expenseId[0] : params.expenseId;
    return HttpResponse.json(expenseDetailFactory({ id: expenseId ?? 'e_1' }));
  }),

  http.put(`${API_URL}/groups/:groupId/expenses/:expenseId`, async ({ request, params }) => {
    const expenseId = Array.isArray(params.expenseId) ? params.expenseId[0] : params.expenseId;
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      expenseDetailFactory({
        id: expenseId ?? 'e_1',
        version: typeof body.version === 'number' ? body.version + 1 : 2,
      }),
    );
  }),

  http.get(`${API_URL}/groups/:groupId/members`, ({ params }) => {
    const groupId = params.groupId;
    return HttpResponse.json({ members: membersFactory({ groupId }) });
  }),

  http.get(`${API_URL}/groups/:groupId/activity`, async () => {
    await delay(2000); // Simulate network delay
    return HttpResponse.json({
      activities: [
        {
          id: 'act_1',
          at: new Date().toISOString(),
          actor: { id: 'mock-user-1', displayName: 'Mock User' },
          kind: 'expense',
          action: 'created',
          subjectId: 'e_mock',
          snapshot: { note: 'Dinner', amount: 120000 },
        },
        {
          id: 'act_2',
          at: new Date(Date.now() - 86400000).toISOString(),
          actor: { id: 'mock-user-2', displayName: 'Alex' },
          kind: 'settlement',
          action: 'created',
          subjectId: 's_mock',
          snapshot: { amount: 40000, fromMemberId: 'mock-user-2', toMemberId: 'mock-user-1' },
        },
      ],
      nextCursor: null,
    });
  }),

  http.get(`${API_URL}/groups/:groupId/categories`, async () => {
    await delay(2000); // Simulate network delay
    return HttpResponse.json(categoriesFactory());
  }),

  http.get(`${API_URL}/groups/:groupId/summary`, async () => {
    await delay(2000); // Simulate network delay
    return HttpResponse.json(summaryFactory());
  }),

  http.get(`${API_URL}/groups/:groupId/balances`, async () => {
    await delay(2000); // Simulate network delay
    return HttpResponse.json({
      members: [
        { id: 'mock-user-1', displayName: 'Mock User', balance: 80000 },
        { id: 'mock-user-2', displayName: 'Alex', balance: -40000 },
        { id: 'mock-user-3', displayName: 'Sam', balance: -40000 },
      ],
      suggestion: [
        { fromMemberId: 'mock-user-2', toMemberId: 'mock-user-1', amount: 40000 },
        { fromMemberId: 'mock-user-3', toMemberId: 'mock-user-1', amount: 40000 },
      ],
    });
  }),

  http.get(`${API_URL}/dashboard`, async () => {
    await delay(2000); // Simulate network delay
    return HttpResponse.json({
      user: { id: 'mock-user-1', displayName: 'Mock User' },
      summary: { currency: 'INR', net: 1560, owed: 2210, owe: 650 },
      groups: groupsFactory({ userId: 'mock-user-1' }, 2),
    });
  }),

  http.post(`${API_URL}/groups`,  ({ request }) => {
    return new HttpResponse(null, { status: 201 });
  }),

  http.get(`${API_URL}/groups`, () => {
    return HttpResponse.json({ groups: groupsFactory({ userId: 'mock-user-1' }, 2) });
  }),

  http.post(`${API_URL}/groups/:groupId/expenses`, ({ params }) => {
    return new HttpResponse(null, { status: 200 });
  }),

  http.post(`${API_URL}/groups/:groupId/settlements`, async ({ request }) => {
    const body = (await request.json()) as {
      fromMemberId: string;
      toMemberId: string;
      amount: number;
      occurredOn: string;
      note?: string;
    };
    return HttpResponse.json(
      {
        id: 's_mock',
        version: 1,
        voided: false,
        ...body,
        note: body.note ?? '',
      },
      { status: 201 },
    );
  }),
];
