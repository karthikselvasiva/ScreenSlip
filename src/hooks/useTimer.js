import { useState, useRef, useCallback } from 'react';

/**
 * Precise recording timer hook with pause/resume.
 * @returns {Object}
 */
export function useTimer() {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(0);
  const accumulatedRef = useRef(0);

  const start = useCallback(() => {
    accumulatedRef.current = 0;
    startTimeRef.current = Date.now();
    setElapsed(0);
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const total = accumulatedRef.current + (now - startTimeRef.current);
      setElapsed(Math.floor(total / 1000));
    }, 200);
  }, []);

  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    accumulatedRef.current += Date.now() - startTimeRef.current;
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    startTimeRef.current = Date.now();
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const total = accumulatedRef.current + (now - startTimeRef.current);
      setElapsed(Math.floor(total / 1000));
    }, 200);
  }, []);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    // Calculate final duration from refs to avoid stale closure over `elapsed` state
    const finalElapsed = Math.floor(
      (accumulatedRef.current + (Date.now() - startTimeRef.current)) / 1000
    );
    setIsRunning(false);
    setElapsed(0);
    accumulatedRef.current = 0;
    startTimeRef.current = 0;
    return finalElapsed;
  }, []);

  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setElapsed(0);
    setIsRunning(false);
    accumulatedRef.current = 0;
  }, []);

  return { elapsed, isRunning, start, pause, resume, stop, reset };
}
