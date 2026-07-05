"use client";

import { useEffect, useState } from "react";

function getTimeLeft(target: string) {
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function Countdown({ target }: { target: string }) {
  const [timeLeft, setTimeLeft] = useState<ReturnType<typeof getTimeLeft>>(
    () => getTimeLeft(target)
  );

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!timeLeft) {
    return (
      <p className="text-xl font-semibold text-secondary-foreground">
        Det är dags! 🏓
      </p>
    );
  }

  const units = [
    { label: "Dagar", value: timeLeft.days },
    { label: "Tim", value: timeLeft.hours },
    { label: "Min", value: timeLeft.minutes },
    { label: "Sek", value: timeLeft.seconds },
  ];

  return (
    <div className="flex gap-3.5">
      {units.map((u) => (
        <div
          key={u.label}
          className="min-w-[74px] rounded-lg border border-white/12 bg-black/20 px-4 py-3 text-center"
        >
          <div className="text-[28px] font-extrabold tabular-nums text-primary">
            {String(u.value).padStart(2, "0")}
          </div>
          <div className="mt-0.5 text-[10px] font-bold tracking-[1.5px] text-secondary-foreground/70 uppercase">
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}
