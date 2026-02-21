import { NextResponse } from 'next/server';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Fixed platform commission added on top of teacher's base price (GEL)
const PLATFORM_COMMISSION = 5;

export async function GET(request, { params }) {
  const { id } = params;

  if (!id) {
    return NextResponse.json({ success: false, error: 'Teacher ID required' }, { status: 400 });
  }

  try {
    // 1. Try 'users' collection by document ID
    const userDocRef = doc(db, 'users', id);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      const data = userDocSnap.data();
      if (data.type === 'teacher' || data.role === 'teacher') {
        return NextResponse.json({
          success: true,
          source: 'users',
          teacher: mapUserToTeacher(userDocSnap.id, data),
        });
      }
    }

    // 2. Try 'users' collection by uid field
    const userQuery = query(collection(db, 'users'), where('uid', '==', id));
    const userQuerySnap = await getDocs(userQuery);

    if (!userQuerySnap.empty) {
      const userDoc = userQuerySnap.docs[0];
      const data = userDoc.data();
      if (data.type === 'teacher' || data.role === 'teacher') {
        return NextResponse.json({
          success: true,
          source: 'users',
          teacher: mapUserToTeacher(userDoc.id, data),
        });
      }
    }

    // 3. Try 'users' collection by personalId field
    const personalIdQuery = query(collection(db, 'users'), where('personalId', '==', id));
    const personalIdQuerySnap = await getDocs(personalIdQuery);

    if (!personalIdQuerySnap.empty) {
      const userDoc = personalIdQuerySnap.docs[0];
      const data = userDoc.data();
      if (data.type === 'teacher' || data.role === 'teacher') {
        return NextResponse.json({
          success: true,
          source: 'users',
          teacher: mapUserToTeacher(userDoc.id, data),
        });
      }
    }

    return NextResponse.json({ success: false, error: 'Teacher not found' }, { status: 404 });
  } catch (error) {
    console.error('Error fetching teacher:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Helper function to map user data to teacher format
// IMPORTANT: Always use docId (Firestore document ID) as the canonical 'id'.
// The doc ID is what Firestore uses for lookups (doc(db, 'users', id)),
// so it MUST be the ID we pass around for bookings, slots, etc.
function mapUserToTeacher(docId, data) {
  if (data.uid && data.uid !== docId) {
    console.warn(`Teacher ID mismatch: doc.id="${docId}" vs data.uid="${data.uid}". Using doc.id.`);
  }
  return {
    name: data.name || data.displayName || data.Name || `${data.firstName || data.firstname || ''} ${data.lastName || data.lastname || ''}`.trim(),
    firstName: data.firstName || data.firstname,
    lastName: data.lastName || data.lastname,
    phone: data.phone || data.phoneNumber || data.Phone,
    email: data.email || data.Email,
    city: data.city || data.City || 'არ არის მითითებული',
    photoURL: data.photoURL,
    car: data.car || data.carType || data.CarType || data.carModel || data.vehicleModel,
    carType: data.carType || data.car || data.CarType || data.carModel,
    gears: data.gears || (data.CarType === 'Both' || data.carType === 'Both' ? ['manual', 'automatic'] : data.CarType === 'Automatic' || data.carType === 'Automatic' ? ['automatic'] : ['manual']),
    classTypes: data.classTypes || (data.teachingType === 'both' || data.TeachingType === 'ორივე' ? ['city', 'training'] : data.teachingType === 'city' || data.TeachingType === 'ქალაქი' ? ['city'] : ['city']),
    lessonDuration: data.lessonDuration || data.LessonDuration || data.duration || 45,
    duration: data.duration || data.LessonDuration || data.lessonDuration || 45,
    rating: data.rating || '5.0(0)',
    about: data.about || data.bio || '',
    isApproved: data.isApproved !== false,
    isAvailable: data.isAvailable !== false,
    // Keep original data for any other fields
    ...data,
    // Canonical ID: always the Firestore document ID
    id: docId,
    uid: docId,
    // Student-facing price includes platform commission
    // parseFloat to prevent string concatenation ("45" + 5 = "455" bug)
    price: Math.min(parseFloat(data.price || data.CityPrice || data.cityPrice) || 40, 50) + PLATFORM_COMMISSION,
  };
}
