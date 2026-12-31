import { useEffect, useState } from "react";
import { profile } from "@/data";

const now = () =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: profile.timeZone }).format(new Date());

/** The current time in Dhaka, such as "8:45 PM" */
export const useDhakaTime = () => {
  const [time, setTime] = useState(now);
  useEffect(() => {
    const timer = window.setInterval(() => setTime(now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return time;
};
