import ScheduleClient from "./ScheduleClient";

function readParam(value, fallback = "") {
  if (Array.isArray(value)) {
    return value[0] ?? fallback;
  }
  return value ?? fallback;
}

export default function StudentBookingSchedulePage({ searchParams }) {
  const teacherId = readParam(searchParams?.teacherId);
  const classType = readParam(searchParams?.classType, "city");
  const gear = readParam(searchParams?.gear, "manual");
  const city = readParam(searchParams?.city);

  return <ScheduleClient teacherId={teacherId} classType={classType} gear={gear} city={city} />;
}
