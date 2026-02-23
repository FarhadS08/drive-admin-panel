import { NextResponse } from 'next/server';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Fixed platform commission added on top of teacher's base price (GEL)
const PLATFORM_COMMISSION = 5;

export const dynamic = 'force-dynamic';

// GET search results
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.toLowerCase().trim();
    const type = searchParams.get('type') || 'all'; // 'teachers', 'cities', 'all'

    if (!q || q.length < 2) {
      return NextResponse.json({
        success: true,
        results: [],
        message: 'Search query must be at least 2 characters',
      });
    }

    const results = {
      teachers: [],
      cities: [],
    };

    // Search teachers
    if (type === 'teachers' || type === 'all') {
      const usersSnapshot = await getDocs(collection(db, 'users'));

      usersSnapshot.docs.forEach((doc) => {
        const data = doc.data();

        // Only include teachers
        if (data.type !== 'teacher' && data.role !== 'teacher') return;

        // Only include approved teachers
        const approvalStatus = data.approvalStatus || (data.isApproved === true ? 'approved' : 'pending');
        if (approvalStatus !== 'approved') return;

        // Exclude resting teachers (isAvailable or isWorking explicitly false)
        if (data.isAvailable === false || data.isWorking === false) return;

        const name = (data.name || `${data.firstName || data.firstname || ''} ${data.lastName || data.lastname || ''}`.trim()).toLowerCase();
        const city = (data.city || data.City || '').toLowerCase();
        const car = (data.car || data.carType || data.carModel || '').toLowerCase();

        // Check if query matches name, city, or car
        if (name.includes(q) || city.includes(q) || car.includes(q)) {
          results.teachers.push({
            id: doc.id,
            type: 'teacher',
            name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
            city: data.city || data.City || 'არ არის მითითებული',
            car: data.car || data.carType || data.carModel,
            photoURL: data.photoURL,
            rating: data.rating || '5.0(0)',
            // parseFloat to prevent string concatenation ("45" + 5 = "455" bug)
            price: Math.min(parseFloat(data.price || data.cityPrice) || 40, 50) + PLATFORM_COMMISSION,
          });
        }
      });
    }

    // Get unique cities
    if (type === 'cities' || type === 'all') {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const citiesSet = new Set();

      usersSnapshot.docs.forEach((doc) => {
        const data = doc.data();
        if (data.type === 'teacher' || data.role === 'teacher') {
          // Only count active, approved teachers for city suggestions
          const approvalStatus = data.approvalStatus || (data.isApproved === true ? 'approved' : 'pending');
          if (approvalStatus !== 'approved') return;
          if (data.isAvailable === false || data.isWorking === false) return;

          const city = data.city || data.City;
          if (city && city.toLowerCase().includes(q)) {
            citiesSet.add(city);
          }
        }
      });

      results.cities = Array.from(citiesSet).map(city => ({
        type: 'city',
        name: city,
      }));
    }

    // Combine and limit results
    const combined = [
      ...results.teachers.slice(0, 10),
      ...results.cities.slice(0, 5),
    ];

    return NextResponse.json({
      success: true,
      query: q,
      count: combined.length,
      results: combined,
      breakdown: {
        teachers: results.teachers.length,
        cities: results.cities.length,
      },
    });
  } catch (error) {
    console.error('Error searching:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
