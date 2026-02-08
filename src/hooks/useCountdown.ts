import { useState, useCallback, useRef } from 'react'

export function useCountdown(seconds = 3) {
  const [count, setCount] = useState<number | null>(null)
  const [isActive, setIsActive] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null)

  const start = useCallback((): Promise<void> => {
    return new Promise((resolve) => {
      setIsActive(true)
      setCount(seconds)
      let current = seconds

      intervalRef.current = setInterval(() => {
        current -= 1
        if (current <= 0) {
          clearInterval(intervalRef.current!)
          setCount(null)
          setIsActive(false)
          resolve()
        } else {
          setCount(current)
        }
      }, 1000)
    })
  }, [seconds])

  const cancel = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    setCount(null)
    setIsActive(false)
  }, [])

  return { count, isActive, start, cancel }
}
