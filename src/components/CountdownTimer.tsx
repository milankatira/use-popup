'use client'
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export function CountdownTimer() {
  const [time, setTime] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prevTime => {
        if (prevTime.seconds > 0) {
          return { ...prevTime, seconds: prevTime.seconds - 1 };
        } else if (prevTime.minutes > 0) {
          return { ...prevTime, minutes: prevTime.minutes - 1, seconds: 59 };
        } else if (prevTime.hours > 0) {
          return { hours: prevTime.hours - 1, minutes: 59, seconds: 59 };
        }
        return prevTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center justify-center gap-2">
      {Object.entries(time).map(([unit, value]) => (
        <div key={unit} className="text-center">
          <motion.div
            key={value}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="gradient-border"
          >
            <div className="px-3 py-2">
              <span className="text-xl font-bold gradient-text">{value.toString().padStart(2, '0')}</span>
            </div>
          </motion.div>
          <span className="text-xs mt-1 text-gray-600">{unit}</span>
        </div>
      ))}
    </div>
  );
}