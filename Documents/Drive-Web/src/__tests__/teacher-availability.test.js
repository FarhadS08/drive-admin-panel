/**
 * Tests for the teacher availability system.
 *
 * Covers:
 *  1. Slots API – GET / POST / DELETE (custom availability per day)
 *  2. Teachers API – filtering by isAvailable / isWorking
 *  3. Search API – same visibility filtering
 *  4. Bookings API – double-booking prevention via transaction
 *  5. Edge-cases and identified bugs
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { resetFirestore, firestoreData } from './firebase-mock.js';

// ---------------------------------------------------------------------------
// Mock Firebase so every `import { ... } from 'firebase/firestore'` and
// `import { db } from '@/lib/firebase'` resolves to our in-memory store.
// ---------------------------------------------------------------------------

vi.mock('firebase/firestore', async () => {
  const mock = await import('./firebase-mock.js');
  return {
    collection: mock.collection,
    doc: mock.doc,
    query: mock.query,
    where: mock.where,
    getDocs: mock.getDocs,
    getDoc: mock.getDoc,
    setDoc: mock.setDoc,
    deleteDoc: mock.deleteDoc,
    addDoc: mock.addDoc,
    updateDoc: mock.updateDoc,
    serverTimestamp: mock.serverTimestamp,
    writeBatch: mock.writeBatch,
    runTransaction: mock.runTransaction,
  };
});

vi.mock('@/lib/firebase', async () => {
  const mock = await import('./firebase-mock.js');
  return { db: mock.db };
});

// ---------------------------------------------------------------------------
// Helpers: build a fake NextRequest-like object that the route handlers expect
// ---------------------------------------------------------------------------

function makeRequest(urlPath, options = {}) {
  const base = 'http://localhost:3000';
  const url = `${base}${urlPath}`;
  return {
    url,
    json: async () => options.body ?? {},
    method: options.method || 'GET',
  };
}

// Import route handlers *after* mocks are registered
const { GET: getSlots, POST: postSlots, DELETE: deleteSlots } = await import(
  '../app/api/slots/route.js'
);
const { GET: getTeachers } = await import('../app/api/teachers/route.js');
const { GET: searchTeachers } = await import('../app/api/search/route.js');
const { POST: createBooking } = await import('../app/api/bookings/route.js');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function jsonFrom(response) {
  return response.json();
}

const DEFAULT_TIMES = [
  '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00',
];

// A future date guaranteed not to be in the past
function futureDate(daysFromNow = 3) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

// ---------------------------------------------------------------------------
// 1. Slots API – GET
// ---------------------------------------------------------------------------
describe('GET /api/slots', () => {
  beforeEach(() => resetFirestore());

  it('returns 400 when teacherId is missing', async () => {
    const res = await getSlots(makeRequest('/api/slots?date=2026-03-01'));
    const body = await jsonFrom(res);
    expect(res.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it('returns 400 when date is missing', async () => {
    const res = await getSlots(makeRequest('/api/slots?teacherId=t1'));
    const body = await jsonFrom(res);
    expect(res.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it('returns default times when no custom availability exists', async () => {
    const res = await getSlots(makeRequest('/api/slots?teacherId=t1&date=2026-03-01'));
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(body.availableTimes).toEqual(DEFAULT_TIMES);
    expect(body.allTimes).toEqual(DEFAULT_TIMES);
    expect(body.bookedTimes).toEqual([]);
  });

  it('returns custom times when teacher has set availability', async () => {
    resetFirestore({
      teacherAvailability: {
        t1_2026_03_01: {
          teacherId: 't1',
          date: '2026-03-01',
          isUnavailable: false,
          times: ['09:00', '10:00', '14:00'],
        },
      },
    });

    const res = await getSlots(makeRequest('/api/slots?teacherId=t1&date=2026-03-01'));
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(body.allTimes).toEqual(['09:00', '10:00', '14:00']);
    expect(body.availableTimes).toEqual(['09:00', '10:00', '14:00']);
  });

  it('returns empty availableTimes when day is marked unavailable', async () => {
    resetFirestore({
      teacherAvailability: {
        t1_2026_03_01: {
          teacherId: 't1',
          date: '2026-03-01',
          isUnavailable: true,
          times: [],
        },
      },
    });

    const res = await getSlots(makeRequest('/api/slots?teacherId=t1&date=2026-03-01'));
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(body.isUnavailable).toBe(true);
    expect(body.availableTimes).toEqual([]);
  });

  it('filters out booked times from available times', async () => {
    resetFirestore({
      teacherAvailability: {},
      slots: {
        t1_2026_03_01_10_00: {
          teacherId: 't1',
          date: '2026-03-01',
          time: '10:00',
          status: 'booked',
        },
        t1_2026_03_01_14_00: {
          teacherId: 't1',
          date: '2026-03-01',
          time: '14:00',
          status: 'booked',
        },
      },
    });

    const res = await getSlots(makeRequest('/api/slots?teacherId=t1&date=2026-03-01'));
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(body.bookedTimes).toContain('10:00');
    expect(body.bookedTimes).toContain('14:00');
    expect(body.availableTimes).not.toContain('10:00');
    expect(body.availableTimes).not.toContain('14:00');
    // Remaining 6 defaults should still be available
    expect(body.availableTimes.length).toBe(6);
  });

  it('combines custom availability with booked slots correctly', async () => {
    resetFirestore({
      teacherAvailability: {
        t1_2026_03_01: {
          teacherId: 't1',
          date: '2026-03-01',
          isUnavailable: false,
          times: ['09:00', '10:00', '11:00'],
        },
      },
      slots: {
        t1_2026_03_01_10_00: {
          teacherId: 't1',
          date: '2026-03-01',
          time: '10:00',
          status: 'booked',
        },
      },
    });

    const res = await getSlots(makeRequest('/api/slots?teacherId=t1&date=2026-03-01'));
    const body = await jsonFrom(res);

    expect(body.allTimes).toEqual(['09:00', '10:00', '11:00']);
    expect(body.availableTimes).toEqual(['09:00', '11:00']);
    expect(body.bookedTimes).toEqual(['10:00']);
  });

  it('does not include slots with status other than booked in bookedTimes', async () => {
    resetFirestore({
      slots: {
        t1_2026_03_01_10_00: {
          teacherId: 't1',
          date: '2026-03-01',
          time: '10:00',
          status: 'available',
        },
      },
    });

    const res = await getSlots(makeRequest('/api/slots?teacherId=t1&date=2026-03-01'));
    const body = await jsonFrom(res);

    expect(body.bookedTimes).toEqual([]);
    expect(body.availableTimes).toContain('10:00');
  });
});

// ---------------------------------------------------------------------------
// 2. Slots API – POST (set availability)
// ---------------------------------------------------------------------------
describe('POST /api/slots', () => {
  beforeEach(() => resetFirestore());

  it('returns 400 when teacherId is missing', async () => {
    const res = await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { date: '2026-03-01', times: ['09:00'] },
      })
    );
    expect(res.status).toBe(400);
  });

  it('saves custom times to teacherAvailability collection', async () => {
    const date = '2026-03-01';
    const res = await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date, times: ['09:00', '14:00'], isUnavailable: false },
      })
    );
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(firestoreData.teacherAvailability['t1_2026-03-01']).toBeDefined();
    expect(firestoreData.teacherAvailability['t1_2026-03-01'].times).toEqual(['09:00', '14:00']);
    expect(firestoreData.teacherAvailability['t1_2026-03-01'].isUnavailable).toBe(false);
  });

  it('marks an entire day as unavailable', async () => {
    const res = await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date: '2026-03-01', isUnavailable: true },
      })
    );
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    const stored = firestoreData.teacherAvailability['t1_2026-03-01'];
    expect(stored.isUnavailable).toBe(true);
    expect(stored.times).toEqual([]);
  });

  it('uses DEFAULT_TIMES when times array is not provided and not unavailable', async () => {
    const res = await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date: '2026-03-01', isUnavailable: false },
      })
    );
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    const stored = firestoreData.teacherAvailability['t1_2026-03-01'];
    expect(stored.times).toEqual(DEFAULT_TIMES);
  });

  it('overwrites previous availability for the same date', async () => {
    // First save
    await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date: '2026-03-01', times: ['09:00'], isUnavailable: false },
      })
    );
    // Second save overwrites
    await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date: '2026-03-01', times: ['14:00', '15:00'], isUnavailable: false },
      })
    );

    const stored = firestoreData.teacherAvailability['t1_2026-03-01'];
    expect(stored.times).toEqual(['14:00', '15:00']);
  });
});

// ---------------------------------------------------------------------------
// 3. Slots API – DELETE (revert to defaults)
// ---------------------------------------------------------------------------
describe('DELETE /api/slots', () => {
  beforeEach(() => resetFirestore());

  it('returns 400 when teacherId is missing', async () => {
    const res = await deleteSlots(makeRequest('/api/slots?date=2026-03-01', { method: 'DELETE' }));
    expect(res.status).toBe(400);
  });

  it('removes custom availability document', async () => {
    resetFirestore({
      teacherAvailability: {
        't1_2026-03-01': {
          teacherId: 't1',
          date: '2026-03-01',
          times: ['09:00'],
          isUnavailable: false,
        },
      },
    });

    const res = await deleteSlots(
      makeRequest('/api/slots?teacherId=t1&date=2026-03-01', { method: 'DELETE' })
    );
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(firestoreData.teacherAvailability['t1_2026-03-01']).toBeUndefined();
  });

  it('succeeds even if no custom availability existed', async () => {
    const res = await deleteSlots(
      makeRequest('/api/slots?teacherId=t1&date=2026-03-01', { method: 'DELETE' })
    );
    const body = await jsonFrom(res);
    expect(body.success).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 4. Teachers API – availability filtering
// ---------------------------------------------------------------------------
describe('GET /api/teachers – availability filtering', () => {
  beforeEach(() => resetFirestore());

  it('returns approved, available, working teachers', async () => {
    resetFirestore({
      users: {
        t1: {
          uid: 't1',
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: true,
          isWorking: true,
          name: 'Teacher One',
          city: 'Tbilisi',
        },
      },
    });

    const res = await getTeachers(makeRequest('/api/teachers'));
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(body.count).toBe(1);
    expect(body.teachers[0].name).toBe('Teacher One');
  });

  it('excludes teachers with isAvailable === false', async () => {
    resetFirestore({
      users: {
        t1: {
          uid: 't1',
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: false,
          isWorking: true,
          name: 'Unavailable Teacher',
        },
      },
    });

    const res = await getTeachers(makeRequest('/api/teachers'));
    const body = await jsonFrom(res);

    expect(body.teachers.length).toBe(0);
  });

  it('excludes teachers with isWorking === false', async () => {
    resetFirestore({
      users: {
        t1: {
          uid: 't1',
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: true,
          isWorking: false,
          name: 'Resting Teacher',
        },
      },
    });

    const res = await getTeachers(makeRequest('/api/teachers'));
    const body = await jsonFrom(res);

    expect(body.teachers.length).toBe(0);
  });

  it('excludes unapproved teachers', async () => {
    resetFirestore({
      users: {
        t1: {
          uid: 't1',
          type: 'teacher',
          approvalStatus: 'pending',
          isAvailable: true,
          isWorking: true,
          name: 'Pending Teacher',
        },
      },
    });

    const res = await getTeachers(makeRequest('/api/teachers'));
    const body = await jsonFrom(res);

    expect(body.teachers.length).toBe(0);
  });

  it('includes teachers where isAvailable/isWorking are undefined (default truthy)', async () => {
    resetFirestore({
      users: {
        t1: {
          uid: 't1',
          type: 'teacher',
          approvalStatus: 'approved',
          name: 'Default Teacher',
          city: 'Batumi',
        },
      },
    });

    const res = await getTeachers(makeRequest('/api/teachers'));
    const body = await jsonFrom(res);

    expect(body.count).toBe(1);
    expect(body.teachers[0].name).toBe('Default Teacher');
  });

  it('correctly uses uid as the teacher id (not doc.id)', async () => {
    resetFirestore({
      users: {
        firestore_doc_id: {
          uid: 'auth_uid_123',
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: true,
          isWorking: true,
          name: 'UID Teacher',
        },
      },
    });

    const res = await getTeachers(makeRequest('/api/teachers'));
    const body = await jsonFrom(res);

    // The teachers API should use data.uid as the id
    expect(body.teachers[0].id).toBe('auth_uid_123');
    expect(body.teachers[0].uid).toBe('auth_uid_123');
  });
});

// ---------------------------------------------------------------------------
// 5. Search API – availability filtering
// ---------------------------------------------------------------------------
describe('GET /api/search – availability filtering', () => {
  beforeEach(() => resetFirestore());

  it('excludes teachers with isAvailable === false from search results', async () => {
    resetFirestore({
      users: {
        t1: {
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: false,
          isWorking: true,
          name: 'Hidden Teacher',
          city: 'Tbilisi',
        },
      },
    });

    const res = await searchTeachers(makeRequest('/api/search?q=Hidden&type=teachers'));
    const body = await jsonFrom(res);

    expect(body.results.length).toBe(0);
  });

  it('excludes teachers with isWorking === false from search results', async () => {
    resetFirestore({
      users: {
        t1: {
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: true,
          isWorking: false,
          name: 'Resting Teacher',
          city: 'Tbilisi',
        },
      },
    });

    const res = await searchTeachers(makeRequest('/api/search?q=Resting&type=teachers'));
    const body = await jsonFrom(res);

    expect(body.results.length).toBe(0);
  });

  it('includes available, working, approved teachers in search results', async () => {
    resetFirestore({
      users: {
        t1: {
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: true,
          isWorking: true,
          name: 'Active Teacher',
          city: 'Tbilisi',
        },
      },
    });

    const res = await searchTeachers(makeRequest('/api/search?q=Active&type=teachers'));
    const body = await jsonFrom(res);

    expect(body.results.length).toBe(1);
    expect(body.results[0].name).toBe('Active Teacher');
  });

  it('returns empty results for queries shorter than 2 characters', async () => {
    const res = await searchTeachers(makeRequest('/api/search?q=A'));
    const body = await jsonFrom(res);

    expect(body.results).toEqual([]);
  });

  it('BUG: search uses doc.id while teachers API uses data.uid – IDs can differ', async () => {
    resetFirestore({
      users: {
        firestore_doc_id: {
          uid: 'auth_uid_123',
          type: 'teacher',
          approvalStatus: 'approved',
          isAvailable: true,
          isWorking: true,
          name: 'Mismatch Teacher',
          city: 'Tbilisi',
        },
      },
    });

    // Search API returns doc.id
    const searchRes = await searchTeachers(
      makeRequest('/api/search?q=Mismatch&type=teachers')
    );
    const searchBody = await jsonFrom(searchRes);

    // Teachers API returns data.uid
    const teachersRes = await getTeachers(makeRequest('/api/teachers'));
    const teachersBody = await jsonFrom(teachersRes);

    // This demonstrates the inconsistency:
    // search uses Firestore doc ID, teachers API uses uid field
    const searchId = searchBody.results[0].id;
    const teachersId = teachersBody.teachers[0].id;

    // These will differ when uid != doc.id – this is the bug
    expect(searchId).toBe('firestore_doc_id');
    expect(teachersId).toBe('auth_uid_123');
    expect(searchId).not.toBe(teachersId); // confirms the mismatch
  });
});

// ---------------------------------------------------------------------------
// 6. Bookings API – double-booking prevention
// ---------------------------------------------------------------------------
describe('POST /api/bookings – double-booking prevention', () => {
  beforeEach(() => {
    resetFirestore({
      users: {
        t1: {
          uid: 't1',
          type: 'teacher',
          name: 'Test Teacher',
          cityPrice: 40,
        },
        s1: {
          uid: 's1',
          type: 'student',
          name: 'Test Student',
        },
      },
    });
  });

  it('creates a booking and marks slots as booked', async () => {
    const date = futureDate();
    const res = await createBooking(
      makeRequest('/api/bookings', {
        method: 'POST',
        body: {
          studentId: 's1',
          studentName: 'Test Student',
          teacherId: 't1',
          date,
          times: ['09:00', '10:00'],
        },
      })
    );
    const body = await jsonFrom(res);

    expect(body.success).toBe(true);
    expect(body.bookingId).toBeDefined();

    // Slots should be marked as booked
    const slot1 = firestoreData.slots[`t1_${date}_09:00`];
    const slot2 = firestoreData.slots[`t1_${date}_10:00`];
    expect(slot1.status).toBe('booked');
    expect(slot2.status).toBe('booked');
  });

  it('prevents double-booking the same slot', async () => {
    const date = futureDate();

    // First booking
    await createBooking(
      makeRequest('/api/bookings', {
        method: 'POST',
        body: {
          studentId: 's1',
          studentName: 'Student One',
          teacherId: 't1',
          date,
          times: ['09:00'],
        },
      })
    );

    // Second booking for the same slot
    const res = await createBooking(
      makeRequest('/api/bookings', {
        method: 'POST',
        body: {
          studentId: 's2',
          studentName: 'Student Two',
          teacherId: 't1',
          date,
          times: ['09:00'],
        },
      })
    );
    const body = await jsonFrom(res);

    expect(body.success).toBe(false);
    expect(body.slotTaken).toBe(true);
    expect(res.status).toBe(409);
  });

  it('rejects booking with missing required fields', async () => {
    const res = await createBooking(
      makeRequest('/api/bookings', {
        method: 'POST',
        body: { studentId: 's1', teacherId: 't1' },
      })
    );
    expect(res.status).toBe(400);
  });

  it('rejects booking with empty times array', async () => {
    const res = await createBooking(
      makeRequest('/api/bookings', {
        method: 'POST',
        body: {
          studentId: 's1',
          teacherId: 't1',
          date: futureDate(),
          times: [],
        },
      })
    );
    expect(res.status).toBe(400);
  });

  it('rejects booking for a past date', async () => {
    const res = await createBooking(
      makeRequest('/api/bookings', {
        method: 'POST',
        body: {
          studentId: 's1',
          teacherId: 't1',
          date: '2020-01-01',
          times: ['09:00'],
        },
      })
    );
    const body = await jsonFrom(res);

    expect(body.success).toBe(false);
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// 7. End-to-end: teacher sets availability → student sees correct slots
// ---------------------------------------------------------------------------
describe('End-to-end: availability → slot visibility', () => {
  beforeEach(() => resetFirestore());

  it('teacher saves custom times → student sees only those times', async () => {
    const date = '2026-04-01';

    // Teacher sets availability for 3 slots only
    await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: {
          teacherId: 't1',
          date,
          times: ['09:00', '11:00', '15:00'],
          isUnavailable: false,
        },
      })
    );

    // Student fetches slots for same teacher & date
    const res = await getSlots(makeRequest(`/api/slots?teacherId=t1&date=${date}`));
    const body = await jsonFrom(res);

    expect(body.availableTimes).toEqual(['09:00', '11:00', '15:00']);
  });

  it('teacher marks day unavailable → student sees no available times', async () => {
    const date = '2026-04-02';

    // Teacher marks day unavailable
    await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date, isUnavailable: true },
      })
    );

    // Student fetches slots
    const res = await getSlots(makeRequest(`/api/slots?teacherId=t1&date=${date}`));
    const body = await jsonFrom(res);

    expect(body.isUnavailable).toBe(true);
    expect(body.availableTimes).toEqual([]);
  });

  it('teacher resets to defaults → student sees all 8 default times', async () => {
    const date = '2026-04-03';

    // Teacher sets custom availability
    await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date, times: ['09:00'], isUnavailable: false },
      })
    );

    // Teacher resets
    await deleteSlots(
      makeRequest(`/api/slots?teacherId=t1&date=${date}`, { method: 'DELETE' })
    );

    // Student should see defaults
    const res = await getSlots(makeRequest(`/api/slots?teacherId=t1&date=${date}`));
    const body = await jsonFrom(res);

    expect(body.availableTimes).toEqual(DEFAULT_TIMES);
  });

  it('booking a slot removes it from available times', async () => {
    const date = futureDate();

    resetFirestore({
      users: {
        t1: { uid: 't1', type: 'teacher', name: 'T', cityPrice: 40 },
        s1: { uid: 's1', type: 'student', name: 'S' },
      },
    });

    // Book 10:00
    await createBooking(
      makeRequest('/api/bookings', {
        method: 'POST',
        body: {
          studentId: 's1',
          studentName: 'S',
          teacherId: 't1',
          date,
          times: ['10:00'],
        },
      })
    );

    // Fetch slots
    const res = await getSlots(makeRequest(`/api/slots?teacherId=t1&date=${date}`));
    const body = await jsonFrom(res);

    expect(body.availableTimes).not.toContain('10:00');
    expect(body.bookedTimes).toContain('10:00');
    // Other 7 defaults still available
    expect(body.availableTimes.length).toBe(7);
  });
});

// ---------------------------------------------------------------------------
// 8. Bug detection tests – known issues
// ---------------------------------------------------------------------------
describe('Known issues / edge cases', () => {
  beforeEach(() => resetFirestore());

  it('BUG: POST /api/slots allows marking day unavailable even with existing bookings (no server-side check)', async () => {
    // Set up a booked slot
    resetFirestore({
      slots: {
        't1_2026-03-01_10:00': {
          teacherId: 't1',
          date: '2026-03-01',
          time: '10:00',
          status: 'booked',
          bookingId: 'b1',
        },
      },
    });

    // API does NOT check for existing bookings before marking unavailable
    // The UI disables the button, but the API allows it
    const res = await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: { teacherId: 't1', date: '2026-03-01', isUnavailable: true },
      })
    );
    const body = await jsonFrom(res);

    // This succeeds — the API does not validate existing bookings
    expect(body.success).toBe(true);

    // The booked slot still exists but the day is marked unavailable,
    // creating an inconsistent state
    expect(firestoreData.teacherAvailability['t1_2026-03-01'].isUnavailable).toBe(true);
    expect(firestoreData.slots['t1_2026-03-01_10:00'].status).toBe('booked');
  });

  it('BUG: POST /api/slots has no authentication – any user can change any teacher availability', async () => {
    // There's no auth check in the POST handler — it accepts any teacherId
    const res = await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: {
          teacherId: 'victim_teacher_id',
          date: '2026-03-01',
          isUnavailable: true,
        },
      })
    );
    const body = await jsonFrom(res);

    // Succeeds without any authentication
    expect(body.success).toBe(true);
  });

  it('BUG: POST /api/slots does not validate date is in the future', async () => {
    // Can set availability for a past date
    const res = await postSlots(
      makeRequest('/api/slots', {
        method: 'POST',
        body: {
          teacherId: 't1',
          date: '2020-01-01', // past date
          times: ['09:00'],
          isUnavailable: false,
        },
      })
    );
    const body = await jsonFrom(res);

    // Succeeds — no date validation
    expect(body.success).toBe(true);
  });

  it('teacher with isAvailable=undefined and isWorking=undefined still appears in search', async () => {
    resetFirestore({
      users: {
        t1: {
          type: 'teacher',
          approvalStatus: 'approved',
          // isAvailable and isWorking are not set at all
          name: 'Implicit Available',
          city: 'Kutaisi',
        },
      },
    });

    const res = await getTeachers(makeRequest('/api/teachers'));
    const body = await jsonFrom(res);

    // The filter is `data.isAvailable !== false` which is true when undefined
    expect(body.count).toBe(1);
  });

  it('teacher with empty custom times array falls back to default times', async () => {
    resetFirestore({
      teacherAvailability: {
        t1_2026_03_01: {
          teacherId: 't1',
          date: '2026-03-01',
          isUnavailable: false,
          times: [], // empty array
        },
      },
    });

    const res = await getSlots(makeRequest('/api/slots?teacherId=t1&date=2026-03-01'));
    const body = await jsonFrom(res);

    // The code checks `availability.times && availability.times.length > 0`
    // With empty array, it falls back to DEFAULT_TIMES
    expect(body.availableTimes).toEqual(DEFAULT_TIMES);
  });
});
