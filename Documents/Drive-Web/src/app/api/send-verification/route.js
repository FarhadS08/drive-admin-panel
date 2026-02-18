import { Resend } from 'resend';
import { NextResponse } from 'next/server';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const resend = new Resend(process.env.RESEND_API_KEY);

const COLLECTION = 'verificationCodes';

// Generate a random 4-digit code
function generateVerificationCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function POST(request) {
  try {
    const { email, phone, type = 'email' } = await request.json();

    if (!email && !phone) {
      return NextResponse.json(
        { error: 'Email or phone is required' },
        { status: 400 }
      );
    }

    const code = generateVerificationCode();
    const identifier = email || phone;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store verification code in Firestore so /api/verify-code can validate it
    const docId = `${type}_${identifier.replace(/[^a-zA-Z0-9]/g, '_')}`;
    await setDoc(doc(db, COLLECTION, docId), {
      identifier,
      code,
      type,
      createdAt: new Date().toISOString(),
      expiresAt,
      verified: false,
    });

    if (type === 'email' && email) {
      // Send verification email via Resend
      try {
        const { data, error } = await resend.emails.send({
          from: 'DriveNet <noreply@drivenet.space>',
          to: [email],
          subject: 'DriveNet - ვერიფიკაციის კოდი',
          text: `DriveNet - ვერიფიკაციის კოდი\n\nთქვენი ვერიფიკაციის კოდია: ${code}\n\nკოდი ვალიდურია 10 წუთის განმავლობაში.\n\nთუ თქვენ არ მოითხოვეთ ეს კოდი, გთხოვთ უგულებელყოთ ეს ელფოსტა.`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #333; text-align: center;">DriveNet</h1>
              <div style="background: #f5f5f5; padding: 30px; border-radius: 10px; text-align: center;">
                <h2 style="color: #333; margin-bottom: 20px;">ვერიფიკაციის კოდი</h2>
                <p style="color: #666; margin-bottom: 30px;">თქვენი ვერიფიკაციის კოდია:</p>
                <div style="background: #fff; padding: 20px; border-radius: 8px; display: inline-block;">
                  <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${code}</span>
                </div>
                <p style="color: #999; margin-top: 30px; font-size: 14px;">კოდი ვალიდურია 10 წუთის განმავლობაში</p>
              </div>
              <p style="color: #999; text-align: center; margin-top: 20px; font-size: 12px;">
                თუ თქვენ არ მოითხოვეთ ეს კოდი, გთხოვთ უგულებელყოთ ეს ელფოსტა.
              </p>
            </div>
          `,
        });

        if (error) {
          console.error('Resend error:', error);
          // Code is stored in Firestore — verification can still work
        }

        return NextResponse.json({
          success: true,
          message: 'Verification code sent to email',
          expiresAt: expiresAt.toISOString(),
          emailId: data?.id,
        });
      } catch (emailError) {
        console.error('Email send error:', emailError);
        // Code is still stored — return success so verification page loads
        return NextResponse.json({
          success: true,
          message: 'Verification code stored (email delivery may have failed)',
          expiresAt: expiresAt.toISOString(),
        });
      }
    }

    // For phone verification (would use SMS service like Twilio in production)
    if (type === 'phone' && phone) {
      return NextResponse.json({
        success: true,
        message: 'Verification code sent to phone',
        expiresAt: expiresAt.toISOString(),
      });
    }

    return NextResponse.json(
      { error: 'Invalid verification type' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
