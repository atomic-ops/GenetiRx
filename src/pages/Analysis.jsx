import React, { useState } from "react";
import {
  Dna,
  Plus,
  Trash2,
  AlertOctagon,
  CheckCircle,
  FileText,
  Loader2,
  ChevronDown,
  Check,
  Pill,
} from "lucide-react";
import { saveRecord } from "../utils/historyManager";

const Analysis = () => {
  const [formData, setFormData] = useState({
    allele1: "",
    allele2: "",
    sex: "",
    age: "",
    serumCreatinine: "",
    egfr: "",
    concomitantMeds: [],
  });
  const medOptions = [
    "Azathioprine / 6-Mercaptopurine",
    "Thiazide Diuretics (e.g., HCTZ)",
    "ACE Inhibitors (e.g., Enalapril)",
    "Amoxicillin / Ampicillin",
    "Warfarin (Coumadin)",
    "Theophylline",
    "Cyclosporine",
    "Pegloticase",
    "Aluminum Hydroxide (Antacids)",
  ];
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const val = name.startsWith("allele") ? value.toUpperCase() : value;

    setFormData((prev) => {
      const newData = { ...prev, [name]: val };

      // Auto-calculate MDRD eGFR whenever dependencies change
      if (name === "sex" || name === "age" || name === "serumCreatinine") {
        if (newData.sex && newData.age && newData.serumCreatinine) {
          const scr = parseFloat(newData.serumCreatinine);
          const age = parseInt(newData.age);
          if (scr > 0 && age > 0) {
            let calcEgfr = 175 * Math.pow(scr, -1.154) * Math.pow(age, -0.203);
            if (newData.sex === "female") {
              calcEgfr = calcEgfr * 0.742;
            }
            newData.egfr = calcEgfr.toFixed(2);
          }
        }
      }
      return newData;
    });
  };
  const toggleMed = (med) => {
    setFormData((prev) => {
      const current = prev.concomitantMeds || [];
      const updated = current.includes(med)
        ? current.filter((m) => m !== med)
        : [...current, med];
      return { ...prev, concomitantMeds: updated };
    });
  };

  const handleAnalysis = (e) => {
    e.preventDefault();
    setIsAnalyzing(true);

    setTimeout(() => {
      const a1 = formData.allele1.trim();
      const a2 = formData.allele2.trim();

      // Check for *58:01 presence
      const isPositive = a1.includes("58:01") || a2.includes("58:01");

      // Drug-Drug Interaction (DDI) Logic
      const alerts = [];
      const meds = formData.concomitantMeds || [];

      if (meds.some((m) => m.includes("Azathioprine"))) {
        alerts.push({
          drug: "Azathioprine / 6-Mercaptopurine",
          severity: "MAJOR",
          message:
            "CRITICAL (US FDA): Allopurinol strongly inhibits xanthine oxidase, leading to toxic levels of 6-MP. FDA MANDATES reducing the dose of Azathioprine/6-MP to 25% to 33% of the usual dose. High risk of severe, potentially fatal bone marrow suppression.",
        });
      }

      if (meds.some((m) => m.includes("Pegloticase"))) {
        alerts.push({
          drug: "Pegloticase",
          severity: "MAJOR",
          message:
            "CONTRAINDICATED (US FDA): Concurrent use with oral urate-lowering therapies like allopurinol is contraindicated, as it may blunt the pegloticase effect and mask the rise in serum uric acid indicating pegloticase antibodies.",
        });
      }

      if (meds.some((m) => m.includes("Warfarin"))) {
        alerts.push({
          drug: "Warfarin (Coumadin)",
          severity: "MAJOR",
          message:
            "MODERATE/MAJOR (US FDA): Allopurinol may prolong the half-life of coumarin anticoagulants. Monitor prothrombin time (INR) frequently and adjust dosage to prevent bleeding.",
        });
      }

      if (meds.some((m) => m.includes("Thiazide Diuretics"))) {
        alerts.push({
          drug: "Thiazide Diuretics",
          severity: "MAJOR",
          message:
            "WARNING (TRA & US FDA): Concomitant use increases the risk of Allopurinol Hypersensitivity Syndrome (AHS) and SCARs, especially in patients with impaired renal function. Use with extreme caution.",
        });
      }

      if (meds.some((m) => m.includes("ACE Inhibitors"))) {
        alerts.push({
          drug: "ACE Inhibitors",
          severity: "MODERATE",
          message:
            "WARNING (TRA & US FDA): Potential increased risk of hypersensitivity reactions and Stevens-Johnson syndrome, particularly in patients with renal impairment. Monitor for skin rash or constitutional symptoms.",
        });
      }

      if (meds.some((m) => m.includes("Amoxicillin"))) {
        alerts.push({
          drug: "Amoxicillin / Ampicillin",
          severity: "MODERATE",
          message:
            "WARNING (US FDA): Significantly increased incidence of skin rash (maculopapular eruption) has been reported in patients receiving these antibiotics concomitantly with allopurinol.",
        });
      }

      if (meds.some((m) => m.includes("Theophylline"))) {
        alerts.push({
          drug: "Theophylline",
          severity: "MODERATE",
          message:
            "WARNING (US FDA): Allopurinol (≥600 mg/day) may decrease theophylline clearance, increasing serum levels and toxicity risk. Monitor theophylline levels.",
        });
      }

      if (meds.some((m) => m.includes("Cyclosporine"))) {
        alerts.push({
          drug: "Cyclosporine",
          severity: "MODERATE",
          message:
            "WARNING (US FDA): Allopurinol may increase serum cyclosporine concentrations. Monitor cyclosporine levels frequently and adjust dose as necessary.",
        });
      }

      if (meds.some((m) => m.includes("Antacids"))) {
        alerts.push({
          drug: "Aluminum Hydroxide (Antacids)",
          severity: "NOTE",
          message:
            "NOTE (US FDA): Aluminum hydroxide may decrease the absorption of allopurinol. It is recommended to separate administration times by at least 3 hours.",
        });
      }

      let resObj;
      if (isPositive) {
        resObj = {
          status: "POSITIVE",
          riskLevel: "HIGH RISK (SCARs)",
          recommendation: "CONTRAINDICATED: Do Not Prescribe Allopurinol",
          details:
            "Genomic assay confirms presence of the HLA-B*58:01 allele in the patient's genotype. This confers a significantly elevated risk for developing Severe Cutaneous Adverse Reactions (SCARs), including Stevens-Johnson Syndrome (SJS) and Toxic Epidermal Necrolysis (TEN) if exposed to Allopurinol. Recommend alternative urate-lowering therapies (e.g., Febuxostat) after assessing cardiovascular risk factors.",
          color: "text-red-500",
          border: "border-red-500/50",
          bg: "bg-red-950/20",
          glow: "shadow-[0_0_30px_rgba(239,68,68,0.3)] inset-[0_0_10px_rgba(239,68,68,0.1)]",
          icon: AlertOctagon,
          interactionAlerts: alerts,
        };
      } else {
        resObj = {
          status: "NEGATIVE",
          riskLevel: "STANDARD RISK",
          recommendation: "PROCEED: Standard Dosing Protocol Validated",
          details:
            "Patient is negative for the HLA-B*58:01 allele. The risk of Allopurinol-induced SCARs is equivalent to the baseline general population. Allopurinol therapy may be initiated. Titrate dosing cautiously based on ongoing renal function (eGFR) and serum uric acid targets.",
          color: "text-green-400",
          border: "border-green-500/50",
          bg: "bg-green-950/20",
          glow: "shadow-[0_0_30px_rgba(34,197,94,0.3)] inset-[0_0_10px_rgba(34,197,94,0.1)]",
          icon: CheckCircle,
          interactionAlerts: alerts,
        };
      }
      setResult(resObj);
      setIsAnalyzing(false);

      // Attempt saving to history omitting the un-stringifiable icon component
      try {
        const { icon: _icon, ...saveableResult } = resObj;
        saveRecord("PGx Analysis", formData, saveableResult);
      } catch (e) {
        console.error("Failed to save to history:", e);
      }
    }, 800);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-3 glass rounded-xl text-neon-cyan glow-cyan">
          <Dna className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-widest uppercase">
            <span className="text-slate-400">Analysis</span>{" "}
            <span className="text-neon-cyan">Module</span>
          </h1>
          <p className="text-sm font-mono text-neon-cyan mt-1 uppercase tracking-widest">
            Genomic interpretation & prescribing protocols
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass p-5 rounded-2xl glow-cyan h-fit bg-slate-950/80 border border-slate-700/30">
          <h2 className="text-lg font-bold mb-4 text-white border-b border-slate-600/80 pb-3 flex items-center gap-2 tracking-wide uppercase">
            <span className="w-3 h-3 rounded-full bg-neon-cyan animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.8)]"></span>
            Genotype Data Entry
          </h2>

          <form onSubmit={handleAnalysis} className="space-y-6">
            {/* Laboratory Data - Genotype */}
            <div className="p-5 bg-slate-950/60 border border-neon-cyan/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-cyan/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.07)] group">
              <div className="absolute top-0 left-0 w-1 h-full bg-neon-cyan/50 group-hover:bg-neon-cyan transition-colors duration-300"></div>

              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                <span className="w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
                Laboratory Data
              </h3>

              <div className="space-y-3 pt-1">
                <label className="flex text-xs font-mono uppercase text-neon-cyan justify-between items-center">
                  <span>Target Locus: HLA-B</span>
                  <span className="text-white font-bold bg-neon-cyan/30 px-2 py-0.5 rounded text-[10px] tracking-widest border border-neon-cyan/40">
                    CRITICAL GENE
                  </span>
                </label>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80 mb-2 transition-colors">
                      Allele 1
                    </label>
                    <input
                      type="text"
                      name="allele1"
                      value={formData.allele1}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan font-mono tracking-widest transition-colors uppercase placeholder-slate-400"
                      placeholder="*58:01"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80 mb-2 transition-colors">
                      Allele 2
                    </label>
                    <input
                      type="text"
                      name="allele2"
                      value={formData.allele2}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan font-mono tracking-widest transition-colors uppercase placeholder-slate-400"
                      placeholder="*15:02"
                      required
                    />
                  </div>
                </div>
                <p className="text-[10px] text-cyan-500/80 font-mono mt-2 uppercase tracking-tight">
                  Format exactly as returned by the laboratory (e.g. *58:01)
                </p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neon-cyan/20 mt-4">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80 mb-2 truncate transition-colors">
                      Serum Creatinine
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        name="serumCreatinine"
                        value={formData.serumCreatinine}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none focus:border-neon-cyan font-mono transition-colors pr-12"
                      />
                      <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                        mg/dL
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80 mb-2 truncate transition-colors">
                      eGFR (mL/min/1.73 m²)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        name="egfr"
                        value={formData.egfr}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none focus:border-neon-cyan font-mono transition-colors pr-16"
                      />
                      <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                        mL/min/1.73 m²
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Demographic Data */}
              <div className="p-5 bg-slate-950/60 border border-neon-cyan/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-cyan/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.07)] group">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-cyan/50 group-hover:bg-neon-cyan transition-colors duration-300"></div>

                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
                  Demographic Data
                </h3>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80 mb-2 truncate transition-colors">
                      Biological Sex
                    </label>
                    <select
                      name="sex"
                      value={formData.sex}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none focus:border-neon-cyan transition-colors"
                    >
                      <option value="">Select...</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80 mb-2 truncate transition-colors">
                      Age
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none focus:border-neon-cyan font-mono transition-colors pr-14"
                        min="0"
                      />
                      <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                        years
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Medication Data */}
              <div className="p-5 bg-slate-950/60 border border-neon-cyan/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-cyan/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.07)] group">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-cyan/50 group-hover:bg-neon-cyan transition-colors duration-300"></div>

                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
                  Medication Data
                </h3>

                <div className="pt-1">
                  <label className="block text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80 mb-3 truncate transition-colors">
                    Concomitant Medications
                    <span className="text-slate-400 normal-case ml-2 text-[10px]">
                      (Select all that apply)
                    </span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {medOptions.map((med) => (
                      <label
                        key={med}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                          formData.concomitantMeds.includes(med)
                            ? "bg-blue-800/60 border-neon-cyan shadow-[inset_0_0_15px_rgba(34,211,238,0.1)]"
                            : "bg-slate-900/50 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600"
                        }`}
                      >
                        <div className="mt-0.5 flex-shrink-0">
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                              formData.concomitantMeds.includes(med)
                                ? "bg-neon-cyan border-neon-cyan"
                                : "border-slate-500 bg-slate-800"
                            }`}
                          >
                            {formData.concomitantMeds.includes(med) && (
                              <Check className="w-3 h-3 text-blue-950 font-bold" />
                            )}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-mono leading-relaxed select-none ${
                            formData.concomitantMeds.includes(med)
                              ? "text-cyan-100"
                              : "text-slate-400"
                          }`}
                        >
                          {med}
                        </span>
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={formData.concomitantMeds.includes(med)}
                          onChange={() => toggleMed(med)}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full mt-5 py-3 bg-neon-cyan text-blue-950/80 font-black tracking-[0.2em] uppercase rounded hover:bg-cyan-400 hover:shadow-[0_0_25px_rgba(34,211,238,0.5)] transition-all duration-300 glow-cyan flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-wait"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Analyze Genotype Risk"
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          {result ? (
            <div className="flex flex-col h-full space-y-3 animate-in slide-in-from-right-8 duration-500">
              <div
                className={`glass p-6 rounded-2xl border ${result.border} ${result.bg} ${result.glow} shadow-2xl relative overflow-hidden flex-1 ${result.status === "POSITIVE" ? "glow-red" : "glow-green"}`}
              >
                <div className="absolute top-0 left-0 p-8 opacity-5 pointer-events-none">
                  <result.icon className={`w-64 h-64 ${result.color}`} />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/20">
                    <div>
                      <h2 className="text-sm text-cyan-400/80 uppercase tracking-widest font-mono mb-1">
                        Interpretation Result
                      </h2>
                      <h3
                        className={`text-4xl font-black ${result.color} tracking-wider`}
                      >
                        {result.status}
                      </h3>
                    </div>
                    <result.icon className={`w-12 h-12 ${result.color}`} />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="inline-block px-3 py-1 rounded bg-slate-950/80 border border-slate-600/80 text-slate-200 text-xs font-mono uppercase tracking-widest mb-3">
                        Risk Stratification:{" "}
                        <span className={result.color}>{result.riskLevel}</span>
                      </span>
                      <div
                        className="p-4 bg-slate-950/80 rounded border border-white/20 border-l-4"
                        style={{
                          borderLeftColor:
                            result.status === "POSITIVE"
                              ? "#ef4444"
                              : "#4ade80",
                        }}
                      >
                        <div
                          className={`text-xl font-bold ${result.color} mb-3`}
                        >
                          {result.recommendation}
                        </div>
                        <p className="text-slate-200 leading-relaxed font-mono text-sm">
                          {result.details}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 bg-slate-950/60 rounded border border-slate-700/50">
                        <div className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-1">
                          Alleles Detected
                        </div>
                        <div className="text-lg text-white font-mono">
                          {formData.allele1} / {formData.allele2}
                        </div>
                      </div>
                      <div className="p-4 bg-slate-950/60 rounded border border-slate-700/50">
                        <div className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-1">
                          Target Medication
                        </div>
                        <div className="text-lg text-white font-mono">
                          Allopurinol
                        </div>
                      </div>
                    </div>

                    {formData.concomitantMeds.length > 0 && (
                      <div className="p-4 bg-slate-950/60 rounded border border-slate-700/50 space-y-4">
                        <div>
                          <div className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2 border-b border-white/5 pb-1">
                            Concomitant Medications Identification
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed font-mono">
                            The patient is currently identified as receiving the
                            following concomitant therapies:{" "}
                            <span className="text-white font-bold">
                              {formData.concomitantMeds.join(", ")}
                            </span>
                            .
                          </p>
                        </div>

                        {result.interactionAlerts &&
                          result.interactionAlerts.length > 0 && (
                            <div className="pt-2">
                              <div className="text-xs text-blue-400/80 uppercase tracking-widest font-mono mb-3 border-b border-blue-500/20 pb-1">
                                Clinical Assessment of Drug-Drug Interactions
                              </div>
                              <div className="space-y-4">
                                {result.interactionAlerts.map((alert, idx) => (
                                  <div
                                    key={idx}
                                    className={`text-sm leading-relaxed font-mono py-1 ${
                                      alert.severity === "MAJOR"
                                        ? "text-red-500/90"
                                        : alert.severity === "MODERATE"
                                          ? "text-amber-500/90"
                                          : "text-blue-500/90"
                                    }`}
                                  >
                                    <span
                                      className={`font-black uppercase mr-2 ${
                                        alert.severity === "MAJOR"
                                          ? "text-red-400"
                                          : alert.severity === "MODERATE"
                                            ? "text-amber-400"
                                            : "text-blue-400"
                                      }`}
                                    >
                                      [{alert.severity}] {alert.drug}:
                                    </span>
                                    <span className="text-slate-300">
                                      {alert.message}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                      </div>
                    )}

                    <div className="pt-4 border-t border-white/20 text-xs text-gray-500 font-mono">
                      <p>
                        Disclaimer: This analysis is based on provided genomic
                        data. Clinical judgment and other patient factors must
                        be considered prior to finalized prescribing decisions.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center h-full text-slate-400 border border-cyan-500/20 glow-cyan min-h-[400px] shadow-[0_0_30px_rgba(34,211,238,0.12)] hover:border-cyan-400/40 transition-all duration-300">
              <div className="relative">
                <Dna className="w-32 h-32 mb-8 opacity-10" />
              </div>
              <p className="text-center text-sm uppercase tracking-[0.3em] font-mono text-neon-cyan/40">
                Sequence Analyzer Idle
              </p>
              <div className="w-16 h-[2px] bg-neon-cyan/20 my-6"></div>
              <p className="text-center text-sm max-w-sm font-mono opacity-60 leading-relaxed">
                Input patient HLA-B alleles into the left terminal to generate
                risk stratification report.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analysis;
