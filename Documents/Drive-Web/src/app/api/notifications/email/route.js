import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export const dynamic = 'force-dynamic';

const resend = new Resend(process.env.RESEND_API_KEY);

// Email templates
const templates = {
  booking_confirmation: (data) => ({
    subject: 'გაკვეთილი დაჯავშნილია - Drive Net',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
          .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; }
          .header { background: #2323b6; color: white; padding: 24px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { padding: 24px; }
          .booking-card { background: #f8f9fa; border-radius: 8px; padding: 16px; margin: 16px 0; }
          .booking-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .label { color: #666; }
          .value { font-weight: 600; color: #111; }
          .total { font-size: 20px; color: #2323b6; text-align: center; margin-top: 16px; }
          .footer { text-align: center; padding: 16px; color: #666; font-size: 12px; }
          .button { display: inline-block; background: #2323b6; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; margin-top: 16px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✓ გაკვეთილი დაჯავშნილია!</h1>
          </div>
          <div class="content">
            <p>გამარჯობა, ${data.studentName}!</p>
            <p>თქვენი გაკვეთილი წარმატებით დაიჯავშნა.</p>

            <div class="booking-card">
              <div class="booking-row">
                <span class="label">ინსტრუქტორი:</span>
                <span class="value">${data.teacherName}</span>
              </div>
              <div class="booking-row">
                <span class="label">თარიღი:</span>
                <span class="value">${data.date}</span>
              </div>
              <div class="booking-row">
                <span class="label">დრო:</span>
                <span class="value">${data.times.join(', ')}</span>
              </div>
              <div class="booking-row">
                <span class="label">ქალაქი:</span>
                <span class="value">${data.city}</span>
              </div>
              <div class="booking-row">
                <span class="label">გაკვეთილის ტიპი:</span>
                <span class="value">${data.classType === 'training' ? 'მოედანი' : 'ქალაქი'}</span>
              </div>
            </div>

            <p class="total">ჯამი: ${data.totalPrice} GEL</p>

            <center>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://drive-net.ge'}/student/plans" class="button">
                ჩემი გაკვეთილები
              </a>
            </center>
          </div>
          <div class="footer">
            <p>Drive Net - მართვის სკოლის პლატფორმა</p>
            <p>გაუქმების პოლიტიკა: გაკვეთილის გაუქმება შესაძლებელია 24 საათით ადრე თანხის სრული დაბრუნებით.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  booking_cancelled: (data) => ({
    subject: 'გაკვეთილი გაუქმდა - Drive Net',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
          .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; }
          .header { background: #dc2626; color: white; padding: 24px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { padding: 24px; }
          .booking-card { background: #f8f9fa; border-radius: 8px; padding: 16px; margin: 16px 0; }
          .refund-note { background: ${data.refundEligible ? '#dcfce7' : '#fef3c7'}; padding: 12px; border-radius: 8px; margin-top: 16px; }
          .footer { text-align: center; padding: 16px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>გაკვეთილი გაუქმდა</h1>
          </div>
          <div class="content">
            <p>გაკვეთილი გაუქმდა:</p>
            <div class="booking-card">
              <p><strong>თარიღი:</strong> ${data.date}</p>
              <p><strong>დრო:</strong> ${data.times.join(', ')}</p>
              <p><strong>გააუქმა:</strong> ${data.cancelledBy}</p>
            </div>
            <div class="refund-note">
              ${data.refundEligible
                ? '✓ თანხა დაბრუნდება 3-5 სამუშაო დღეში.'
                : '⚠ გაუქმება მოხდა 24 საათზე ნაკლები ვადით ადრე, თანხის დაბრუნება არ ხდება.'}
            </div>
          </div>
          <div class="footer">
            <p>Drive Net - მართვის სკოლის პლატფორმა</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  booking_reminder: (data) => ({
    subject: 'გაკვეთილის შეხსენება - Drive Net',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
          .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; }
          .header { background: #2323b6; color: white; padding: 24px; text-align: center; }
          .content { padding: 24px; }
          .booking-card { background: #e0e7ff; border-radius: 8px; padding: 16px; margin: 16px 0; text-align: center; }
          .time { font-size: 32px; font-weight: bold; color: #2323b6; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ შეხსენება</h1>
          </div>
          <div class="content">
            <p>გამარჯობა!</p>
            <p>შეგახსენებთ, რომ ხვალ გაქვთ გაკვეთილი:</p>
            <div class="booking-card">
              <p class="time">${data.times[0]}</p>
              <p><strong>${data.teacherName}</strong></p>
              <p>${data.date} · ${data.city}</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  }),
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, to, data } = body;

    if (!type || !to || !data) {
      return NextResponse.json(
        { success: false, error: 'type, to, and data are required' },
        { status: 400 }
      );
    }

    const template = templates[type];
    if (!template) {
      return NextResponse.json(
        { success: false, error: `Unknown email type: ${type}` },
        { status: 400 }
      );
    }

    const emailContent = template(data);

    // Send email via Resend
    const result = await resend.emails.send({
      from: 'Drive Net <noreply@drive-net.ge>',
      to: to,
      subject: emailContent.subject,
      html: emailContent.html,
    });

    return NextResponse.json({
      success: true,
      messageId: result.id,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
