import React, { useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LogOut,
  Dna,
  LayoutDashboard,
  ClipboardList,
  Microscope,
  Activity,
  History,
  Mail,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return document.documentElement.classList.contains('dark');
  });

  React.useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, color: "cyan" },
    { path: "/nog", label: "NOG-ASCAR", icon: ClipboardList, color: "blue" },
    { path: "/genetirx", label: "GenetiRx", icon: Microscope, color: "purple" },
    { path: "/analysis", label: "PGx Analysis", icon: Activity, color: "cyan" },
    { path: "/history", label: "History", icon: History, color: "blue" },
    { path: "/contact", label: "Contact", icon: Mail, color: "purple" },
  ];

  const colorStyles = {
    cyan: {
      activeBorder: "border-cyan-400/80",
      activeBg: "bg-cyan-400/15 shadow-[0_0_15px_rgba(34,211,238,0.2)]",
      hoverBg: "hover:bg-cyan-400/10 hover:border-cyan-400/40",
      glow: "text-glow-cyan",
      text: "text-cyan-400",
    },
    purple: {
      activeBorder: "border-purple-400/80",
      activeBg: "bg-purple-400/15 shadow-[0_0_15px_rgba(192,132,252,0.2)]",
      hoverBg: "hover:bg-purple-400/10 hover:border-purple-400/40",
      glow: "text-glow-purple",
      text: "text-purple-400",
    },
    blue: {
      activeBorder: "border-blue-400/80",
      activeBg: "bg-blue-400/15 shadow-[0_0_15px_rgba(56,189,248,0.2)]",
      hoverBg: "hover:bg-blue-400/10 hover:border-blue-400/40",
      glow: "text-glow-blue",
      text: "text-blue-400",
    },
  };

  const sidebarLink = (link) => {
    const c = colorStyles[link.color];
    const active = isActive(link.path);
    return (
      <Link
        key={link.path}
        to={link.path}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 border ${
          active
            ? `${c.activeBorder} ${c.activeBg} text-white ${c.glow}`
            : `border-transparent text-slate-400 opacity-80 hover:opacity-100 ${c.hoverBg} hover:text-white`
        }`}
      >
        <link.icon className={`w-4 h-4 flex-shrink-0 ${active ? c.text : ""}`} />
        <span>{link.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex bg-[url('https://www.transparenttextures.com/patterns/cyber-dots.png')] bg-fixed">
      
      {/* Desktop Sidebar */}
      {user && (
        <aside className="hidden md:flex flex-col w-40 lg:w-44 fixed inset-y-0 left-0 z-40 bg-slate-900/90 backdrop-blur-2xl shadow-[4px_0_24px_rgba(0,0,0,0.3)]">
          {/* Logo */}
          <div className="p-3">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="h-11 w-11 overflow-hidden flex items-center justify-center rounded-full bg-slate-800 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.3)] shrink-0">
                <img
                  src="/logo.png"
                  alt="GenetiRx Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-lg font-black tracking-wider text-white [text-shadow:0_0_10px_rgba(255,255,255,0.4)]">
                Geneti<span className="text-white text-glow-cyan">Rx</span>
              </span>
            </Link>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 flex flex-col gap-1 px-3 py-3 overflow-y-auto">
            {navLinks.map((link) => sidebarLink(link))}
          </nav>

          {/* Theme & User */}
          <div className="px-3 py-3">
            <div className="bg-gradient-to-br from-neon-cyan/15 via-neon-blue/10 to-neon-purple/15 border border-neon-cyan/30 rounded-xl p-2 transition-all hover:border-neon-cyan/50 shadow-[0_0_15px_rgba(34,211,238,0.15)] hover:shadow-[0_0_25px_rgba(34,211,238,0.25)]">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0 px-2">
                  <div className="text-xs font-bold text-white uppercase tracking-widest truncate">{user.name || "User"}</div>
                  <div className="text-[10px] text-neon-blue font-medium uppercase tracking-widest mt-0.5 truncate">{user.role || "Clinician"}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center p-2 rounded-lg text-red-400 border border-transparent bg-red-500/5 hover:bg-red-500 hover:text-white transition-all duration-300 flex-shrink-0"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => setIsDark(!isDark)}
                className="w-full flex items-center justify-center gap-2 mt-2 p-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-800/60 border border-white/5 hover:bg-slate-800 hover:text-white transition-all duration-300"
              >
                {isDark ? <Sun className="w-3 h-3 text-yellow-400" /> : <Moon className="w-3 h-3 text-blue-400" />}
                {isDark ? "Light Mode" : "Dark Mode"}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Mobile Top Bar */}
      {user && (
        <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-slate-900/90 backdrop-blur-2xl border-b border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
          <div className="flex items-center justify-between h-14 px-4">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <div className="h-10 w-10 overflow-hidden flex items-center justify-center rounded-full bg-slate-800 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]">
                <img src="/logo.png" alt="GenetiRx Logo" className="w-full h-full object-cover" />
              </div>
              <span className="text-lg font-black tracking-wider text-white [text-shadow:0_0_10px_rgba(255,255,255,0.4)]">
                Geneti<span className="text-glow-cyan">Rx</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsDark(!isDark)}
                className="p-2 rounded-lg text-white border border-white/10 hover:bg-white/10 transition-colors"
              >
                {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-400" />}
              </button>
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-2 rounded-lg text-white border border-white/10 hover:bg-white/10 transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Mobile Sidebar Overlay */}
      {user && mobileOpen && (
        <>
          <div className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="md:hidden fixed inset-y-0 left-0 z-50 w-56 bg-slate-900/95 backdrop-blur-2xl shadow-[4px_0_24px_rgba(0,0,0,0.5)] animate-in slide-in-from-left duration-300">
            <div className="p-4 flex items-center justify-between">
              <Link to="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                <div className="h-11 w-11 overflow-hidden flex items-center justify-center rounded-full bg-slate-800 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]">
                  <img src="/logo.png" alt="GenetiRx Logo" className="w-full h-full object-cover" />
                </div>
                <span className="text-lg font-black tracking-wider text-white">
                  Geneti<span className="text-glow-cyan">Rx</span>
                </span>
              </Link>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 flex flex-col gap-1 px-3 py-3">
              {navLinks.map((link) => sidebarLink(link))}
            </nav>
            <div className="px-3 py-3">
              <div className="bg-gradient-to-br from-neon-cyan/15 via-neon-blue/10 to-neon-purple/15 border border-neon-cyan/30 rounded-xl p-2 transition-all hover:border-neon-cyan/50 shadow-[0_0_15px_rgba(34,211,238,0.15)] hover:shadow-[0_0_25px_rgba(34,211,238,0.25)]">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0 px-2">
                    <div className="text-xs font-bold text-white uppercase tracking-widest truncate">{user.name || "User"}</div>
                    <div className="text-[10px] text-neon-blue font-medium uppercase tracking-widest mt-0.5 truncate">{user.role || "Clinician"}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center p-2 rounded-lg text-red-400 border border-transparent bg-red-500/5 hover:bg-red-500 hover:text-white transition-all duration-300 flex-shrink-0"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={() => setIsDark(!isDark)}
                  className="w-full flex items-center justify-center gap-2 mt-2 p-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-800/60 border border-white/5 hover:bg-slate-800 hover:text-white transition-all duration-300"
                >
                  {isDark ? <Sun className="w-3 h-3 text-yellow-400" /> : <Moon className="w-3 h-3 text-blue-400" />}
                  {isDark ? "Light Mode" : "Dark Mode"}
                </button>
              </div>
            </div>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main className={`flex-1 min-h-screen ${user ? "md:ml-40 lg:ml-44" : ""}`}>
        <div className={`p-4 sm:p-6 lg:p-8 ${user ? "pt-[88px] sm:pt-[96px] md:pt-6 lg:pt-8" : ""}`}>
          <div className="max-w-[1400px] mx-auto h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
