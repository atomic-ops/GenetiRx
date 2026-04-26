import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Calculator,
  UserSearch,
  RefreshCw,
  ClipboardList,
  Loader2,
} from "lucide-react";
import { saveRecord } from "../utils/historyManager";

const NOG = () => {
  const [activeTab, setActiveTab] = useState("model1b");
  const [screeningCompleted, setScreeningCompleted] = useState(false);
  const [q1Answer, setQ1Answer] = useState(null);
  const [q2Answer, setQ2Answer] = useState(null);

  const [formData, setFormData] = useState({
    sex: "",
    age: "",
    serumCreatinine: "",
    MDRDegfr: "",
    uricAcid: "",
    diuretics: "no",
    alloDose: "",
  });

  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const handleQ1 = (ans) => {
    setQ1Answer(ans);
    if (ans === "no") {
      setActiveTab("model1b");
      setScreeningCompleted(true);
    } else {
      setQ2Answer(null); // Reset Q2 if user alters an earlier answer
    }
  };

  const handleQ2 = (ans) => {
    setQ2Answer(ans);
    if (ans === "yes") {
      setActiveTab("model2");
    } else {
      setActiveTab("model1b");
    }
    // Tiny delay so the user sees the button light up purple before transitioning
    setTimeout(() => {
      setScreeningCompleted(true);
    }, 200);
  };

  const resetScreening = () => {
    setScreeningCompleted(false);
    setQ1Answer(null);
    setQ2Answer(null);
    setResult(null);
    setFormData({
      sex: "",
      age: "",
      serumCreatinine: "",
      MDRDegfr: "",
      uricAcid: "",
      diuretics: "no",
      alloDose: "",
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const newData = { ...prev, [name]: value };

      // Auto-calculate MDRD eGFR whenever its dependencies change
      if (name === "sex" || name === "age" || name === "serumCreatinine") {
        if (newData.sex && newData.age && newData.serumCreatinine) {
          const scr = parseFloat(newData.serumCreatinine);
          const age = parseInt(newData.age);
          if (scr > 0 && age > 0) {
            let egfr = 175 * Math.pow(scr, -1.154) * Math.pow(age, -0.203);
            if (newData.sex === "female") {
              egfr = egfr * 0.742;
            }
            newData.MDRDegfr = egfr.toFixed(2);
          }
        }
      }
      return newData;
    });
  };

  const calculateScore = (e) => {
    e.preventDefault();
    setIsCalculating(true);
    
    setTimeout(() => {
      const age = parseInt(formData.age);
      const MDRDegfr = parseFloat(formData.MDRDegfr);
      const uric = activeTab === "model1b" ? parseFloat(formData.uricAcid) : 0;
      const female = formData.sex === "female" ? 1 : 0;
      const diuretic = formData.diuretics === "yes" ? 1 : 0;
      const dose = parseFloat(formData.alloDose || 0);

      // Baseline NoG-ASCAR Probability Calculation (Model 1B)
      let logit =
        0.8150534 * female +
        0.0162546 * age -
        0.0060181 * MDRDegfr +
        0.1772109 * uric +
        2.020398 * diuretic -
        8.196047;

      // Apply Model 2 adjustment if active
      if (activeTab === "model2") {
        logit =
          1.191076 * female +
          0.0071005 * age -
          0.0216015 * MDRDegfr +
          0.9388491 * diuretic +
          0.0145356 * dose -
          7.109544;
      }

      const prob = Math.exp(logit) / (Math.exp(logit) + 1);
      const scoreVal = (prob * 100).toFixed(2);

      // Risk Stratification
      let resObj;
      if (scoreVal > 2) {
        resObj = {
          score: scoreVal,
          riskLevel: "HIGH RISK (Prob ≥ 2%)",
          recommendation: "PRIORITY: Require HLA-B*58:01 Genotyping",
          details: `Patient achieved a NoG-ASCAR probability of ${scoreVal}%. This indicates a significantly elevated non-genetic risk for Allopurinol-induced Severe Cutaneous Adverse Reactions (SCARs). Protocol require HLA-B*58:01 testing before considering any initiating therapy, or prescribing alternative urate-lowering therapies (e.g., Febuxostat) if suitable.`,
          color: "text-red-400",
          bg: "bg-red-500/10",
          border: "border-red-500/30",
          glow: "shadow-[0_0_20px_rgba(239,68,68,0.2)]",
          icon: AlertTriangle,
          hexColor: "#ff0909ff",
        };
      } else if (scoreVal >= 1) {
        resObj = {
          score: scoreVal,
          riskLevel: "MODERATE RISK (Prob 1-2%)",
          recommendation: "CAUTION: Clinical Correlation Advised",
          details: `Patient achieved a NoG-ASCAR probability of ${scoreVal}%. This indicates a moderate non-genetic risk for Allopurinol-induced SCARs. Evaluate overall clinical context and alternate risk factors. HLA-B*58:01 genetic testing is required before allopurinol prescription, However, if the testing is negative result, monitoring of severe cutaneous adverse drug reactions is recommended after initiate Allopurinol with caution and close monitoring.`,
          color: "text-yellow-400",
          bg: "bg-yellow-500/10",
          border: "border-yellow-500/30",
          glow: "shadow-[0_0_20px_rgba(234,179,8,0.2)]",
          icon: Activity,
          hexColor: "#f5cc53ff",
        };
      } else {
        resObj = {
          score: scoreVal,
          riskLevel: "LOW RISK (Prob < 1%)",
          recommendation: "STANDARD: Permitted to Proceed",
          details: `Patient achieved a NoG-ASCAR probability of ${scoreVal}%, falling within acceptable clinical bounds for starting Allopurinol. Genotyping is recommended, if HLA-B*58:01 testing is available. Initiate Allopurinol with the "start low go slow" strategy and closed monitoring for severe cutaneous adverse drug reactions.`,
          color: "text-green-400",
          bg: "bg-green-500/10",
          border: "border-green-500/30",
          glow: "shadow-[0_0_20px_rgba(34,197,94,0.2)]",
          icon: CheckCircle2,
          hexColor: "#4ade80",
        };
      }

      setResult(resObj);
      setIsCalculating(false);

      // Save to history omitting the icon component
      try {
        const { icon: _icon, ...saveableResult } = resObj;
        const modelName =
          activeTab === "model1b" ? "NOG-ASCAR Model 1B" : "NOG-ASCAR Model 2";

        // Filter out alloDose for Model 1B in history correctly
        const savedFormData = { ...formData };
        if (activeTab === "model1b") {
          delete savedFormData.alloDose;
        }

        saveRecord(modelName, savedFormData, saveableResult);
      } catch (e) {
        console.error("Failed to save to history:", e);
      }
    }, 800);
  };

  const isModel1 = activeTab === "model1b";

  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-4">
          <div className="p-3 glass rounded-xl text-neon-blue glow-blue shadow-[0_0_30px_rgba(0,179,255,0.15)] transition-all duration-300">
            <Activity className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-widest uppercase transition-colors">
              <span className="text-slate-400">NoG-ASCAR</span>{" "}
              <span className="text-neon-blue">
                {screeningCompleted
                  ? isModel1
                    ? "Model 1B"
                    : "Model 2"
                  : "Module"}
              </span>
            </h1>
            <p className="text-sm font-mono mt-1 uppercase tracking-widest transition-colors text-neon-blue">
              {screeningCompleted
                ? isModel1
                  ? "Pre-Initiation Risk Prediction"
                  : "Post-Initiation Risk Prediction"
                : "Clinical Screening Checklist"}
            </p>
          </div>
        </div>

        {/* --- DYNAMIC TABS / CONTROLS --- */}
        {screeningCompleted && (
          <div className="flex gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-700/50 backdrop-blur-sm self-stretch md:self-auto overflow-x-auto custom-scrollbar animate-in slide-in-from-right-8 duration-500">
            <span className="px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-widest rounded-lg transition-all whitespace-nowrap bg-neon-blue text-blue-950/80 shadow-[0_0_15px_rgba(0,179,255,0.4)] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Active:{" "}
              {isModel1 ? "Model 1B" : "Model 2"}
            </span>
            <button
              onClick={resetScreening}
              className="px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-widest rounded-lg transition-all whitespace-nowrap text-slate-400 hover:text-neon-blue hover:bg-blue-900/20 flex items-center gap-2 border border-transparent hover:border-neon-blue/30"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Restart Screening
            </button>
          </div>
        )}
      </div>

      {!screeningCompleted ? (
        // SCREENING WIZARD
        <div className="glass p-5 md:p-8 rounded-2xl glow-blue border border-neon-blue/30 max-w-xl mx-auto shadow-[0_0_50px_rgba(0,179,255,0.15)] flex flex-col items-center text-center animate-in zoom-in duration-500">
          <ClipboardList className="w-14 h-14 text-neon-blue mb-4 opacity-80" />
          <h2 className="text-xl md:text-2xl font-black text-white tracking-widest uppercase mb-2">
            Patient Screening
          </h2>
          <p className="text-slate-400 font-mono text-xs md:text-sm mb-5 max-w-lg leading-relaxed">
            Please complete this preliminary clinical check to select the
            mathematically optimal NoG-ASCAR prediction model for your patient.
          </p>

          <div className="w-full space-y-5">
            {/* Question 1 */}
            <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <p className="text-sm md:text-base text-white font-mono mb-4 text-center tracking-wide">
                1. Has the patient ever received Allopurinol therapy?
              </p>
              <div className="flex gap-4 w-full justify-center">
                <button
                  onClick={() => handleQ1("yes")}
                  className={`flex-1 max-w-[120px] py-3 rounded-lg text-sm font-bold uppercase tracking-widest transition-all duration-300 ${q1Answer === "yes" ? "bg-neon-blue text-slate-950 shadow-[0_0_20px_rgba(0,179,255,0.4)] scale-105" : "bg-slate-900 border border-slate-700 text-slate-300 hover:border-neon-blue/50 hover:text-white"}`}
                >
                  Yes
                </button>
                <button
                  onClick={() => handleQ1("no")}
                  className={`flex-1 max-w-[120px] py-3 rounded-lg text-sm font-bold uppercase tracking-widest transition-all duration-300 ${q1Answer === "no" ? "bg-neon-blue text-slate-950 shadow-[0_0_20px_rgba(0,179,255,0.4)] scale-105" : "bg-slate-900 border border-slate-700 text-slate-300 hover:border-neon-blue/50 hover:text-white"}`}
                >
                  No
                </button>
              </div>
            </div>

            {/* Question 2 */}
            {q1Answer === "yes" && (
              <div className="flex flex-col items-center animate-in fade-in slide-in-from-top-6 duration-500 pt-5 border-t border-slate-700/50">
                <p className="text-sm md:text-base text-white font-mono mb-4 text-center tracking-wide max-w-sm">
                  2. Does the patient take the medication regularly /
                  continuously?
                </p>
                <div className="flex gap-4 w-full justify-center">
                  <button
                    onClick={() => handleQ2("yes")}
                    className={`flex-1 max-w-[120px] py-3 rounded-lg text-sm font-bold uppercase tracking-widest transition-all duration-300 ${q2Answer === "yes" ? "bg-neon-blue text-slate-950 shadow-[0_0_20px_rgba(0,179,255,0.4)] scale-105" : "bg-slate-900 border border-slate-700 text-slate-300 hover:border-neon-blue/50 hover:text-white"}`}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => handleQ2("no")}
                    className={`flex-1 max-w-[120px] py-3 rounded-lg text-sm font-bold uppercase tracking-widest transition-all duration-300 ${q2Answer === "no" ? "bg-neon-blue text-slate-950 shadow-[0_0_20px_rgba(0,179,255,0.4)] scale-105" : "bg-slate-900 border border-slate-700 text-slate-300 hover:border-neon-blue/50 hover:text-white"}`}
                  >
                    No
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // FORM WORKSPACE
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-in slide-in-from-bottom-8 duration-700">
          <div className="lg:col-span-5 glass p-5 rounded-2xl h-fit border border-slate-700/30 bg-slate-950/80 transition-all duration-500 glow-blue shadow-[0_0_30px_rgba(192,132,252,0.1)]">
            <h2 className="text-lg font-bold mb-4 text-white border-b border-slate-600/80 pb-3 flex items-center gap-2 tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-neon-blue animate-pulse"></span>
              Baseline Clinical Parameters
            </h2>

            <form onSubmit={calculateScore} className="space-y-6">
              {/* Demographic Data */}
              <div className="p-5 bg-slate-950/70 border border-neon-blue/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-blue/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.07)] group">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-blue/50 group-hover:bg-neon-blue transition-colors duration-300"></div>
                
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-blue shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
                  Demographic Data
                </h3>
                
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-neon-blue mb-2 truncate transition-colors">
                      Biological Sex
                    </label>
                    <select
                      name="sex"
                      value={formData.sex}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none transition-colors focus:border-neon-blue"
                      required
                    >
                      <option value="">Select...</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-mono uppercase text-neon-blue mb-2 truncate transition-colors">
                      Age
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none font-mono transition-colors pr-14 focus:border-neon-blue"
                        min="0"
                        required
                      />
                      <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                        years
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Laboratory Data */}
              <div className="p-5 bg-slate-950/70 border border-neon-blue/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-blue/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.07)] group mt-4">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-blue/50 group-hover:bg-neon-blue transition-colors duration-300"></div>
                
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-blue shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
                  Laboratory Data
                </h3>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <label
                      className="block text-[10px] sm:text-xs font-mono uppercase text-neon-blue mb-2 truncate transition-colors"
                      title="Serum Creatinine"
                    >
                      Serum Creatinine
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        name="serumCreatinine"
                        value={formData.serumCreatinine}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none font-mono pr-12 transition-colors focus:border-neon-blue"
                        required={!formData.MDRDegfr}
                      />
                      <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                        mg/dL
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      className="block text-[10px] sm:text-xs font-mono uppercase text-neon-blue mb-2 truncate transition-colors"
                      title="MDRD eGFR"
                    >
                      MDRD eGFR
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        name="MDRDegfr"
                        value={formData.MDRDegfr}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none font-mono pr-14 transition-colors focus:border-neon-blue"
                        required
                      />
                      <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                        mL/min/1.73 m²
                      </span>
                    </div>
                  </div>
                </div>

                {isModel1 && (
                  <div className="grid grid-cols-1 gap-4 animate-in fade-in duration-300">
                    <div>
                      <label
                        className="block text-[10px] sm:text-xs font-mono uppercase text-neon-blue mb-2 truncate transition-colors"
                        title="Serum Uric Acid"
                      >
                        Serum Uric Acid
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          name="uricAcid"
                          value={formData.uricAcid}
                          onChange={handleInputChange}
                          className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none font-mono pr-14 transition-colors focus:border-neon-blue"
                          required
                        />
                        <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                          mg/dL
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Medications Group */}
              <div className="p-5 bg-slate-950/70 border border-neon-blue/20 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-neon-blue/40 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.07)] group mt-4">
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-blue/50 group-hover:bg-neon-blue transition-colors duration-300"></div>
                
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 border-b border-slate-700/80 pb-3 mb-4">
                  <span className="w-2 h-2 rounded-full bg-neon-blue shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
                  Medication Data
                </h3>
                
                <div
                  className={`grid grid-cols-1 ${!isModel1 ? "md:grid-cols-2" : ""} gap-4 transition-all duration-300 pt-1`}
                >
                    {/* Always visible: Diuretics */}
                    <div>
                      <label
                        className="block text-[10px] sm:text-xs font-mono uppercase text-neon-blue mb-2 truncate transition-colors"
                        title="Concomitant Diuretics (Furosemide / Thiazide)"
                      >
                        Diuretics (Furosemide / Thiazide)
                      </label>
                      <select
                        name="diuretics"
                        value={formData.diuretics}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none transition-colors focus:border-neon-blue"
                      >
                        <option value="no">No</option>
                        <option value="yes">Yes</option>
                      </select>
                    </div>

                    {/* Model 2 Specific: Allopurinol Dose */}
                    {!isModel1 && (
                      <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                        <label className="block text-[10px] sm:text-xs font-mono uppercase text-neon-blue mb-2 truncate transition-colors">
                          Allopurinol Dose
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            step="1"
                            name="alloDose"
                            value={formData.alloDose}
                            onChange={handleInputChange}
                            className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:outline-none font-mono pr-16 transition-colors focus:border-neon-blue"
                            required
                          />
                          <span className="absolute right-3 top-3.5 text-[10px] sm:text-xs text-gray-500 font-mono">
                            mg/day
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              <button
                type="submit"
                disabled={isCalculating}
                className="w-full mt-5 py-3 bg-neon-blue text-blue-950/80 hover:bg-purple-400 hover:shadow-[0_0_25px_rgba(192,132,252,0.5)] font-black tracking-[0.2em] uppercase rounded transition-all duration-300 glow-blue flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-wait"
              >
                {isCalculating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Computing...
                  </>
                ) : (
                  <>
                    <Calculator className="w-5 h-5" />
                    Compute {isModel1 ? "Model 1B" : "Model 2"} Score
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 flex flex-col">
            {result ? (
              <div
                className={`glass p-6 rounded-2xl border ${result.border} ${result.bg} animate-in slide-in-from-right-8 duration-500 ${result.glow} glow-blue h-full flex flex-col relative overflow-hidden transition-colors`}
              >
                <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                  <result.icon className={`w-48 h-48 ${result.color}`} />
                </div>

                <div className="relative z-10 flex-1">
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/20">
                    <h2 className="text-2xl font-bold text-white tracking-widest uppercase font-mono">
                      Computed Output
                    </h2>
                    <div className={`text-6xl font-black ${result.color}`}>
                      {result.score}{" "}
                      <span className="text-3xl text-slate-400">%</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="inline-flex items-center justify-between w-full px-4 py-3 rounded bg-slate-950/80 border border-slate-600/80 text-slate-200 text-sm font-mono uppercase tracking-widest mb-4">
                        <span>Risk Stratification</span>
                        <span className={`font-bold text-base ${result.color}`}>
                          {result.riskLevel}
                        </span>
                      </span>
                      <div
                        className={`p-6 bg-slate-950/80 rounded border border-white/20 border-l-8`}
                        style={{ borderLeftColor: result.hexColor }}
                      >
                        <div
                          className={`text-3xl font-bold ${result.color} mb-4`}
                        >
                          {result.recommendation}
                        </div>
                        <p className="text-slate-200 leading-relaxed font-mono text-lg opacity-90">
                          {result.details}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center h-full text-slate-400 border border-purple-500/20 glow-blue min-h-[400px] relative overflow-hidden transition-all duration-300 shadow-[0_0_30px_rgba(192,132,252,0.12)] hover:border-purple-400/40">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
                <UserSearch className="w-32 h-32 mb-8 opacity-20" />
                <p className="text-center text-lg uppercase tracking-[0.3em] font-mono transition-colors text-neon-blue/40">
                  Terminal Standby
                </p>
                <div className="w-16 h-1 rounded-full my-6 transition-colors bg-neon-blue/20"></div>
                <p className="text-center text-base max-w-md font-mono opacity-60 leading-relaxed">
                  System awaiting patient baseline inputs to initialize
                  NoG-ASCAR {isModel1 ? "Model 1B" : "Model 2"} formula.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NOG;
