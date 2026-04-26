import React, { useState, useRef, useEffect } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import {
  GitBranch,
  Database,
  ShieldAlert,
  CheckCircle,
  Filter,
  Activity,
  X,
  Download,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { getStoredHistory } from "../utils/historyManager";
import { useAuth } from "../context/AuthContext";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
);

// Helper to safely format date
const formatDate = (isoString) => {
  const dt = new Date(isoString);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")} ${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
};

const renderDetailCard = (title, dataObj) => {
  if (!dataObj) return null;

  const ignoredKeys = [
    "color",
    "bg",
    "icon",
    "border",
    "chart",
    "glow",
    "shadow",
  ];
  const filteredEntries = Object.entries(dataObj).filter(
    ([key]) =>
      !ignoredKeys.some((ignored) => key.toLowerCase().includes(ignored)),
  );

  if (filteredEntries.length === 0) return null;

  const formatKey = (k) => {
    const lower = k.toLowerCase();
    if (lower === "mdrdegfr" || lower === "mdrd") return "MDRD eGFR";
    if (lower === "egfr") return "eGFR";
    return k
      .replace(/([A-Z])/g, " $1")
      .trim()
      .toUpperCase();
  };

  return (
    <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-700/50">
      <h4 className="text-sm font-mono text-neon-blue uppercase mb-4 tracking-widest border-b border-slate-600/60 pb-2">
        {title}
      </h4>
      <div className="space-y-4">
        {filteredEntries.map(([key, value]) => {
          const label = formatKey(key);

          // Special Handling for Concomitant Meds Array
          if (key === "concomitantMeds" && Array.isArray(value)) {
            return (
              <div key={key} className="flex flex-col py-1">
                <span className="text-xs text-blue-400/60 font-mono uppercase tracking-tighter mb-1">
                  {label}
                </span>
                <p className="text-sm text-slate-300 font-mono italic leading-relaxed">
                  The patient was logged as taking:{" "}
                  <span className="text-white not-italic font-bold">
                    {value.length > 0 ? value.join(", ") : "None reported"}
                  </span>
                  .
                </p>
              </div>
            );
          }

          // Special Handling for Interaction Alerts Array
          if (key === "interactionAlerts" && Array.isArray(value)) {
            return (
              <div key={key} className="flex flex-col py-1">
                <span className="text-xs text-blue-400/60 font-mono uppercase tracking-tighter mb-3">
                  {label}
                </span>
                <div className="space-y-3">
                  {value.length > 0 ? (
                    value.map((alert, i) => (
                      <div
                        key={i}
                        className={`text-sm leading-relaxed font-mono ${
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
                        <span className="text-slate-300 italic">
                          {alert.message}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 font-mono italic">
                      No clinical interaction alerts identified.
                    </p>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div key={key} className="flex flex-col">
              <span className="text-xs text-blue-400/60 font-mono uppercase tracking-tighter mb-1">
                {label}
              </span>
              <span className="text-sm text-slate-200 font-mono break-words">
                {typeof value === "object"
                  ? JSON.stringify(value)
                  : String(value)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const History = () => {
  const { user } = useAuth();
  const [history] = useState(() => getStoredHistory());
  const [activeTab, setActiveTab] = useState("All Overview");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Detect dark mode for Chart.js colors
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Modern Refs for Detailed PDF Capture
  const printRef = useRef(null);
  const headerRef = useRef(null);
  const footerRef = useRef(null);
  const caseInfoRef = useRef(null);
  const paramTableRef = useRef(null);
  const clinicalBlockRef = useRef(null);
  const interactionBlockRef = useRef(null);

  // Helper to get medical units
  const getUnit = (key) => {
    const units = {
      age: "years",
      serumCreatinine: "mg/dL",
      egfr: "mL/min/1.73m²",
      mdrd: "mL/min/1.73m²",
      mdrdegfr: "mL/min/1.73m²",
      weight: "kg",
      height: "cm",
      dosage: "mg/day",
      frequency: "times/day",
    };
    return units[key] || "—";
  };

  const handleExportPDF = async () => {
    if (!printRef.current || !selectedRecord) return;

    try {
      console.log("Starting Smart Section-Aware PDF Assembly...");

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const leftMargin = 30; // 3cm left margin for binding
      const rightMargin = 20;
      const topMargin = 25;
      const bottomMargin = 20;
      const contentWidth = pdfWidth - leftMargin - rightMargin;

      // 1. Capture Universal Header and Footer First
      const headerCanvas = await html2canvas(headerRef.current, {
        scale: 3,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      const footerCanvas = await html2canvas(footerRef.current, {
        scale: 3,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const headerHeight =
        (headerCanvas.height * contentWidth) / headerCanvas.width;
      const footerHeight =
        (footerCanvas.height * contentWidth) / footerCanvas.width;

      // 2. Identify Sections to Capture independently
      const sections = [
        { id: "caseInfo", ref: caseInfoRef },
        { id: "paramTable", ref: paramTableRef },
        { id: "clinicalBlock", ref: clinicalBlockRef },
        { id: "interactionBlock", ref: interactionBlockRef },
      ];

      let currentPageNum = 1;
      let currentY = topMargin + headerHeight + 5;

      const drawBranding = (pagePdf, pNum, totalP) => {
        // Draw Header
        pagePdf.addImage(
          headerCanvas.toDataURL("image/png"),
          "PNG",
          leftMargin,
          10,
          contentWidth,
          headerHeight,
        );
        // Draw Footer
        pagePdf.addImage(
          footerCanvas.toDataURL("image/png"),
          "PNG",
          leftMargin,
          pdfHeight - footerHeight - 10,
          contentWidth,
          footerHeight,
        );
        // Page Number
        pagePdf.setFont("Sarabun", "normal");
        pagePdf.setFontSize(8);
        pagePdf.setTextColor(150, 150, 150);
        pagePdf.text(
          `GenetiRx Report - Page ${pNum} of ${totalP}`,
          pdfWidth - 40,
          pdfHeight - 8,
        );
      };

      for (const section of sections) {
        if (!section.ref.current) continue;

        // Capture Section
        const canvas = await html2canvas(section.ref.current, {
          scale: 3,
          backgroundColor: "#ffffff",
          useCORS: true,
        });

        const imgHeight = (canvas.height * contentWidth) / canvas.width;

        // Smart Page Breaking Logic
        // If current section + header + footer + spacing exceeds page height
        if (currentY + imgHeight > pdfHeight - footerHeight - bottomMargin) {
          pdf.addPage();
          currentPageNum++;
          currentY = topMargin + headerHeight + 5;
        }

        // Add Section to PDF
        pdf.addImage(
          canvas.toDataURL("image/png"),
          "PNG",
          leftMargin,
          currentY,
          contentWidth,
          imgHeight,
        );
        currentY += imgHeight + 8; // Add spacing between blocks
      }

      // Add Branding to all pages (loop back or draw as we go)
      // Here we draw as we go for simplicity in the loop above
      // But we need to draw it for the first page which was already created
      for (let i = 1; i <= currentPageNum; i++) {
        pdf.setPage(i);
        drawBranding(pdf, i, currentPageNum);
      }

      pdf.save(`GenetiRx report_${selectedRecord.id}.pdf`);
    } catch (error) {
      console.error("PDF Assembly Error:", error);
      alert("Error generating medical report: " + error.message);
    }
  };

  const activeHistory =
    activeTab === "All Overview"
      ? history
      : activeTab === "NoG-ASCAR Models"
        ? history.filter((r) => r.module && r.module.includes("NOG-ASCAR"))
        : history.filter((r) => r.module === activeTab);

  const totalAnalyses = activeHistory.length;
  const allTotalAnalyses = history.length;
  const pgxCount = history.filter((r) => r.module === "PGx Analysis").length;
  const nogAscarCount = history.filter(
    (r) => r.module?.includes("NOG-ASCAR") || r.module?.includes("NoG-ASCAR"),
  ).length;
  const genetirxCount = history.filter(
    (r) => r.module === "GenetiRx Module",
  ).length;

  const trueHighRiskCount = activeHistory.filter((r) =>
    r.result?.riskLevel?.includes("HIGH"),
  ).length;
  const modRiskCount = activeHistory.filter((r) =>
    r.result?.riskLevel?.includes("MODERATE"),
  ).length;
  const standardCleared = totalAnalyses - trueHighRiskCount - modRiskCount;

  const highRiskPrev =
    totalAnalyses > 0
      ? ((trueHighRiskCount / totalAnalyses) * 100).toFixed(0)
      : 0;
  const modRiskPrev =
    totalAnalyses > 0 ? ((modRiskCount / totalAnalyses) * 100).toFixed(0) : 0;
  const lowRiskPrev =
    totalAnalyses > 0 ? 100 - highRiskPrev - modRiskPrev : 100;

  const doughnutData =
    activeTab === "GenetiRx Module"
      ? {
          labels: [
            "HLA-B*58:01 Testing Required",
            "Testing Non-Required / Standard",
          ],
          datasets: [
            {
              data: [
                parseInt(highRiskPrev) + parseInt(modRiskPrev),
                lowRiskPrev,
              ],
              backgroundColor: [
                "rgba(239, 68, 68, 0.8)",
                "rgba(34, 197, 94, 0.8)",
              ],
              borderColor: ["rgba(239, 68, 68, 1)", "rgba(34, 197, 94, 1)"],
              borderWidth: 1,
            },
          ],
        }
      : {
          labels: [
            "High Risk (Contraindicated)",
            "Moderate Risk (Caution)",
            "Standard/Low Risk",
          ],
          datasets: [
            {
              data: [highRiskPrev, modRiskPrev, lowRiskPrev],
              backgroundColor: [
                "rgba(239, 68, 68, 0.8)",
                "rgba(234, 179, 8, 0.8)",
                "rgba(34, 197, 94, 0.8)",
              ],
              borderColor: [
                "rgba(239, 68, 68, 1)",
                "rgba(234, 179, 8, 1)",
                "rgba(34, 197, 94, 1)",
              ],
              borderWidth: 1,
            },
          ],
        };

  const allOverviewDoughnutData = {
    labels: ["PGx Analysis", "NoG-ASCAR Models", "GenetiRx Module"],
    datasets: [
      {
        data: [pgxCount, nogAscarCount, genetirxCount],
        backgroundColor: [
          "rgba(168, 85, 247, 0.8)",
          "rgba(96, 165, 250, 0.8)",
          "rgba(34, 197, 94, 0.8)",
        ],
        borderColor: [
          "rgba(168, 85, 247, 1)",
          "rgba(96, 165, 250, 1)",
          "rgba(34, 197, 94, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const pgxResultsDoughnutData = {
    labels: ["Positive HLA-B*58:01", "Negative HLA-B*58:01"],
    datasets: [
      {
        data: [trueHighRiskCount, standardCleared],
        backgroundColor: [
          "rgba(168, 85, 247, 0.8)",
          "rgba(59, 130, 246, 0.8)",
        ],
        borderColor: [
          "rgba(168, 85, 247, 1)",
          "rgba(59, 130, 246, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const pgxRecommendationsDoughnutData = {
    labels: ["Testing Required", "Testing Non-Required"],
    datasets: [
      {
        data: [trueHighRiskCount, standardCleared],
        backgroundColor: [
          "rgba(239, 68, 68, 0.8)",
          "rgba(34, 197, 94, 0.8)",
        ],
        borderColor: [
          "rgba(239, 68, 68, 1)",
          "rgba(34, 197, 94, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const months = [];
  const lowRiskData = [0, 0, 0, 0, 0, 0];
  const modRiskData = [0, 0, 0, 0, 0, 0];
  const highRiskData = [0, 0, 0, 0, 0, 0];
  const pgxData = [0, 0, 0, 0, 0, 0];
  const nogAscarData = [0, 0, 0, 0, 0, 0];
  const genetirxData = [0, 0, 0, 0, 0, 0];

  const d = new Date();
  for (let i = 5; i >= 0; i--) {
    const pastDate = new Date(d.getFullYear(), d.getMonth() - i, 1);
    months.push(pastDate.toLocaleString("default", { month: "short" }));
  }

  activeHistory.forEach((record) => {
    const rDate = new Date(record.timestamp);
    const monthDiff =
      (d.getFullYear() - rDate.getFullYear()) * 12 +
      (d.getMonth() - rDate.getMonth());
    if (monthDiff >= 0 && monthDiff < 6) {
      const index = 5 - monthDiff;
      if (activeTab === "All Overview") {
        if (record.module === "PGx Analysis") pgxData[index]++;
        else if (
          record.module?.includes("NOG-ASCAR") ||
          record.module?.includes("NoG-ASCAR")
        )
          nogAscarData[index]++;
        else if (record.module === "GenetiRx Module") genetirxData[index]++;
      } else {
        if (record.result?.riskLevel?.includes("HIGH")) highRiskData[index]++;
        else if (record.result?.riskLevel?.includes("MODERATE"))
          modRiskData[index]++;
        else lowRiskData[index]++;
      }
    }
  });

  const barData =
    activeTab === "All Overview"
      ? {
          labels: months,
          datasets: [
            {
              label: "PGx Analysis",
              data: pgxData,
              backgroundColor: "rgba(168, 85, 247, 0.5)",
              borderColor: "rgb(168, 85, 247)",
              borderWidth: 1,
            },
            {
              label: "NoG-ASCAR Models",
              data: nogAscarData,
              backgroundColor: "rgba(96, 165, 250, 0.5)",
              borderColor: "rgb(96, 165, 250)",
              borderWidth: 1,
            },
            {
              label: "GenetiRx Module",
              data: genetirxData,
              backgroundColor: "rgba(34, 197, 94, 0.5)",
              borderColor: "rgb(34, 197, 94)",
              borderWidth: 1,
            },
          ],
        }
      : activeTab === "GenetiRx Module"
        ? {
            labels: months,
            datasets: [
              {
                label: "Testing Non-Required",
                data: lowRiskData,
                backgroundColor: "rgba(34, 197, 94, 0.5)",
                borderColor: "rgb(34, 197, 94)",
                borderWidth: 1,
              },
              {
                label: "HLA-B*58:01 Testing Required",
                data: highRiskData.map((v, i) => v + modRiskData[i]),
                backgroundColor: "rgba(239, 68, 68, 0.5)",
                borderColor: "rgb(239, 68, 68)",
                borderWidth: 1,
              },
            ],
          }
        : {
            labels: months,
            datasets: [
              {
                label: "Standard / Low Risk Profiles",
                data: lowRiskData,
                backgroundColor: "rgba(34, 197, 94, 0.5)",
                borderColor: "rgb(34, 197, 94)",
                borderWidth: 1,
              },
              {
                label: "Moderate Risk / Caution",
                data: modRiskData,
                backgroundColor: "rgba(234, 179, 8, 0.5)",
                borderColor: "rgb(234, 179, 8)",
                borderWidth: 1,
              },
              {
                label: "High Risk / SCARs warning",
                data: highRiskData,
                backgroundColor: "rgba(239, 68, 68, 0.5)",
                borderColor: "rgb(239, 68, 68)",
                borderWidth: 1,
              },
            ],
          };

  const pgxResultsBarData = {
    labels: months,
    datasets: [
      {
        label: "Negative HLA-B*58:01",
        data: lowRiskData,
        backgroundColor: "rgba(59, 130, 246, 0.5)",
        borderColor: "rgb(59, 130, 246)",
        borderWidth: 1,
      },
      {
        label: "Positive HLA-B*58:01",
        data: highRiskData,
        backgroundColor: "rgba(168, 85, 247, 0.5)",
        borderColor: "rgb(168, 85, 247)",
        borderWidth: 1,
      },
    ],
  };

  const pgxRecommendationsBarData = {
    labels: months,
    datasets: [
      {
        label: "Testing Non-Required",
        data: lowRiskData,
        backgroundColor: "rgba(34, 197, 94, 0.5)",
        borderColor: "rgb(34, 197, 94)",
        borderWidth: 1,
      },
      {
        label: "Testing Required",
        data: highRiskData,
        backgroundColor: "rgba(239, 68, 68, 0.5)",
        borderColor: "rgb(239, 68, 68)",
        borderWidth: 1,
      },
    ],
  };

  const chartTextColor = isDark ? "#ffffff" : "#000000";
  const chartGridColor = isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.08)";

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: chartTextColor,
          font: { family: "ui-monospace" },
          boxWidth: 15,
        },
      },
    },
    scales: {
      y: {
        ticks: { color: chartTextColor, stepSize: 1 },
        grid: { color: chartGridColor },
      },
      x: {
        ticks: { color: chartTextColor },
        grid: { color: chartGridColor },
      },
    },
  };

  const tabs = [
    "All Overview",
    "PGx Analysis",
    "NoG-ASCAR Models",
    "GenetiRx Module",
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-4">
          <div className="p-3 glass rounded-xl text-neon-blue glow-blue">
            <Database className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-widest uppercase">
              <span className="text-slate-400">History</span>{" "}
              <span className="text-neon-blue">Dashboard</span>
            </h1>
            <p className="text-sm font-mono text-neon-blue mt-1 uppercase tracking-widest">
              Patient record logs
            </p>
          </div>
        </div>
      </div>

      {/* Module Filters */}
      <div className="flex flex-wrap gap-2 mb-5 bg-slate-950/50 p-2 rounded-xl border border-slate-700/50 glow-blue">
        <div className="flex items-center px-4 border-r border-slate-600/80">
          <Filter className="w-4 h-4 text-slate-300" />
        </div>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            className={`px-4 py-2 font-mono text-sm uppercase tracking-widest rounded-lg transition-all ${
              activeTab === tab
                ? "bg-neon-blue text-blue-950/80 font-bold shadow-[0_0_15px_rgba(0,179,255,0.3)]"
                : "bg-transparent text-slate-300 hover:bg-blue-950/30 hover:text-blue-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "All Overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <div className="glass p-4 rounded-xl flex items-center justify-between border border-blue-500/30 bg-slate-900/50 transition-all group glow-blue">
            <div>
              <div className="text-neon-blue text-xs font-mono uppercase mb-2 opacity-80">
                Total Usage
              </div>
              <div className="text-3xl font-bold text-neon-blue drop-shadow-[0_0_10px_rgba(0,179,255,0.5)]">
                {allTotalAnalyses}
              </div>
            </div>
            <Database className="w-8 h-8 text-neon-blue opacity-80 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="glass p-4 rounded-xl flex items-center justify-between border border-purple-500/30 bg-slate-900/50 transition-all group glow-purple">
            <div>
              <div className="text-neon-purple text-xs font-mono uppercase mb-2 opacity-80">
                PGx Analysis
              </div>
              <div className="text-3xl font-bold text-neon-purple drop-shadow-[0_0_10px_rgba(192,132,252,0.3)]">
                {pgxCount}
              </div>
            </div>
            <Activity className="w-8 h-8 text-neon-purple opacity-80 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="glass p-4 rounded-xl flex items-center justify-between border border-blue-500/30 bg-slate-900/50 transition-all group glow-blue">
            <div>
              <div className="text-neon-blue text-xs font-mono uppercase mb-2 opacity-80">
                NoG-ASCAR Score
              </div>
              <div className="text-3xl font-bold text-neon-blue drop-shadow-[0_0_10px_rgba(0,179,255,0.1)]">
                {nogAscarCount}
              </div>
            </div>
            <GitBranch className="w-8 h-8 text-neon-blue opacity-80 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="glass p-4 rounded-xl flex items-center justify-between border border-green-500/30 bg-slate-900/50 transition-all group glow-green">
            <div>
              <div className="text-green-400 text-xs font-mono uppercase mb-2 opacity-80">
                GenetiRx Module
              </div>
              <div className="text-3xl font-bold text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                {genetirxCount}
              </div>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500 opacity-80 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      )}

      {activeTab !== "All Overview" && (
        <div className={`grid grid-cols-1 md:grid-cols-2 ${activeTab === "PGx Analysis" ? "lg:grid-cols-5" : "lg:grid-cols-4"} gap-4 mb-5`}>
          <div className="glass p-4 rounded-xl flex items-center justify-between border border-blue-500/30 bg-blue-900/5 transition-all group glow-blue">
            <div>
              <div className="text-neon-blue text-xs font-mono uppercase mb-2 opacity-80">
                Total Analyses
              </div>
              <div className="text-3xl font-bold text-neon-blue drop-shadow-[0_0_10px_rgba(0,179,255,0.5)]">
                {totalAnalyses}
              </div>
            </div>
            <GitBranch className="w-8 h-8 text-neon-blue opacity-80 group-hover:opacity-100 transition-opacity" />
          </div>

          {activeTab === "GenetiRx Module" ? (
            <>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-red-500/30 bg-red-900/10 transition-all lg:col-span-1.5 group glow-red">
                <div>
                  <div className="text-red-400 text-xs font-mono uppercase mb-2 opacity-80">
                    HLA-B*58:01 Testing Required
                  </div>
                  <div className="text-3xl font-bold text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                    {trueHighRiskCount + modRiskCount}
                  </div>
                </div>
                <ShieldAlert className="w-8 h-8 text-red-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-green-500/30 bg-green-900/10 transition-all lg:col-span-1.5 group glow-green">
                <div>
                  <div className="text-green-400 text-xs font-mono uppercase mb-2 opacity-80">
                    Testing Non-Required
                  </div>
                  <div className="text-3xl font-bold text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                    {standardCleared}
                  </div>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
            </>
          ) : activeTab === "PGx Analysis" ? (
            <>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-purple-500/30 bg-purple-900/10 transition-all group glow-purple">
                <div>
                  <div className="text-purple-400 text-xs font-mono uppercase mb-2 opacity-80">
                    Positive HLA-B*58:01
                  </div>
                  <div className="text-3xl font-bold text-purple-500 drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                    {trueHighRiskCount}
                  </div>
                </div>
                <Activity className="w-8 h-8 text-purple-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-blue-500/30 bg-blue-900/10 transition-all group glow-blue">
                <div>
                  <div className="text-blue-400 text-xs font-mono uppercase mb-2 opacity-80">
                    Negative HLA-B*58:01
                  </div>
                  <div className="text-3xl font-bold text-blue-500 drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                    {standardCleared}
                  </div>
                </div>
                <Activity className="w-8 h-8 text-blue-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-red-500/30 bg-red-900/10 transition-all group glow-red">
                <div>
                  <div className="text-red-400 text-xs font-mono uppercase mb-2 opacity-80">
                    Testing Required
                  </div>
                  <div className="text-3xl font-bold text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                    {trueHighRiskCount}
                  </div>
                </div>
                <ShieldAlert className="w-8 h-8 text-red-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-green-500/30 bg-green-900/10 transition-all group glow-green">
                <div>
                  <div className="text-green-400 text-xs font-mono uppercase mb-2 opacity-80">
                    Testing Non-Required
                  </div>
                  <div className="text-3xl font-bold text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                    {standardCleared}
                  </div>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
            </>
          ) : (
            <>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-red-500/30 bg-red-900/10 transition-all group glow-red">
                <div>
                  <div className="text-red-400 text-xs font-mono uppercase mb-2 opacity-80">
                    High Risk (SCARs)
                  </div>
                  <div className="text-3xl font-bold text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                    {trueHighRiskCount}
                  </div>
                </div>
                <ShieldAlert className="w-8 h-8 text-red-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-yellow-500/30 bg-yellow-900/10 transition-all group glow-yellow">
                <div>
                  <div className="text-yellow-400 text-xs font-mono uppercase mb-2 opacity-80">
                    Moderate Risk
                  </div>
                  <div className="text-3xl font-bold text-yellow-500 drop-shadow-[0_0_10px_rgba(234,179,8,0.3)]">
                    {modRiskCount}
                  </div>
                </div>
                <Activity className="w-8 h-8 text-yellow-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="glass p-4 rounded-xl flex items-center justify-between border border-green-500/30 bg-green-900/10 transition-all group glow-green">
                <div>
                  <div className="text-green-400 text-xs font-mono uppercase mb-2 opacity-80">
                    Standard / Low Risk
                  </div>
                  <div className="text-3xl font-bold text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                    {standardCleared}
                  </div>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
            </>
          )}
        </div>
      )}

      {activeHistory.length > 0 ||
      activeTab === "GenetiRx Module" ||
      activeTab === "NoG-ASCAR Models" ? (
        <>
          {activeTab === "PGx Analysis" ? (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                <div className="glass p-5 rounded-2xl h-[320px] lg:col-span-2 shadow-[0_0_25px_rgba(0,179,255,0.1)] border border-purple-500/15 glow-purple">
                  <h3 className="text-sm font-mono uppercase text-black dark:text-white mb-4 border-b border-slate-700/60 pb-2">
                    HLA-B*58:01 Results Distribution
                  </h3>
                  <div className="h-[240px] flex justify-center">
                    <Doughnut
                      data={pgxResultsDoughnutData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: "bottom", labels: { color: chartTextColor } },
                        },
                      }}
                    />
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl h-[320px] lg:col-span-3 shadow-[0_0_25px_rgba(0,179,255,0.1)] border border-purple-500/15 glow-purple">
                  <h3 className="text-sm font-mono uppercase text-black dark:text-white mb-4 border-b border-slate-700/60 pb-2">
                    Results Frequency (Monthly)
                  </h3>
                  <div className="h-[240px]">
                    <Bar data={pgxResultsBarData} options={chartOptions} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                <div className="glass p-5 rounded-2xl h-[320px] lg:col-span-2 shadow-[0_0_25px_rgba(0,179,255,0.1)] border border-red-500/15 glow-red">
                  <h3 className="text-sm font-mono uppercase text-black dark:text-white mb-4 border-b border-slate-700/60 pb-2">
                    Testing Recommendation Distribution
                  </h3>
                  <div className="h-[240px] flex justify-center">
                    <Doughnut
                      data={pgxRecommendationsDoughnutData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: "bottom", labels: { color: chartTextColor } },
                        },
                      }}
                    />
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl h-[320px] lg:col-span-3 shadow-[0_0_25px_rgba(0,179,255,0.1)] border border-red-500/15 glow-red">
                  <h3 className="text-sm font-mono uppercase text-black dark:text-white mb-4 border-b border-slate-700/60 pb-2">
                    Recommendation Frequency (Monthly)
                  </h3>
                  <div className="h-[240px]">
                    <Bar data={pgxRecommendationsBarData} options={chartOptions} />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
              <div className="glass p-5 rounded-2xl h-[320px] lg:col-span-2 shadow-[0_0_25px_rgba(0,179,255,0.1)] border border-blue-500/15 glow-blue">
                <h3 className="text-sm font-mono uppercase text-black dark:text-white mb-4 border-b border-slate-700/60 pb-2">
                  {activeTab === "All Overview" ? "Module Usage Distribution" : "Risk Stratification Distribution"}
                </h3>
                <div className="h-[240px] flex justify-center">
                  <Doughnut
                    data={activeTab === "All Overview" ? allOverviewDoughnutData : doughnutData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: "bottom",
                          labels: { color: chartTextColor },
                        },
                      },
                    }}
                  />
                </div>
              </div>

              <div
                className="glass p-5 rounded-2xl h-[320px] lg:col-span-3 shadow-[0_0_25px_rgba(0,179,255,0.1)] border border-blue-500/15 glow-blue"
              >
                <h3 className="text-sm font-mono uppercase text-black dark:text-white mb-4 border-b border-slate-700/60 pb-2">
                  Analysis Frequency (Monthly)
                </h3>
                <div className="h-[240px]">
                  <Bar data={barData} options={chartOptions} />
                </div>
              </div>
            </div>
          )}

          <div className="glass rounded-2xl overflow-hidden mt-5 border border-blue-500/15 shadow-[0_0_25px_rgba(0,179,255,0.1)] glow-blue">
            <div className="p-3 border-b border-slate-600/80 bg-slate-950/50 flex justify-between items-center">
              <h3 className="text-sm font-mono uppercase text-white tracking-widest">
                {activeTab === "All Overview"
                  ? "System Analyses Logs"
                  : `${activeTab} Logs`}
              </h3>
            </div>
            <div className="overflow-x-auto min-h-[250px]">
              <table className="w-full text-sm text-left font-mono">
                <thead className="text-xs text-blue-400/70 uppercase bg-slate-950/80 border-b border-slate-700/60">
                  <tr>
                    <th className="px-4 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Source Module</th>
                    <th className="px-4 py-3">Key Parameters</th>
                    <th className="px-4 py-3">Status & Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {activeHistory.length > 0 ? (
                    activeHistory
                      .slice(
                        (currentPage - 1) * itemsPerPage,
                        currentPage * itemsPerPage,
                      )
                      .map((record) => (
                        <tr
                          key={record.id}
                          onClick={() => setSelectedRecord(record)}
                          className="border-b border-slate-700/50 hover:bg-blue-950/30 hover:shadow-[inset_0_0_20px_rgba(34,211,238,0.05)] transition-colors cursor-pointer relative group"
                          title="Click to view details"
                        >
                          <td className="px-4 py-3 font-bold text-neon-blue">
                            {record.id}
                          </td>
                          <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                            {formatDate(record.timestamp)}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-slate-900/50 border border-slate-500 rounded text-xs text-slate-200 whitespace-nowrap">
                              {record.module}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-200 text-xs">
                            {record.module === "PGx Analysis" ? (
                              <div>
                                Alleles:{" "}
                                <span className="text-neon-purple font-bold">
                                  {record.data?.allele1} /{" "}
                                  {record.data?.allele2}
                                </span>
                              </div>
                            ) : record.module === "GenetiRx Module" ? (
                              <div className="flex flex-col gap-1">
                                <div>
                                  Clinical Score:{" "}
                                  <span className="text-neon-blue font-bold">
                                    {record.result?.score} pts
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  Factors:{" "}
                                  {
                                    Object.values(record.data || {}).filter(
                                      (v) => v === true,
                                    ).length
                                  }{" "}
                                  pos
                                </div>
                              </div>
                            ) : (
                              <div>
                                Score:{" "}
                                <span className="text-neon-blue font-bold">
                                  {record.result?.score}%
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-col gap-1.5">
                            {record.module === "PGx Analysis" ? (
                              record.result?.riskLevel?.includes("HIGH") ? (
                                <>
                                  <span className="px-2 py-1 rounded text-xs border bg-red-500/20 text-red-400 border-red-500/50 whitespace-nowrap w-fit">
                                    POSITIVE HLA-B*58:01
                                  </span>
                                  <span className="px-2 py-1 rounded text-[10px] border bg-red-500/10 text-red-400/90 border-red-500/30 whitespace-nowrap w-fit font-mono">
                                    ⚠ HLA-B*58:01 Testing Required
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className="px-2 py-1 rounded text-xs border bg-green-500/20 text-green-400 border-green-500/50 whitespace-nowrap w-fit">
                                    NEGATIVE HLA-B*58:01
                                  </span>
                                  <span className="px-2 py-1 rounded text-[10px] border bg-green-500/10 text-green-400/90 border-green-500/30 whitespace-nowrap w-fit font-mono">
                                    ✓ Testing Non-Required
                                  </span>
                                </>
                              )
                            ) : record.result?.riskLevel?.includes("HIGH") ? (
                              <span className="px-2 py-1 rounded text-xs border bg-red-500/20 text-red-400 border-red-500/50 whitespace-nowrap w-fit">
                                HIGH RISK
                              </span>
                            ) : record.result?.riskLevel?.includes(
                                "MODERATE",
                              ) ? (
                              <span className="px-2 py-1 rounded text-xs border bg-yellow-500/20 text-yellow-400 border-yellow-500/50 whitespace-nowrap w-fit">
                                MODERATE RISK
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded text-xs border bg-green-500/20 text-green-400 border-green-500/50 whitespace-nowrap w-fit">
                                STANDARD / LOW
                              </span>
                            )}
                            </div>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-4 py-8 text-center text-slate-400 uppercase tracking-widest bg-slate-950/60/20"
                      >
                        No history records found for {activeTab}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination Controls */}
            {activeHistory.length > itemsPerPage && (
              <div className="flex justify-between items-center p-4 border-t border-slate-700/60 bg-slate-950/50">
                <span className="text-xs text-slate-400 font-mono">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, activeHistory.length)}{" "}
                  of {activeHistory.length} Entries
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="px-3 py-1 font-mono text-xs uppercase tracking-widest bg-blue-950/30 text-blue-400 border border-blue-500/30 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neon-blue hover:text-black transition-colors"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 font-mono text-xs text-slate-300 flex items-center">
                    Page {currentPage} of{" "}
                    {Math.ceil(activeHistory.length / itemsPerPage)}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(
                          prev + 1,
                          Math.ceil(activeHistory.length / itemsPerPage),
                        ),
                      )
                    }
                    disabled={
                      currentPage ===
                      Math.ceil(activeHistory.length / itemsPerPage)
                    }
                    className="px-3 py-1 font-mono text-xs uppercase tracking-widest bg-blue-950/30 text-blue-400 border border-blue-500/30 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neon-blue hover:text-black transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="glass rounded-2xl p-8 mt-5 border border-slate-600/80 flex flex-col items-center justify-center min-h-[300px]">
          <Database className="w-16 h-16 text-slate-500 mb-4 opacity-50" />
          <h2 className="text-xl font-bold uppercase text-slate-300 tracking-widest mb-2">
            No Records Found
          </h2>
          <p className="text-slate-400 font-mono text-center max-w-md">
            No historical analyses have been recorded for this module query node
            yet.
          </p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass w-full max-w-3xl rounded-2xl border border-slate-600/80 p-6 max-h-[90vh] overflow-y-auto shadow-[0_0_50px_rgba(0,179,255,0.1)]">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-600/80">
              <div>
                <h2 className="text-2xl text-white font-black tracking-widest uppercase">
                  {selectedRecord.module}{" "}
                  <span className="text-neon-blue">Details</span>
                </h2>
                <p className="text-[10px] text-blue-400/60 font-mono mt-1 uppercase tracking-widest leading-none">
                  Transaction ID: {selectedRecord.id}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-neon-blue/20 text-neon-blue border border-neon-blue/30 rounded-lg hover:bg-neon-blue hover:text-black transition-all duration-300 font-mono text-xs uppercase tracking-widest group"
                  title="Download PDF Report"
                >
                  <Download className="w-4 h-4 group-hover:animate-bounce" />
                  <span>Export PDF</span>
                </button>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-2 text-slate-300 hover:text-white hover:bg-slate-900/50 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="space-y-6 p-1">
              <div className="flex gap-4">
                <div className="bg-slate-950/60 px-4 py-2 rounded-lg border border-slate-600/80 font-mono text-xs text-slate-300">
                  Timestamp:{" "}
                  <span className="text-white ml-2">
                    {formatDate(selectedRecord.timestamp)}
                  </span>
                </div>
              </div>

              {renderDetailCard("Input Data Parameters", selectedRecord.data)}
              {renderDetailCard(
                "Analysis Results & Recommendations",
                selectedRecord.result,
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hidden Print Template - Medical Tabular Structure */}
      {selectedRecord && (
        <div
          className="absolute top-0 left-0 opacity-0 pointer-events-none z-[-1]"
          aria-hidden="true"
        >
          <div
            ref={printRef}
            className="dark w-[210mm] bg-white text-slate-900 overflow-hidden"
            style={{
              minHeight: "fit-content",
              fontFamily: "'Sarabun', sans-serif",
              paddingTop: "25mm",
              paddingBottom: "20mm",
              paddingLeft: "30mm",
              paddingRight: "20mm",
            }}
          >
            {/* Header: Formal Branding */}
            <div
              ref={headerRef}
              className="flex items-center gap-6 mb-6 pb-4 border-b-2 border-slate-900 bg-white"
            >
              <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-slate-900 bg-slate-950 flex items-center justify-center p-1">
                <img
                  src="/logo.png"
                  alt="Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-baseline">
                  <h1
                    className="text-2xl font-black text-slate-950 tracking-tighter uppercase leading-none"
                    style={{ fontFamily: "'Sarabun', sans-serif" }}
                  >
                    Geneti<span className="text-blue-800">Rx</span>
                  </h1>
                  <div className="text-right">
                    <div className="text-[7px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                      Diagnostic Ref-ID
                    </div>
                    <div className="text-xs font-black text-slate-900 mt-0.5">
                      {selectedRecord.id.substring(0, 16).toUpperCase()}
                    </div>
                  </div>
                </div>
                <div className="mt-1 flex justify-between items-center text-slate-500 border-t border-slate-100 pt-1">
                  <p className="text-[7px] font-bold uppercase tracking-[0.15em]">
                    Precision Medical Analysis Report
                  </p>
                  <p className="text-[7px] font-bold uppercase tracking-tight italic">
                    Certified: {formatDate(selectedRecord.timestamp)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white">
              {/* Block 1: Case Info */}
              <div ref={caseInfoRef} className="mb-6">
                <h2 className="text-[9px] font-black text-white bg-slate-950 uppercase tracking-[0.2em] px-3 py-1 mb-0.5">
                  1. Clinical Case Overview
                </h2>
                <div className="grid grid-cols-2 border border-slate-950">
                  <div className="p-3 border-r border-slate-950">
                    <div className="text-[6px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                      Authenticated Investigator
                    </div>
                    <div className="text-sm font-black text-slate-950 uppercase">
                      {user?.name || "Sachjawat"}
                    </div>
                    <div className="text-[7px] text-slate-500 font-bold uppercase mt-0.5">
                      Title: Chief Pharmacological Analyst
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-[6px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                      Diagnostic Protocol
                    </div>
                    <div className="text-sm font-black text-slate-950 uppercase">
                      {selectedRecord.module}
                    </div>
                    <div className="text-[7px] text-slate-500 font-bold uppercase mt-0.5">
                      Methodology: GenetiRx Engine v2.0
                    </div>
                  </div>
                </div>
              </div>

              {/* Block 2: Medical Parameters Table */}
              <div ref={paramTableRef} className="mb-6">
                <h2 className="text-[9px] font-black text-white bg-slate-950 uppercase tracking-[0.2em] px-3 py-1 mb-0.5">
                  2. Clinical Parameters Assessment
                </h2>
                <table className="w-full border-collapse border border-slate-950 text-left">
                  <thead className="bg-slate-50 text-[7px] font-black text-slate-900 border-b border-slate-950 uppercase tracking-widest">
                    <tr>
                      <th className="p-2 border-r border-slate-950">
                        Analysis Parameter
                      </th>
                      <th className="p-2 border-r border-slate-950">
                        Result Value
                      </th>
                      <th className="p-2">Reference / Unit</th>
                    </tr>
                  </thead>
                  <tbody className="text-[10px] text-slate-950 font-medium">
                    {selectedRecord.data &&
                      Object.entries(selectedRecord.data)
                        .filter(
                          ([key]) =>
                            ![
                              "color",
                              "bg",
                              "icon",
                              "border",
                              "chart",
                              "glow",
                              "shadow",
                            ].some((i) => key.toLowerCase().includes(i)),
                        )
                        .map(([key, value], idx) => (
                          <tr
                            key={key}
                            className={
                              idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                            }
                          >
                            <td className="p-2 border-r border-slate-200 uppercase font-black tracking-tighter text-[8px]">
                              {key === "mdrd" || key === "mdrdegfr"
                                ? "MDRD eGFR"
                                : key
                                    .replace(/([A-Z])/g, " $1")
                                    .trim()
                                    .toUpperCase()}
                            </td>
                            <td className="p-2 border-r border-slate-200 font-black">
                              {Array.isArray(value)
                                ? value.join(", ")
                                : String(value)}
                            </td>
                            <td className="p-2 italic text-slate-500 font-bold">
                              {getUnit(key)}
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>

              {/* Block 3: Interpretation Assessment */}
              <div ref={clinicalBlockRef} className="mb-6">
                <h2 className="text-[9px] font-black text-white bg-slate-950 uppercase tracking-[0.2em] px-3 py-1 mb-0.5">
                  3. Clinical Interpretation & Risk Profile
                </h2>
                <div className="border border-slate-950 p-6">
                  <div className="flex justify-between items-end mb-4 border-b border-slate-200 pb-3">
                    <div>
                      <div className="text-[6px] font-black text-slate-400 uppercase tracking-widest mb-1.5 leading-none">
                        Diagnostic Result Level
                      </div>
                      <div
                        className={`text-2xl font-black ${
                          selectedRecord.result?.riskLevel?.includes("HIGH")
                            ? "text-red-900"
                            : selectedRecord.result?.riskLevel?.includes(
                                  "MODERATE",
                                )
                              ? "text-amber-900"
                              : "text-emerald-900"
                        } uppercase tracking-tighter`}
                      >
                        {selectedRecord.result?.riskLevel || "Standard Profile"}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-[6px] font-black text-slate-400 uppercase tracking-widest mb-1.5 leading-none">
                        Clinical Recommendation
                      </div>
                      <h4 className="text-base font-black text-slate-950 mb-2 leading-tight">
                        {selectedRecord.result?.recommendation}
                      </h4>
                      <p className="text-[11px] leading-relaxed text-slate-700 text-justify font-medium">
                        {selectedRecord.result?.details}
                      </p>
                    </div>

                    {selectedRecord.data?.concomitantMeds && (
                      <div className="pt-3 border-t border-slate-200">
                        <div className="text-[6px] font-black text-slate-400 uppercase tracking-widest mb-1.5 leading-none">
                          Concurrent Medication List
                        </div>
                        <div className="text-[9px] text-slate-900 font-bold italic p-2 bg-slate-50">
                          Identified Substances:{" "}
                          <span className="text-blue-900 not-italic font-black">
                            {selectedRecord.data.concomitantMeds.join(", ")}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Block 4: Interaction Alerts (Optional) */}
              {selectedRecord.result?.interactionAlerts &&
                selectedRecord.result.interactionAlerts.length > 0 && (
                  <div ref={interactionBlockRef} className="mb-6">
                    <h2 className="text-[9px] font-black text-white bg-red-900 uppercase tracking-[0.2em] px-3 py-1 mb-0.5">
                      4. Pharmacological Interaction Warnings
                    </h2>
                    <div className="border border-red-900 p-4 space-y-3 bg-red-50/10">
                      {selectedRecord.result.interactionAlerts.map(
                        (alert, i) => (
                          <div
                            key={i}
                            className="text-[10px] text-slate-950 leading-relaxed border-l-2 border-red-900 pl-3 py-0.5"
                          >
                            <span
                              className={`font-black uppercase mr-1.5 ${
                                alert.severity === "MAJOR"
                                  ? "text-red-900"
                                  : alert.severity === "MODERATE"
                                    ? "text-amber-900"
                                    : "text-blue-900"
                              }`}
                            >
                              [{alert.severity}] {alert.drug}:
                            </span>
                            <span className="font-medium italic text-slate-700">
                              {alert.message}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}
            </div>

            {/* Pagination Footer Elements (Always Bottom) */}
            <div
              ref={footerRef}
              className="mt-6 pt-4 border-t border-slate-200 flex justify-between text-[6px] text-slate-400 font-black uppercase tracking-[0.3em] bg-white"
            >
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-slate-950 rounded-sm"></div>
                <span>GenetiRx Analytical Intelligence</span>
              </div>
              <span>
                Report Generated for Clinical Use Only - Verification ID:{" "}
                {selectedRecord.id.substring(12, 24)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
