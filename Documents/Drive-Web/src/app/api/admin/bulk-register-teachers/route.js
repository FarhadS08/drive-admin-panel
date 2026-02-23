import { NextResponse } from 'next/server';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const FIREBASE_API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const FIREBASE_AUTH_URL = `https://identitytoolkit.googleapis.com/v1/accounts`;

// Create a Firebase Auth user via REST API (no Admin SDK needed)
async function createAuthUser(email, password, displayName) {
  const res = await fetch(`${FIREBASE_AUTH_URL}:signUp?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, displayName, returnSecureToken: false }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || 'Auth user creation failed');
  }
  return data.localId; // Firebase UID
}

// Look up a Firebase Auth user by email via REST API (sign-in to get UID)
// Returns null if user doesn't exist
async function lookupAuthUser(email, password) {
  const res = await fetch(`${FIREBASE_AUTH_URL}:signInWithPassword?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: false }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.localId || null;
}

export const dynamic = 'force-dynamic';

// Teacher data derived from instructors-credentials.csv
// teachingType: 'both' = city+training, 'city' = city only
// All are manually pre-vetted so approvalStatus = 'approved', isWorking = true
const TEACHERS = [
  {
    personalId: '33001064976',
    firstname: 'შოთა',
    lastname: 'ხინთიბიძე',
    city: 'ოზურგეთი',
    phone: '593238838',
    dateOfBirth: '1990-06-25',
    carType: 'SKODA RAPID',
    fieldPrice: 50,
    cityPrice: 60,
    password: 'Sh0t@D7v!2025',
    lessonDuration: 60,
    teachingType: 'both',
  },
  {
    personalId: '33801084980',
    firstname: 'გუგა',
    lastname: 'ჩოლობარგია',
    city: 'ოზურგეთი',
    phone: '593238838',
    dateOfBirth: '2005-12-13',
    carType: 'SKODA RAPID',
    fieldPrice: 50,
    cityPrice: 60,
    password: 'Gug@Ch8$2025',
    lessonDuration: 60,
    teachingType: 'both',
  },
  {
    personalId: '33501085731',
    firstname: 'ბაჩანა',
    lastname: 'ბორჩხაძე',
    city: 'ოზურგეთი',
    phone: '593238838',
    dateOfBirth: '1989-09-05',
    carType: 'SKODA RAPID',
    fieldPrice: 50,
    cityPrice: 60,
    password: 'B@ch9Bor!25',
    lessonDuration: 60,
    teachingType: 'both',
  },
  {
    personalId: '33001079372',
    firstname: 'ვახტანგ',
    lastname: 'მელუა',
    city: 'ოზურგეთი',
    phone: '593238838',
    dateOfBirth: '2001-10-12',
    carType: 'SKODA RAPID, SKODA FABIA',
    fieldPrice: 50,
    cityPrice: 60,
    password: 'V@kh0Mel#25',
    lessonDuration: 60,
    teachingType: 'both',
  },
  {
    personalId: '33001079776',
    firstname: 'ჯუმბერ',
    lastname: 'ბორჩხაძე',
    city: 'ოზურგეთი',
    phone: '593238838',
    dateOfBirth: '1989-09-05',
    carType: 'SKODA RAPID, SKODA FABIA',
    fieldPrice: 50,
    cityPrice: 60,
    password: 'Jumb3r!Bor25',
    lessonDuration: 60,
    teachingType: 'both',
  },
  {
    personalId: '35001125973',
    firstname: 'გიორგი',
    lastname: 'ქომოშვილი',
    city: 'რუსთავი',
    phone: '555470467',
    dateOfBirth: '1993-07-08',
    carType: 'Volkswagen Jetta 2015',
    fieldPrice: 0,
    cityPrice: 50,
    password: 'Gi0r@Kom#25',
    lessonDuration: 45,
    teachingType: 'city',
  },
  {
    personalId: '59001002025',
    firstname: 'ივანე',
    lastname: 'მაჩაბელი',
    city: 'გორი',
    phone: '597729520',
    dateOfBirth: '1973-07-14',
    carType: 'Volkswagen Jetta 2015',
    fieldPrice: 35,
    cityPrice: 40,
    password: 'Iv@n3M@ch!25',
    lessonDuration: 45,
    teachingType: 'both',
  },
  {
    personalId: '43001043451',
    firstname: 'ვასიკო',
    lastname: 'მინდიაშვილი',
    city: 'გორი',
    phone: '555222106',
    dateOfBirth: '2001-03-26',
    carType: 'Volkswagen Jetta 2015',
    fieldPrice: 35,
    cityPrice: 40,
    password: 'V@sik0Min$25',
    lessonDuration: 45,
    teachingType: 'both',
  },
  {
    personalId: '59001113941',
    firstname: 'დავით',
    lastname: 'ცუგოშვილი',
    city: 'გორი',
    phone: '555271070',
    dateOfBirth: '1999-09-30',
    carType: 'Volkswagen Jetta 2015',
    fieldPrice: 35,
    cityPrice: 40,
    password: 'D@vit!Tsug25',
    lessonDuration: 45,
    teachingType: 'both',
  },
  {
    personalId: '59301129789',
    firstname: 'დავით',
    lastname: 'ჭიჭინაძე',
    city: 'გორი',
    phone: '555158002',
    dateOfBirth: '1999-10-20',
    carType: 'Volkswagen Jetta 2015',
    fieldPrice: 35,
    cityPrice: 40,
    password: 'D@v8Chich#25',
    lessonDuration: 45,
    teachingType: 'both',
  },
  {
    personalId: '59001008494',
    firstname: 'მორის',
    lastname: 'მამესწარაშვილი',
    city: 'გორი',
    phone: '599309350',
    dateOfBirth: '1980-03-01',
    carType: 'Volkswagen Jetta 2015',
    fieldPrice: 35,
    cityPrice: 40,
    password: 'Mor!s7Mam@25',
    lessonDuration: 45,
    teachingType: 'both',
  },
];

