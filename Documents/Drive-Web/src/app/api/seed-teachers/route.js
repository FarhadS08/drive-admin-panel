import { NextResponse } from 'next/server';
import { doc, setDoc, getDocs, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Helper to generate avatar URL
function getAvatarUrl(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2323b6&color=fff&size=200&font-size=0.4`;
}

// Initial teacher data matching the existing schema
const SEED_TEACHERS = [
  {
    id: 'salome-liparteliani',
    name: 'სალომე ლიპარტელიანი',
    firstName: 'სალომე',
    lastName: 'ლიპარტელიანი',
    city: 'რუსთავი',
    phone: '+995 555 123 456',
    lessonDuration: 45,
    duration: 45,
    rating: '5.0(100)',
    about: 'მოსწავლის ტემპზე მორგებული პრაქტიკული გაკვეთილები.',
    car: 'Skoda Octavia 2022',
    carType: 'Skoda Octavia 2022',
    price: 40,
    morningPrice: 35,
    cityPrice: 40,
    gears: ['manual', 'automatic'],
    classTypes: ['city', 'training'],
    isApproved: true,
    isAvailable: true,
    photoURL: getAvatarUrl('სალომე ლ'),
  },
  {
    id: 'giorgi-kavtaradze',
    name: 'გიორგი ქავთარაძე',
    firstName: 'გიორგი',
    lastName: 'ქავთარაძე',
    city: 'თბილისი',
    phone: '+995 555 234 567',
    lessonDuration: 45,
    duration: 45,
    rating: '5.0(87)',
    about: 'საგზაო სიტუაციების პრაქტიკული ახსნა ქალაქში.',
    car: 'Toyota Corolla 2021',
    carType: 'Toyota Corolla 2021',
    price: 45,
    morningPrice: 40,
    cityPrice: 45,
    gears: ['automatic'],
    classTypes: ['city'],
    isApproved: true,
    isAvailable: true,
    photoURL: getAvatarUrl('გიორგი ქ'),
  },
  {
    id: 'ana-gabunia',
    name: 'ანა გაბუნია',
    firstName: 'ანა',
    lastName: 'გაბუნია',
    city: 'რუსთავი',
    phone: '+995 555 345 678',
    lessonDuration: 45,
    duration: 45,
    rating: '4.9(64)',
    about: 'საწყისი პრაქტიკა და უსაფრთხო მანევრები მოედანზე.',
    car: 'Hyundai Elantra 2022',
    carType: 'Hyundai Elantra 2022',
    price: 38,
    morningPrice: 33,
    cityPrice: 38,
    gears: ['manual'],
    classTypes: ['training'],
    isApproved: true,
    isAvailable: true,
    photoURL: getAvatarUrl('ანა გ'),
  },
  {
    id: 'saba-meladze',
    name: 'საბა მელაძე',
    firstName: 'საბა',
    lastName: 'მელაძე',
    city: 'ბათუმი',
    phone: '+995 555 456 789',
    lessonDuration: 45,
    duration: 45,
    rating: '5.0(43)',
    about: 'ინტენსიური პრაქტიკა გამოცდის მარშრუტების მიხედვით.',
    car: 'Honda Civic 2020',
    carType: 'Honda Civic 2020',
    price: 42,
    morningPrice: 37,
    cityPrice: 42,
    gears: ['manual', 'automatic'],
    classTypes: ['city', 'training'],
    isApproved: true,
    isAvailable: true,
    photoURL: getAvatarUrl('საბა მ'),
  },
  {
    id: 'keti-japaridze',
    name: 'ქეთი ჯაფარიძე',
    firstName: 'ქეთი',
    lastName: 'ჯაფარიძე',
    city: 'რუსთავი',
    phone: '+995 555 567 890',
    lessonDuration: 45,
    duration: 45,
    rating: '5.0(100)',
    about: 'კომფორტული სწავლება სტრესის გარეშე და მკაფიო ინსტრუქციებით.',
    car: 'Kia Cerato 2023',
    carType: 'Kia Cerato 2023',
    price: 40,
    morningPrice: 35,
    cityPrice: 40,
    gears: ['manual', 'automatic'],
    classTypes: ['city', 'training'],
    isApproved: true,
    isAvailable: true,
    photoURL: getAvatarUrl('ქეთი ჯ'),
  },
  {
    id: 'nika-gelashvili',
    name: 'ნიკა გელაშვილი',
    firstName: 'ნიკა',
    lastName: 'გელაშვილი',
    city: 'რუსთავი',
    phone: '+995 555 678 901',
    lessonDuration: 45,
    duration: 45,
    rating: '4.8(55)',
    about: 'გამოცდაზე ორიენტირებული სავარჯიშოები და განმეორებითი ბლოკები.',
    car: 'Ford Focus 2019',
    carType: 'Ford Focus 2019',
    price: 37,
    morningPrice: 32,
    cityPrice: 37,
    gears: ['manual'],
    classTypes: ['city', 'training'],
    isApproved: true,
    isAvailable: true,
    photoURL: getAvatarUrl('ნიკა გ'),
  },
];

export async function POST(request) {
  try {
    // Check URL params for force mode
    const { searchParams } = new URL(request.url);
    const force = searchParams.get('force') === 'true';

    // Check existing teachers
    const existingTeachers = await getDocs(collection(db, 'teachers'));
    const existingIds = new Set(existingTeachers.docs.map(doc => doc.id));

    if (!force && existingTeachers.size >= SEED_TEACHERS.length) {
      return NextResponse.json({
        success: true,
        message: 'All teachers already exist in database',
        count: existingTeachers.size,
      });
    }

    // Seed missing teachers (or all if force mode)
    const results = [];
    const skipped = [];

    for (const teacher of SEED_TEACHERS) {
      if (!force && existingIds.has(teacher.id)) {
        skipped.push(teacher.id);
        continue;
      }

      const teacherData = {
        ...teacher,
        uid: teacher.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'teachers', teacher.id), teacherData);
      await setDoc(doc(db, 'instructors', teacher.id), teacherData);

      results.push({ id: teacher.id, name: teacher.name });
    }

    return NextResponse.json({
      success: true,
      message: `Seeded ${results.length} teachers, skipped ${skipped.length}`,
      added: results,
      skipped,
      totalInDb: existingTeachers.size + results.length,
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { error: 'Failed to seed teachers', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  // If action=seed, run the seeding
  if (action === 'seed') {
    try {
      const existingTeachers = await getDocs(collection(db, 'teachers'));
      const existingIds = new Set(existingTeachers.docs.map(doc => doc.id));

      const results = [];
      for (const teacher of SEED_TEACHERS) {
        if (existingIds.has(teacher.id)) continue;

        const teacherData = {
          ...teacher,
          uid: teacher.id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        await setDoc(doc(db, 'teachers', teacher.id), teacherData);
        await setDoc(doc(db, 'instructors', teacher.id), teacherData);
        results.push({ id: teacher.id, name: teacher.name });
      }

      return NextResponse.json({
        success: true,
        message: `Added ${results.length} missing teachers`,
        added: results,
        totalNow: existingTeachers.size + results.length,
      });
    } catch (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  // If action=update, update all teachers with latest seed data (including photoURL)
  if (action === 'update') {
    try {
      const results = [];
      for (const teacher of SEED_TEACHERS) {
        const teacherData = {
          ...teacher,
          uid: teacher.id,
          updatedAt: serverTimestamp(),
        };

        await setDoc(doc(db, 'teachers', teacher.id), teacherData, { merge: true });
        await setDoc(doc(db, 'instructors', teacher.id), teacherData, { merge: true });
        results.push({ id: teacher.id, name: teacher.name, photoURL: teacher.photoURL });
      }

      return NextResponse.json({
        success: true,
        message: `Updated ${results.length} teachers with latest data`,
        updated: results,
      });
    } catch (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  // Default: just list teachers
  try {
    const snapshot = await getDocs(collection(db, 'teachers'));

    const teachers = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({
      success: true,
      count: teachers.length,
      teachers,
      hint: 'Add ?action=seed to add missing teachers, ?action=update to update all teachers with photos',
    });
  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch teachers', details: error.message },
      { status: 500 }
    );
  }
}
