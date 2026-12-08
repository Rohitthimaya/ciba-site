import { eventEnd, eventStart } from "@/lib/generatorEvents";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatTime(date) {
  const hour = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "a.m." : "p.m."}`;
}

/** Kamloops date and time, using the same clock as the Generator calendar. */
export function formatEventWhen(event) {
  const start = eventStart(event);
  const date = `${WEEKDAYS[start.getDay()]}, ${MONTHS[start.getMonth()]} ${start.getDate()}, ${start.getFullYear()}`;
  if (event.allDay) return date;
  return `${date}, ${formatTime(start)}–${formatTime(eventEnd(event))}`;
}
