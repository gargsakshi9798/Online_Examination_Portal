import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const location = useLocation();

  // Try both main element and window for scroll detection
  useEffect(() => {
    const main = document.querySelector("main");

    const handleScroll = () => {
      const scrollY = main ? main.scrollTop : window.scrollY;
      setVisible(scrollY > 250);
    };

    const target = main ?? window;
    target.addEventListener("scroll", handleScroll, { passive: true });
    return () => target.removeEventListener("scroll", handleScroll);
  }, [location.pathname]); // re-attach on route change

  // Hide when navigating to a new page
  useEffect(() => {
    setVisible(false);
  }, [location.pathname]);

  const scrollUp = () => {
    const main = document.querySelector("main");
    if (main) main.scrollTo({ top: 0, behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <button
      onClick={scrollUp}
      aria-label="Scroll to top"
      className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-300 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
      style={{ animation: "fadeUp 0.25s ease-out" }}
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
      </svg>
    </button>
  );
}
