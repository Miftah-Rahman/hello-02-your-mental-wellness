import { CSSProperties, ElementType, ReactNode } from "react";
import { useInView } from "@/hooks/useInView";

type Variant = "up" | "down" | "left" | "right" | "zoom" | "blur";

interface RevealProps {
  children: ReactNode;
  variant?: Variant;
  delay?: number; // ms
  duration?: number; // ms
  className?: string;
  as?: ElementType;
  threshold?: number;
  /** Above-the-fold content: animate on first paint with CSS instead of waiting for scroll/JS. */
  immediate?: boolean;
}

/** Fades/slides its children in the first time they scroll into view. */
const Reveal = ({ children, variant = "up", delay = 0, duration, className = "", as: Tag = "div", threshold = 0.12, immediate = false }: RevealProps) => {
  const [ref, inView] = useInView<HTMLElement>({ threshold, rootMargin: "0px 0px -40px 0px" });
  if (immediate) {
    const st: CSSProperties = { animationDelay: `${delay}ms` };
    if (duration) st.animationDuration = `${duration}ms`;
    return <Tag style={st} className={`enter enter-${variant} ${className}`}>{children}</Tag>;
  }
  const style: CSSProperties = { transitionDelay: `${delay}ms` };
  if (duration) style.transitionDuration = `${duration}ms`;
  return (
    <Tag ref={ref} style={style} className={`reveal reveal-${variant} ${inView ? "is-visible" : ""} ${className}`}>
      {children}
    </Tag>
  );
};

export default Reveal;
