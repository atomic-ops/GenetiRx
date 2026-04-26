import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Activity, Dna, FileText, ChevronRight, LayoutDashboard } from "lucide-react";

const Dashboard = () => {
  const { user } = useAuth();

  const modules = [
    {
      title: "Screening By NoG-ASCAR Score Module",
      description:
        "Assess patient risk and determine necessity for HLA-B*58:01 genetic testing prior to Allopurinol therapy by NoG-ASCAR Score.",
      path: "/nog",
      icon: Activity,
      color: "text-neon-blue",
      glowHover: "hover:glow-blue",
      bgHover: "hover:border-neon-blue/40 group-hover:bg-blue-950/30",
    },
    {
      title: "Screening By GenetiRx Module",
      description:
        "Assess patient risk and determine necessity for HLA-B*58:01 genetic testing prior to Allopurinol therapy by GenetiRx.",
      path: "/genetirx",
      icon: FileText,
      color: "text-neon-purple",
      glowHover: "hover:glow-purple",
      bgHover: "hover:border-neon-purple/40 group-hover:bg-purple-950/30",
    },
    {
      title: "Analysis Module",
      description:
        "Input HLA-B test results *58:01, evaluate SCARs risk, and generate personalized PGx recommendations.",
      path: "/analysis",
      icon: Dna,
      color: "text-neon-cyan",
      glowHover: "hover:glow-cyan",
      bgHover: "hover:border-neon-cyan/40 group-hover:bg-cyan-950/30",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center gap-4 mb-5">
        <div className="p-3 glass rounded-xl text-neon-cyan glow-cyan shadow-[0_0_30px_rgba(34,211,238,0.15)] transition-all duration-300">
          <LayoutDashboard className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-widest uppercase transition-colors">
            <span className="text-slate-400">Home</span>{" "}
            <span className="text-neon-cyan">page</span>
          </h1>
          <p className="text-sm font-mono mt-1 uppercase tracking-widest transition-colors text-neon-cyan">
            Central Dashboard & Module Navigation
          </p>
        </div>
      </div>

      {/* Welcome Section moved back to top */}
      <div className="glass p-6 sm:p-8 rounded-2xl relative overflow-hidden glow-cyan border border-cyan-500/10 bg-slate-950/80 shadow-[0_0_40px_rgba(34,211,238,0.12)] hover:border-cyan-400/30 transition-all duration-500">
        <div className="absolute -top-24 -right-24 opacity-5 pointer-events-none text-neon-cyan">
          <Dna className="w-96 h-96" />
        </div>

        <div className="relative z-10 ">
          <h1 className="text-3xl font-bold mb-3 drop-shadow-md flex items-center gap-4">
            <span>
              <span className="text-slate-400">Welcome,</span> <span className="text-neon-cyan">{user?.name}</span>
            </span>
          </h1>
          <p className="text-slate-200 max-w-2xl text-base mb-6 leading-relaxed">
            GenetiRx central node operational. Access PGx clinical screening by
            GenetiRx and NoG-ASCAR Score module and genomics analysis module.
          </p>
        </div>
      </div>

      {/* Core Modules Section */}
      <div>
        <div className="flex items-center gap-4 mb-8">
          <h2 className="text-2xl font-semibold text-white tracking-wide">
            Core Modules
          </h2>
          <div className="h-[2px] flex-1 bg-gradient-to-r from-blue-800/80 to-transparent"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          {modules.map((mod, idx) => (
            <Link
              key={idx}
              to={mod.path}
              className={`glass rounded-xl p-4 sm:p-5 flex flex-col h-full group transition-all duration-500 border border-slate-700/30 bg-slate-950/60 ${mod.glowHover} ${mod.bgHover} hover:shadow-2xl`}
            >
              <div
                className={`p-2.5 sm:p-3 rounded-lg bg-slate-950/60 inline-flex w-fit mb-4 border border-slate-600/80 group-hover:scale-110 group-hover:border-[currentColor] transition-all duration-300 ${mod.color}`}
              >
                <mod.icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className={`text-lg font-bold mb-2 ${mod.color} leading-tight`}>
                {mod.title}
              </h3>
              <p className="text-slate-300 flex-1 text-xs leading-relaxed mb-4">
                {mod.description}
              </p>

              <div
                className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest ${mod.color} group-hover:gap-3 transition-all mt-auto`}
              >
                Initialize <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