function resolveClassTypes(teachingType) {
  if (teachingType === 'both') return ['city', 'training'];
  if (teachingType === 'city') return ['city'];
  if (teachingType === 'field' || teachingType === 'training') return ['training'];
  return ['city', 'training'];
}

// Normalize phone: strip non-digits, strip 995 country code if 12 digits.
// 8-digit numbers (e.g. 55470467) get a leading 5 prepended to form a valid 9-digit Georgian number.
function normalizePhone(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('995')) return digits.slice(3);
  if (digits.length === 8) return '5' + digits;
  return digits;
}

// Use personalId as the unique email identifier since multiple teachers can share a phone number.
// Email format: {personalId}@drivenet.ge  (consistent with the @drivenet.ge auth domain)
function buildEmail(teacher) {
  return `${teacher.personalId}@drivenet.ge`;
}

// GET - Dry run: preview what would be registered
export async function GET() {
  const preview = TEACHERS.map((t) => {
    return {
      name: `${t.firstname} ${t.lastname}`,
      email: buildEmail(t),
      phone: normalizePhone(t.phone),
      city: t.city,
      teachingType: t.teachingType,
      classTypes: resolveClassTypes(t.teachingType),
      carType: t.carType,
      fieldPrice: t.fieldPrice,
      cityPrice: t.cityPrice,
      lessonDuration: t.lessonDuration,
    };
  });

  return NextResponse.json({
    success: true,
    message: `${preview.length} teachers ready to register. Use POST to execute.`,
    teachers: preview,
  });
}

// POST - Bulk register all teachers
export async function POST() {
  const registered = [];
  const skipped = [];
  const failed = [];

  for (const teacher of TEACHERS) {
    const phone = normalizePhone(teacher.phone);
    const email = buildEmail(teacher);
    const displayName = `${teacher.firstname} ${teacher.lastname}`;
    const classTypes = resolveClassTypes(teacher.teachingType);

    try {
      // Try to create Firebase Auth user; if email already exists, look up the UID
      let uid;
      let alreadyExisted = false;
      try {
        uid = await createAuthUser(email, teacher.password, displayName);
      } catch (err) {
        if (err.message === 'EMAIL_EXISTS') {
          // Auth user exists — retrieve UID by signing in with known password
          uid = await lookupAuthUser(email, teacher.password);
          if (!uid) throw new Error(`EMAIL_EXISTS but could not retrieve UID for ${email}`);
          alreadyExisted = true;
        } else {
          throw err;
        }
      }

      // If auth user already existed, check if Firestore docs are also present
      if (alreadyExisted) {
        const userDocSnap = await getDoc(doc(db, 'users', uid));
        if (userDocSnap.exists()) {
          skipped.push({ name: displayName, email, reason: 'already registered' });
          continue;
        }
        // Auth user exists but Firestore docs are missing — fall through to create them
      }

      // Build Firestore documents matching the schema in authService.js
      const now = serverTimestamp();

      const userDoc = {
        uid,
        type: 'teacher',
        name: displayName,
        email,
        firstname: teacher.firstname,
        lastname: teacher.lastname,
        firstName: teacher.firstname,
        lastName: teacher.lastname,
        phone,
        personalId: teacher.personalId,
        dateOfBirth: teacher.dateOfBirth,
        city: teacher.city,
        streetAddress: '',
        carBrand: '',
        carModel: '',
        carType: teacher.carType,
        teachingType: teacher.teachingType,
        gears: ['manual', 'automatic'],
        classTypes,
        fieldPrice: teacher.fieldPrice,
        cityPrice: teacher.cityPrice,
        lessonDuration: teacher.lessonDuration,
        photoURL: '',
        docs: {},
        isWorking: true,
        isAvailable: true,
        approvalStatus: 'approved',
        isApproved: true,
        educationLevel: '',
        createdAt: now,
        updatedAt: now,
      };

      const teacherProfile = {
        uid,
        name: displayName,
        firstName: teacher.firstname,
        lastName: teacher.lastname,
        email,
        phone,
        personalId: teacher.personalId,
        birthDate: teacher.dateOfBirth,
        carBrand: '',
        carModel: '',
        carType: teacher.carType,
        teachingType: teacher.teachingType,
        streetAddress: '',
        city: teacher.city,
        photoURL: '',
        rating: '5.0(0)',
        about: '',
        gears: ['manual', 'automatic'],
        classTypes,
        lessonDuration: teacher.lessonDuration,
        fieldPrice: teacher.fieldPrice,
        cityPrice: teacher.cityPrice,
        morningPrice: teacher.fieldPrice,
        approvalStatus: 'approved',
        isApproved: true,
        isAvailable: true,
        isWorking: true,
        createdAt: now,
        updatedAt: now,
      };

      await setDoc(doc(db, 'users', uid), userDoc);
      await setDoc(doc(db, 'teachers', uid), teacherProfile);
      await setDoc(doc(db, 'instructors', uid), teacherProfile);

      registered.push({ name: displayName, email, uid, alreadyExisted });
    } catch (err) {
      console.error(`Failed to register ${displayName}:`, err);
      failed.push({ name: displayName, email, error: err.message });
    }
  }

  return NextResponse.json({
    success: true,
    summary: {
      registered: registered.length,
      skipped: skipped.length,
      failed: failed.length,
    },
    registered,
    skipped,
    failed,
  });
}
