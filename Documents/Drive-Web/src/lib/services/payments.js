import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  orderBy,
  addDoc,
} from 'firebase/firestore';
import { db } from '../firebase';

const COLLECTION = 'payments';

// Payment status enum
export const PaymentStatus = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

// Payment methods
export const PaymentMethod = {
  CARD: 'card',
  BOG: 'bog',
  TBC: 'tbc',
};

// Get payment by ID
export async function getPaymentById(paymentId) {
  const docRef = doc(db, COLLECTION, paymentId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// Get payments for a student
export async function getStudentPayments(studentId) {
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

// Get payments for a teacher
export async function getTeacherPayments(teacherId) {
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

// Create a payment record
export async function createPayment({
  studentId,
  teacherId,
  bookingId,
  amount,
  commission,
  teacherAmount,
  method,
  cardLastFour,
  status = PaymentStatus.PENDING,
}) {
  const paymentData = {
    studentId,
    teacherId,
    bookingId,
    amount, // Total amount paid by student
    commission, // Platform commission
    teacherAmount, // Amount that goes to teacher
    method,
    cardLastFour,
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, COLLECTION), paymentData);
  return { id: docRef.id, ...paymentData };
}

// Process payment (simulated)
export async function processPayment({
  studentId,
  teacherId,
  bookingId,
  amount,
  method,
  cardLastFour,
}) {
  // Calculate commission (e.g., 10%)
  const commissionRate = 0.10;
  const commission = amount * commissionRate;
  const teacherAmount = amount - commission;

  // Simulate payment processing
  // In production, this would integrate with a real payment gateway
  const isSuccess = method !== 'bog_fail'; // Simulated success/failure

  const payment = await createPayment({
    studentId,
    teacherId,
    bookingId,
    amount,
    commission,
    teacherAmount,
    method,
    cardLastFour,
    status: isSuccess ? PaymentStatus.COMPLETED : PaymentStatus.FAILED,
  });

  return {
    success: isSuccess,
    payment,
  };
}

// Get teacher's total earnings
export async function getTeacherEarnings(teacherId) {
  const payments = await getTeacherPayments(teacherId);

  const completed = payments.filter((p) => p.status === PaymentStatus.COMPLETED);
  const totalEarnings = completed.reduce((sum, p) => sum + (p.teacherAmount || 0), 0);

  return {
    totalEarnings,
    totalTransactions: completed.length,
    payments: completed,
  };
}

// Get earnings by time period
export async function getTeacherEarningsByPeriod(teacherId, startDate, endDate) {
  const payments = await getTeacherPayments(teacherId);

  const filtered = payments.filter((p) => {
    if (p.status !== PaymentStatus.COMPLETED) return false;
    const paymentDate = p.createdAt?.toDate?.() || new Date(p.createdAt);
    return paymentDate >= startDate && paymentDate <= endDate;
  });

  const totalEarnings = filtered.reduce((sum, p) => sum + (p.teacherAmount || 0), 0);

  return {
    totalEarnings,
    totalTransactions: filtered.length,
    payments: filtered,
  };
}
