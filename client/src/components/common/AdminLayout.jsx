import { useState, useEffect, useRef } from "react";
import AdminSidebar from "../admin/AdminSidebar";
import Header from "./Header";
import Footer from "./Footer";
import PageTransition from "../ui/PageTransition";

function AdminLayout({ children }) {
  // Always starts collapsed (icon-only); hover expands it
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const enterTimer = useRef(null);
  const leaveTimer = useRef(null);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [children]);

  // Cleanup timers on unmount
  useEffect(() => () => {
    clearTimeout(enterTimer.current);
    clearTimeout(leaveTimer.current);
  }, []);

  /* Mouse enters the sidebar area — expand after small delay (150ms)
     so quick accidental passes don't trigger it.                   */
  const handleMouseEnter = () => {
    clearTimeout(leaveTimer.current);
    enterTimer.current = setTimeout(() => setCollapsed(false), 150);
  };

  /* Mouse leaves the sidebar area — collapse after short delay (250ms)
     so moving cursor into a sub-element doesn't flicker.           */
  const handleMouseLeave = () => {
    clearTimeout(enterTimer.current);
    leaveTimer.current = setTimeout(() => setCollapsed(true), 250);
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: "var(--bg-page)" }}>

      {/* ── Mobile overlay ───────────────────────────────────────────────── */}
      <div
        className={`fixed inset-0 bg-black/50 z-30 lg:hidden transition-opacity duration-300
          ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* ── Desktop sidebar — hover wrapper ──────────────────────────────── */}
      <div
        className="hidden lg:block h-full"
        style={{ cursor: "default" }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <AdminSidebar collapsed={collapsed} />
      </div>

      {/* ── Mobile sidebar — slide in ─────────────────────────────────────── */}
      <div
        className={`fixed inset-y-0 left-0 z-40 lg:hidden
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* On mobile sidebar is always expanded, tap backdrop to close */}
        <AdminSidebar collapsed={false} />
      </div>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Header onMenuToggle={() => setMobileOpen((v) => !v)} />

        <main className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: "var(--bg-page)" }}>
          <PageTransition>
            {children}
          </PageTransition>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default AdminLayout;
