import { useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Wraps page content with a smooth fade+slide-up entrance animation.
 * Replays on every route change by detecting useLocation().pathname.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const ref       = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.animation = "none";
    void el.offsetHeight; // force reflow
    el.style.animation  = "";
  }, [location.pathname]);

  return (
    <div
      ref={ref}
      style={{ animation: "pageEnter 0.3s cubic-bezier(0.16,1,0.3,1) both" }}
    >
      {children}
    </div>
  );
}
