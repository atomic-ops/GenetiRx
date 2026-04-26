import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Dna, Lock, User, Terminal, Loader2, Sun, Moon } from "lucide-react";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Clinician");
  const [isSignInMode, setIsSignInMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return document.documentElement.classList.contains("dark");
  });
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  const handleSignIn = (e) => {
    e.preventDefault();
    submitForm(true);
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    submitForm(false);
  };

  const toggleMode = (mode) => {
    setIsSignInMode(mode);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setRole("Clinician");
  };

  const submitForm = (isLogin) => {
    setError("");
    setIsLoading(true);

    if (!isLogin && password !== confirmPassword) {
      setError("Passcodes do not match");
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      const result = isLogin
        ? login(username, password)
        : signup(username, password, role);

      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.error || "Authentication failed");
        setIsLoading(false);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 font-sans">
      <div className="relative w-full max-w-4xl min-h-[700px] md:min-h-[600px] h-[700px] md:h-[600px] bg-gradient-to-br from-[#34d399] to-[#fde047] dark:from-transparent dark:to-transparent dark:bg-[#000105] rounded-3xl shadow-[0_0_60px_rgba(34,197,94,0.3)] dark:shadow-[0_0_60px_rgba(34,211,238,0.1)] overflow-hidden flex flex-col md:flex-row border border-green-400/30 dark:border-cyan-500/10">
        {/* Theme Toggle Button */}
        <button
          onClick={() => setIsDark(!isDark)}
          className="absolute top-4 right-4 z-50 p-3 rounded-full bg-slate-100/60 dark:bg-slate-900/40 border border-slate-300/40 dark:border-white/10 hover:bg-white dark:hover:bg-slate-900/80 transition-all shadow-md backdrop-blur-md"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-[#eac659]" />
          ) : (
            <Moon className="w-5 h-5 text-emerald-600" />
          )}
        </button>

        {/* Error banner (Absolute top) */}
        {error && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500/10 border border-red-500/50 text-red-400 px-6 py-2 rounded-full font-mono text-sm shadow-[0_0_10px_rgba(239,68,68,0.2)] backdrop-blur-md">
            {error}
          </div>
        )}

        {/* --- SIGN UP PANEL (Left underlying) --- */}
        <div
          className={`absolute top-0 left-0 w-full md:w-1/2 h-full flex items-center justify-center p-6 md:p-12 transition-all duration-700 ease-in-out ${isSignInMode ? "opacity-0 z-10 translate-y-[20%] md:translate-y-0 md:translate-x-[20%]" : "opacity-100 z-20 translate-y-0 md:translate-x-0"}`}
        >
          <form
            onSubmit={handleSignUp}
            className="w-full flex flex-col items-center"
          >
            <h2 className="text-2xl font-black text-white tracking-widest mb-2 uppercase drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] text-center">
              Sign Up
            </h2>
            <p className="text-green-100 dark:text-cyan-300 text-xs tracking-widest mb-8 font-mono text-center uppercase">
              Register a new provider account
            </p>

            <div className="w-full space-y-4 text-left">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-mono text-green-100 dark:text-cyan-400/80 mb-1 ml-1">
                  Medical ID
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-green-200 dark:text-cyan-400 group-hover:text-white dark:group-hover:text-cyan-300 transition-colors" />
                  <input
                    type="text"
                    placeholder="Username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full text-sm bg-black/60 border border-green-400/30 dark:border-cyan-500/10 rounded-xl py-3 pl-12 pr-4 text-[#ffffff] dark:text-white focus:outline-none focus:border-white dark:focus:border-cyan-500/50 transition-all placeholder:text-white-700/50 dark:placeholder:text-slate-700/80 shadow-inner"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-mono text-green-100 dark:text-cyan-400/80 mb-1 ml-1">
                  Biometric / Passcode
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-green-200 dark:text-cyan-400 group-hover:text-white dark:group-hover:text-cyan-300 transition-colors" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-sm bg-black/60 border border-green-400/30 dark:border-cyan-500/10 rounded-xl py-3 pl-12 pr-4 text-[#ffffff] dark:text-white font-mono focus:outline-none focus:border-white dark:focus:border-cyan-500/50 transition-all placeholder:text-white-700/50 dark:placeholder:text-slate-700/80 shadow-inner"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-mono text-green-100 dark:text-cyan-400/80 mb-1 ml-1">
                  Confirm Passcode
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-green-200 dark:text-cyan-400 group-hover:text-white dark:group-hover:text-cyan-300 transition-colors" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full text-sm bg-black/60 border border-green-400/30 dark:border-cyan-500/10 rounded-xl py-3 pl-12 pr-4 text-[#ffffff] dark:text-white font-mono focus:outline-none focus:border-white dark:focus:border-cyan-500/50 transition-all placeholder:text-white-700/50 dark:placeholder:text-slate-700/80 shadow-inner"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-mono text-green-100 dark:text-cyan-400/80 mb-1 ml-1">
                  Account Role
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-green-200 dark:text-cyan-400 group-hover:text-white dark:group-hover:text-cyan-300 transition-colors" />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full text-sm bg-black/60 border border-green-400/30 dark:border-cyan-500/10 rounded-xl py-3 pl-12 pr-4 text-[#ffffff] dark:text-white font-mono focus:outline-none focus:border-white dark:focus:border-cyan-500/50 transition-all shadow-inner appearance-none cursor-pointer"
                  >
                    <option
                      value="Clinician"
                      className="bg-black text-[#ffffff]"
                    >
                      Clinician
                    </option>
                    <option
                      value="Pharmacist"
                      className="bg-black text-[#ffffff]"
                    >
                      Pharmacist
                    </option>
                    <option value="Others" className="bg-black text-[#ffffff]">
                      Others
                    </option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-cyan-400">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                      <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-8 bg-white text-sm text-green-700 hover:bg-green-50 dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-600 dark:hover:from-blue-500 dark:hover:to-cyan-500 dark:text-white font-bold py-3 rounded-xl tracking-widest uppercase transition-all shadow-lg shadow-green-900/20 dark:shadow-[0_4px_25px_rgba(34,211,238,0.2)] dark:hover:shadow-[0_4px_30px_rgba(34,211,238,0.4)] disabled:opacity-50 active:scale-[0.98]"
            >
              {isLoading && !isSignInMode ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                </span>
              ) : (
                "Register"
              )}
            </button>
            <div className="mt-6 md:hidden text-center text-sm font-mono text-cyan-300">
              <button
                type="button"
                onClick={() => toggleMode(true)}
                className="hover:text-white underline underline-offset-4"
              >
                Sign In Instead
              </button>
            </div>
          </form>
        </div>

        {/* --- SIGN IN PANEL (Right underlying) --- */}
        <div
          className={`absolute top-0 right-0 w-full md:w-1/2 h-full flex items-center justify-center p-6 md:p-12 transition-all duration-700 ease-in-out ${isSignInMode ? "opacity-100 z-20 translate-y-0 md:translate-x-0" : "opacity-0 z-10 -translate-y-[20%] md:-translate-x-[20%]"}`}
        >
          <form
            onSubmit={handleSignIn}
            className="w-full flex flex-col items-center"
          >
            <h2 className="text-2xl font-black text-white tracking-widest mb-2 uppercase drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] text-center">
              Sign In
            </h2>
            <p className="text-green-100 dark:text-cyan-300 text-xs tracking-widest mb-8 font-mono text-center uppercase">
              Access your existing dashboard
            </p>

            <div className="w-full space-y-4 text-left">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-mono text-green-100 dark:text-cyan-500/80 mb-1 ml-1">
                  Medical ID
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-green-200 dark:text-cyan-500 group-hover:text-white dark:group-hover:text-cyan-300 transition-colors" />
                  <input
                    type="text"
                    placeholder="Username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full text-sm bg-black/60 border border-green-400/30 dark:border-cyan-500/10 rounded-xl py-3 pl-12 pr-4 text-[#ffffff] dark:text-white focus:outline-none focus:border-white dark:focus:border-cyan-500/50 transition-all placeholder:text-white-700/50 dark:placeholder:text-slate-700/80 shadow-inner"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-mono text-green-100 dark:text-cyan-500/80 mb-1 ml-1">
                  Biometric / Passcode
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-green-200 dark:text-cyan-500 group-hover:text-white dark:group-hover:text-cyan-300 transition-colors" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-sm bg-black/60 border border-green-400/30 dark:border-cyan-500/10 rounded-xl py-3 pl-12 pr-4 text-[#ffffff] dark:text-white font-mono focus:outline-none focus:border-white dark:focus:border-cyan-500/50 transition-all placeholder:text-white-700/50 dark:placeholder:text-slate-700/80 shadow-inner"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-8 bg-white text-sm text-green-700 hover:bg-green-50 dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-600 dark:hover:from-blue-500 dark:hover:to-cyan-500 dark:text-white font-bold py-3 rounded-xl tracking-widest uppercase transition-all shadow-lg shadow-green-900/20 dark:shadow-[0_4px_25px_rgba(34,211,238,0.2)] dark:hover:shadow-[0_4px_30px_rgba(34,211,238,0.4)] disabled:opacity-50 active:scale-[0.98]"
            >
              {isLoading && isSignInMode ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Authenticating...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
            <div className="mt-6 md:hidden text-center text-sm font-mono text-cyan-300">
              <button
                type="button"
                onClick={() => toggleMode(false)}
                className="hover:text-white underline underline-offset-4"
              >
                Create Account Instead
              </button>
            </div>
          </form>
        </div>

        {/* --- SLIDING OVERLAY (Desktop only) --- */}
        <div
          className={`hidden md:block absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-700 ease-in-out z-50 ${isSignInMode ? "-translate-x-full" : "translate-x-0"}`}
        >
          <div
            className={`bg-white dark:bg-gradient-to-br dark:from-[#1e088f] dark:via-[#9000a3] dark:to-[#1e088f] absolute left-[-100%] w-[200%] h-full transition-transform duration-700 ease-in-out text-white ${isSignInMode ? "translate-x-1/2" : "translate-x-0"}`}
          >
            {/* Shapes / Glows */}
            <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-green-300/30 dark:bg-blue-500/20 rounded-full blur-[80px]"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-emerald-300/30 dark:bg-cyan-500/20 rounded-full blur-[80px]"></div>

            {/* Overlay Left Content (Visible when signing in. Covering LEFT side. Asks User to Sign Up) */}
            <div
              className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center text-center px-12 transition-transform duration-700 ease-in-out ${isSignInMode ? "translate-x-0" : "-translate-x-[20%]"}`}
            >
              <div className="w-32 h-32 overflow-hidden flex items-center justify-center rounded-full bg-green-50 dark:bg-black/80 border-2 border-green-200 dark:border-blue-500/40 mb-6 shadow-xl shadow-green-200 dark:shadow-[0_0_20px_rgba(56,189,248,0.3)] animate-pulse shrink-0">
                <img
                  src="/logo.png"
                  alt="GenetiRx Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="text-3xl font-black mb-4 tracking-widest uppercase text-[#ffffff] dark:text-white drop-shadow-none dark:drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
                New Provider?
              </h2>
              <p className="text-[#ffffff] dark:text-blue-100/60 mb-8 font-mono leading-relaxed text-xs">
                Initialize your profile within the system to unlock advanced
                pharmacogenomic capabilities.
              </p>
              <button
                type="button"
                onClick={() => toggleMode(false)}
                className="px-10 py-3 text-sm rounded-full border border-green-600 hover:bg-green-50 text-green-700 dark:border-blue-500/50 dark:hover:bg-blue-500/10 dark:text-blue-400 font-bold tracking-widest uppercase transition-all shadow-md dark:shadow-[0_0_15px_rgba(56,189,248,0.1)_inset]"
              >
                Sign Up
              </button>
            </div>

            {/* Overlay Right Content (Visible when signing up. Covering RIGHT side. Asks User to Sign In) */}
            <div
              className={`absolute top-0 right-0 w-1/2 h-full flex flex-col items-center justify-center text-center px-12 transition-transform duration-700 ease-in-out ${isSignInMode ? "translate-x-[20%]" : "translate-x-0"}`}
            >
              <div className="w-32 h-32 overflow-hidden flex items-center justify-center rounded-full bg-green-50 dark:bg-black/80 border-2 border-green-200 dark:border-cyan-500/40 mb-6 shadow-xl shadow-green-200 dark:shadow-[0_0_20px_rgba(34,211,238,0.3)] shrink-0">
                <img
                  src="/logo.png"
                  alt="GenetiRx Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="text-3xl font-black mb-4 tracking-widest uppercase text-[#ffffff] dark:text-white drop-shadow-none dark:drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
                Welcome Back
              </h2>
              <p className="text-[#ffffff] dark:text-cyan-100/60 mb-10 font-mono leading-relaxed text-xs">
                To access the GenetiRx terminal, please authenticate with your
                established medical credentials.
              </p>
              <button
                type="button"
                onClick={() => toggleMode(true)}
                className="px-10 py-3 text-sm rounded-full border border-green-600 hover:bg-green-50 text-green-700 dark:border-cyan-500/50 dark:hover:bg-cyan-500/10 dark:text-cyan-400 font-bold tracking-widest uppercase transition-all shadow-md dark:shadow-[0_0_15px_rgba(34,211,238,0.1)_inset]"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
