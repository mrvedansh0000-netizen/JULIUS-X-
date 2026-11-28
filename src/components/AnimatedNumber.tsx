import { useEffect, useState } from 'react';
import { motion, useSpring } from 'motion/react';

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function AnimatedNumber({
  value,
  suffix = '',
  className = '',
  style,
}: AnimatedNumberProps) {
  const spring = useSpring(value, {
    stiffness: 260,
    damping: 26,
    mass: 0.6,
  });

  const [displayValue, setDisplayValue] = useState<number>(Math.round(value));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useEffect(() => {
    const unsubscribe = spring.on('change', (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return () => unsubscribe();
  }, [spring]);

  return (
    <motion.span
      key={Math.floor(value / 25)}
      initial={{ opacity: 0.85, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-block tabular-nums ${className}`}
      style={style}
    >
      {displayValue}
      {suffix}
    </motion.span>
  );
}
