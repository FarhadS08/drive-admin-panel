import { NextResponse } from 'next/server';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

// Fixed platform commission added on top of teacher's base price (GEL)
const PLATFORM_COMMISSION = 5;

export async function GET() {
  try {
    const allTeachers = [];

    // Fetch from 'users' collection where type is 'teacher'
    const usersSnapshot = await getDocs(collection(db, 'users'));
    usersSnapshot.docs.forEach((doc) => {
      const data = doc.data();
      // Check if user is a teacher (by type or role field)
      if (data.type === 'teacher' || data.role === 'teacher') {
        // Determine approval status from available fields
        const status = data.approvalStatus || (data.isApproved === true ? 'approved' : (data.status === 'pending' || data.isApproved === false ? 'pending' : 'approved'));
        // Only include approved and active teachers
        if (status === 'approved' && data.isAvailable !== false && data.isWorking !== false) {
          allTeachers.push({
            source: 'users',
            // Map user fields to teacher fields with proper fallbacks
            name: data.name || data.displayName || data.Name || `${data.firstName || data.firstname || ''} ${data.lastName || data.lastname || ''}`.trim(),
            firstName: data.firstName || data.firstname,
            lastName: data.lastName || data.lastname,
            phone: data.phone || data.phoneNumber || data.Phone,
            email: data.email || data.Email,
            city: data.city || data.City || 'არ არის მითითებული',
            photoURL: data.photoURL,
            car: data.car || data.carType || data.CarType || data.carModel || data.vehicleModel,
            carType: data.carType || data.car || data.CarType || data.carModel,
            gears: data.gears || ((['Both', 'ორივე'].includes(data.carType) || ['Both', 'ორივე'].includes(data.CarType)) ? ['manual', 'automatic'] : (['Automatic', 'ავტომატიკა'].includes(data.carType) || ['Automatic', 'ავტომატიკა'].includes(data.CarType)) ? ['automatic'] : ['manual']),
            classTypes: data.classTypes || (['both', 'ორივე'].includes(data.teachingType) || ['both', 'ორივე'].includes(data.TeachingType) ? ['city', 'training'] : ['city', 'ქალაქი'].includes(data.teachingType) || ['city', 'ქალაქი'].includes(data.TeachingType) ? ['city'] : ['field', 'მოედანი'].includes(data.teachingType) ? ['training'] : ['city', 'training']),
            lessonDuration: data.lessonDuration || data.LessonDuration || data.duration || 45,
            duration: data.duration || data.LessonDuration || data.lessonDuration || 45,
            rating: data.rating || '5.0(0)',
            about: data.about || data.bio || '',
            isApproved: data.isApproved !== false,
            isAvailable: data.isAvailable !== false,
            // Keep original data for any other fields
            ...data,
            // Canonical ID: always the Firestore document ID (used for all lookups)
            id: doc.id,
            uid: doc.id,
            // Student-facing price includes platform commission
            // parseFloat to prevent string concatenation ("45" + 5 = "455" bug)
            price: Math.min(parseFloat(data.price || data.CityPrice || data.cityPrice) || 40, 50) + PLATFORM_COMMISSION,
          });
        }
      }
    });

    if (allTeachers.length === 0) {
      return NextResponse.json({
        success: false,
        source: 'firebase',
        count: 0,
        teachers: [],
        message: 'No teachers found in Firebase.',
      });
    }

    return NextResponse.json({
      success: true,
      source: 'firebase',
      count: allTeachers.length,
      teachers: allTeachers,
    });
  } catch (error) {
    console.error('Error fetching teachers:', error.message);
    return NextResponse.json({
      success: false,
      source: 'firebase',
      count: 0,
      teachers: [],
      error: error.message,
    }, { status: 500 });
  }
}
