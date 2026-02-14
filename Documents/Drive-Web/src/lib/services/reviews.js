import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  orderBy,
  addDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { updateTeacherRating } from './teachers';

const COLLECTION = 'reviews';

// Get review by ID
export async function getReviewById(reviewId) {
  const docRef = doc(db, COLLECTION, reviewId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// Get reviews for a teacher
export async function getTeacherReviews(teacherId) {
  const q = query(
    collection(db, COLLECTION),
    where('teacherId', '==', teacherId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get reviews by a student
export async function getStudentReviews(studentId) {
  const q = query(
    collection(db, COLLECTION),
    where('studentId', '==', studentId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Check if student already reviewed a booking
export async function hasReviewedBooking(studentId, bookingId) {
  const q = query(
    collection(db, COLLECTION),
    where('studentId', '==', studentId),
    where('bookingId', '==', bookingId)
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}

// Create a review
export async function createReview({
  studentId,
  studentName,
  teacherId,
  bookingId,
  rating,
  comment,
}) {
  // Check if already reviewed
  const alreadyReviewed = await hasReviewedBooking(studentId, bookingId);
  if (alreadyReviewed) {
    throw new Error('You have already reviewed this lesson');
  }

  const reviewData = {
    studentId,
    studentName,
    teacherId,
    bookingId,
    rating, // 1-5
    comment,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, COLLECTION), reviewData);

  // Update teacher's average rating
  await recalculateTeacherRating(teacherId);

  return { id: docRef.id, ...reviewData };
}

// Update a review
export async function updateReview(reviewId, { rating, comment }) {
  const review = await getReviewById(reviewId);
  if (!review) throw new Error('Review not found');

  const docRef = doc(db, COLLECTION, reviewId);
  await updateDoc(docRef, {
    rating,
    comment,
    updatedAt: serverTimestamp(),
  });

  // Recalculate teacher rating
  await recalculateTeacherRating(review.teacherId);

  return { id: reviewId, ...review, rating, comment };
}

// Delete a review
export async function deleteReview(reviewId) {
  const review = await getReviewById(reviewId);
  if (!review) throw new Error('Review not found');

  const docRef = doc(db, COLLECTION, reviewId);
  await deleteDoc(docRef);

  // Recalculate teacher rating
  await recalculateTeacherRating(review.teacherId);
}

// Recalculate and update teacher's average rating
export async function recalculateTeacherRating(teacherId) {
  const reviews = await getTeacherReviews(teacherId);

  if (reviews.length === 0) {
    await updateTeacherRating(teacherId, 5.0, 0);
    return;
  }

  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = totalRating / reviews.length;

  await updateTeacherRating(teacherId, averageRating, reviews.length);
}

// Get average rating for a teacher
export async function getTeacherAverageRating(teacherId) {
  const reviews = await getTeacherReviews(teacherId);

  if (reviews.length === 0) {
    return { average: 5.0, count: 0 };
  }

  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const average = totalRating / reviews.length;

  return { average, count: reviews.length };
}
