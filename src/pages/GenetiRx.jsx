import React, { useState } from "react";
import {
  FileText,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  RefreshCw,
  Info,
  Printer,
  Loader2,
} from "lucide-react";
import { saveRecord } from "../utils/historyManager";

const GenetiRx = () => {
  const [formData, setFormData] = useState({
    ageOver65: false,
    ckdStage35: false,
    highDose: false,
    diureticUse: false,
    hypersensitivityHistory: false,
  });
  const [result, setResult] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const handleToggle = (key) => {
    setFormData((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const calculateRisk = () => {
    setIsEvaluating(true);

    setTimeout(() => {
      let score = 0;
      if (formData.ageOver65) score += 1;
      if (formData.ckdStage35) score += 2;
      if (formData.highDose) score += 1;
      if (formData.diureticUse) score += 1;
      if (formData.hypersensitivityHistory) score += 1;

      let riskLevel = "";
      let recommendation = "";
      let color = "";
      let bg = "";
      let border = "";
      let icon = null;

      // Logic: Critical Risk Pattern
      const isCritical = formData.ckdStage35 && formData.highDose;

      if (isCritical || score >= 3) {
        riskLevel = "HIGH CLINICAL RISK";
        recommendation = "HLA-B*58:01 Testing MANDATORY";
        color = "text-red-400";
        bg = "bg-red-500/10";
        border = "border-red-500/30";
        icon = ShieldAlert;
      } else if (score >= 2) {
        riskLevel = "MODERATE CLINICAL RISK";
        recommendation = "HLA-B*58:01 Testing RECOMMENDED";
        color = "text-yellow-400";
        bg = "bg-yellow-500/10";
        border = "border-yellow-500/30";
        icon = AlertTriangle;
      } else {
        riskLevel = "LOW CLINICAL RISK";
        recommendation = "Standard Protocol - Testing Optional";
        color = "text-green-400";
        bg = "bg-green-500/10";
        border = "border-green-500/30";
        icon = CheckCircle2;
      }

      const resultObj = {
        score,
        riskLevel,
        recommendation,
        isCritical,
        color,
        bg,
        border,
        icon,
      };

      setResult(resultObj);
      setIsEvaluating(false);

      // Save to history
      saveRecord("GenetiRx Module", formData, {
        score,
        riskLevel,
        recommendation,
      });
    }, 800);
  };

  const renderQuestion = (q) => (
    <label
      key={q.id}
      className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group ${
        formData[q.id]
          ? "bg-blue-500/10 border-blue-500/40 shadow-[inset_0_0_20px_rgba(56,189,248,0.05)]"
          : "bg-white/40 border-slate-700/50 hover:border-blue-500/30"
      }`}
    >
      <div className="flex-1">
        <div
          className={`font-mono text-sm uppercase tracking-wide font-bold transition-colors ${formData[q.id] ? "text-slate-400" : "text-[#ffffff] group-hover:text-slate-200"}`}
        >
          {q.label}
        </div>
      </div>
      <div
        className={`w-12 h-6 rounded-full relative transition-all duration-300 ${formData[q.id] ? "bg-neon-purple" : "bg-slate-800"}`}
      >
        <div
          className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${formData[q.id] ? "left-7 shadow-lg" : "left-1"}`}
        ></div>
      </div>
      <input
        type="checkbox"
        className="hidden"
        checked={formData[q.id]}
        onChange={() => handleToggle(q.id)}
      />
    </label>
  );

  const demographicQuestions = [
    { id: "ageOver65", label: "Age ≥ 65 Years" },
    { id: "hypersensitivityHistory", label: "History of Drug Hypersensitivity" },
  ];
  const laboratoryQuestions = [
    { id: "ckdStage35", label: "CKD Stage 3-5 (eGFR < 60)" },
  ];
  const medicationQuestions = [
    { id: "highDose", label: "Initial Dose ≥ 100mg/day" },
    { id: "diureticUse", label: "Concomitant Diuretic Use" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-in fade-in zoom-in-95 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-4">
          <div className="p-3 glass rounded-xl text-neon-purple glow-purple">
            <ClipboardCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-widest uppercase">
              <span className="text-slate-400">GenetiRx</span>{" "}
              <span className="text-neon-purple">Module</span>
            </h1>
            <p className="text-sm font-mono mt-1 uppercase tracking-widest transition-colors text-neon-purple">
              Assessment of the Necessity for HLA-B*58:01 testyping
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-5 space-y-3">
          <div className="glass p-5 rounded-2xl border border-blue-500/10 bg-slate-950/80 shadow-2xl glow-purple">
            <h2 className="text-lg font-bold mb-4 text-white flex items-center gap-3 tracking-widest uppercase border-b border-white/5 pb-3">
              <span className="w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_10px_rgba(56,189,248,1)]"></span>
              Risk Factor Assessment
            </h2>

            <div className="space-y-5">
              {/* Demographic Data */}
              <div className="p-5 bg-slate-950/60 border border-neon-purple/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-purple/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(192,132,252,0.07)] group">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-purple/50 group-hover:bg-neon-purple transition-colors duration-300"></div>
                
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_8px_rgba(192,132,252,0.8)]"></span>
                  Demographic Data
                </h3>
                
                <div className="space-y-3 pt-1">
                  {demographicQuestions.map(renderQuestion)}
                </div>
              </div>

              {/* Laboratory Data */}
              <div className="p-5 bg-slate-950/60 border border-neon-purple/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-purple/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(192,132,252,0.07)] group">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-purple/50 group-hover:bg-neon-purple transition-colors duration-300"></div>
                
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_8px_rgba(192,132,252,0.8)]"></span>
                  Laboratory Data
                </h3>
                
                <div className="space-y-3 pt-1">
                  {laboratoryQuestions.map(renderQuestion)}
                </div>
              </div>

              {/* Medication Data */}
              <div className="p-5 bg-slate-950/60 border border-neon-purple/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-purple/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(192,132,252,0.07)] group">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-purple/50 group-hover:bg-neon-purple transition-colors duration-300"></div>
                
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_8px_rgba(192,132,252,0.8)]"></span>
                  Medication Data
                </h3>
                
                <div className="space-y-3 pt-1">
                  {medicationQuestions.map(renderQuestion)}
                </div>
              </div>
            </div>

            <button
              onClick={calculateRisk}
              disabled={isEvaluating}
              className="w-full mt-5 py-3 bg-neon-purple text-slate-950 font-black tracking-widest uppercase rounded shadow-[0_0_20px_rgba(56,189,248,0.3)] hover:bg-blue-400 hover:shadow-[0_0_30px_rgba(56,189,248,0.5)] transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-wait"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Evaluating...
                </>
              ) : (
                "Execute Risk Analysis"
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Results or Standby */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="flex flex-col h-full space-y-3 animate-in slide-in-from-right-8 duration-500">
              <div
                className={`glass p-6 rounded-2xl border ${result.border} ${result.bg} shadow-2xl relative overflow-hidden backdrop-blur-xl flex-1 glow-purple`}
              >
                {/* Background Icon */}
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                  <result.icon className={`w-64 h-64 ${result.color}`} />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/20">
                    <div>
                      <h2 className="text-sm text-purple-400/80 uppercase tracking-widest font-mono mb-2">
                        Clinical Analysis Conclusion
                      </h2>
                      <div
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border ${result.border} ${result.bg} ${result.color} font-black text-xl tracking-wider uppercase shadow-lg`}
                      >
                        {result.score >= 2
                          ? "Testing Required"
                          : "Testing Non-Required"}
                      </div>
                    </div>
                    <result.icon
                      className={`w-12 h-12 ${result.color}`}
                    />
                  </div>

                  <div className="space-y-4">
                    <div
                      className="p-4 bg-slate-950/80 rounded border border-white/20 border-l-4"
                      style={{
                        borderLeftColor:
                          result.isCritical || result.score >= 3
                            ? "#f87171"
                            : result.score >= 2
                              ? "#fbbf24"
                              : "#4ade80",
                      }}
                    >
                      <div
                        className={`text-xl font-bold ${result.color} mb-3 uppercase tracking-wide`}
                      >
                        {result.recommendation}
                      </div>
                      <div className="text-slate-200 leading-relaxed font-mono text-sm">
                        {result.score >= 3 || result.isCritical ? (
                          <p>
                            Critical risk factors identified. Genomic
                            confirmation of{" "}
                            <span className="text-white font-bold">
                              HLA-B*58:01
                            </span>{" "}
                            status is required. Consider Febuxostat or
                            conservative alternative therapy.
                          </p>
                        ) : result.score >= 2 ? (
                          <p>
                            Moderate clinical indicators present. Testing
                            recommended. If unavailable, initialize Allopurinol
                            at ≤ 100mg/day with extensive monitoring.
                          </p>
                        ) : (
                          <p>
                            Standard risk profile. Proceed with standard
                            Allopurinol titration protocols. Maintain vigilance
                            for cutaneous symptoms.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 bg-slate-950/60 rounded border border-slate-700/50">
                        <div className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-1">
                          Risk Score
                        </div>
                        <div
                          className={`text-2xl font-black ${result.color} font-mono`}
                        >
                          {result.score} / 5
                        </div>
                      </div>
                      <div className="p-4 bg-slate-950/60 rounded border border-slate-700/50">
                        <div className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-1">
                          Protocol Status
                        </div>
                        <div className="text-sm text-white font-mono uppercase">
                          Version 1.2 Active
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex justify-end items-center">
                      <button
                        onClick={() => window.print()}
                        className="no-print p-3 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all shadow-xl border border-white/5"
                        title="Export Clinical Report"
                      >
                        <Printer className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center h-full text-slate-400 border border-blue-500/20 glow-purple min-h-[400px] shadow-[0_0_30px_rgba(56,189,248,0.12)] hover:border-blue-400/40 transition-all duration-300">
              <div className="relative">
                <ClipboardCheck className="w-32 h-32 mb-8 opacity-10" />
              </div>
              <p className="text-center text-sm uppercase tracking-[0.3em] font-mono text-neon-blue/40">
                Assessment Idle
              </p>
              <div className="w-16 h-[2px] bg-neon-purple/20 my-6"></div>
              <p className="text-center text-sm max-w-sm font-mono opacity-60 leading-relaxed">
                Select patient risk indicators on the left to evaluate clinical
                necessity for HLA-B*58:01 genotyping.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenetiRx;
