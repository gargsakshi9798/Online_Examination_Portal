function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderTop: "1px solid var(--border)",
        color: "var(--text-muted)",
      }}
    >
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="WisdomQuantums" className="w-5 h-5 object-contain opacity-70" />
        <span>
          © {year}{" "}
          <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>WisdomQuantums Solution</span>
          . All rights reserved.
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400 inline-block animate-pulse"></span>
          All systems operational
        </span>
        <span style={{ color: "var(--border-strong)" }}>|</span>
        <span>v1.0.0</span>
      </div>
    </footer>
  );
}

export default Footer;
