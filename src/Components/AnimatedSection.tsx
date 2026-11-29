import React, { useEffect, useRef, useState } from "react";

type AnimatedSectionProps = React.HTMLAttributes<HTMLDivElement> & { delay?: number };

export default function AnimatedSection({ children, className = "", delay = 0, ...props }: AnimatedSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const rect = element.getBoundingClientRect();
    if (!window.IntersectionObserver || (rect.top < window.innerHeight && rect.bottom > 0)) {
      setIsVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setIsVisible(true); observer.unobserve(element); }
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${isVisible ? "visible" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }} {...props}>
      {children}
    </div>
  );
}
