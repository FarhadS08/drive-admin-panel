import PaymentClient from "./PaymentClient";

function readParam(value, fallback = "") {
  if (Array.isArray(value)) {
    return value[0] ?? fallback;
  }
  return value ?? fallback;
}

export default function StudentPaymentPage({ searchParams }) {
  const teacherId = readParam(searchParams?.teacherId);
  const slots = readParam(searchParams?.slots);
  const date = readParam(searchParams?.date) || readParam(searchParams?.day);
  const classType = readParam(searchParams?.classType, "city");
  const gear = readParam(searchParams?.gear, "manual");
  const city = readParam(searchParams?.city);
  const bookings = readParam(searchParams?.bookings);

  return (
    <PaymentClient
      teacherId={teacherId}
      slots={slots}
      date={date}
      classType={classType}
      gear={gear}
      city={city}
      bookings={bookings}
    />
  );
}
