import React from "react";
import { Mail, MapPin } from "lucide-react";

const Contact = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-3 glass rounded-xl text-neon-purple glow-purple shadow-[0_0_30px_rgba(192,132,252,0.15)] transition-all duration-300">
          <Mail className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-widest uppercase transition-colors">
            <span className="text-slate-400">Support</span>{" "}
            <span className="text-neon-purple">Matrix</span>
          </h1>
          <p className="text-sm font-mono mt-1 uppercase tracking-widest transition-colors text-neon-purple">
            Pharmacogenomics Technical and Clinical Contact
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="glass p-8 rounded-2xl glow-purple border border-purple-500/20 shadow-[0_0_30px_rgba(192,132,252,0.12)] hover:border-purple-400/40 transition-all duration-300">
          <h2 className="text-xl font-bold mb-8 text-white flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-neon-purple animate-ping"></span>
            Direct Communications
          </h2>

          <div className="space-y-6">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-950/50 hover:bg-purple-950/30 hover:shadow-[inset_0_0_20px_rgba(192,132,252,0.05)] transition-all duration-300 group">
              <div className="p-3 glass rounded-xl text-neon-purple glow-purple shadow-[0_0_30px_rgba(192,132,252,0.15)] transition-all duration-300">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-purple-400/80 text-xs font-mono uppercase mb-1">
                  Secure Email Channel
                </h4>
                <p className="text-white font-medium">
                  sachjawat.kac@student.mahidol.ac.th
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-950/50 hover:bg-purple-950/30 hover:shadow-[inset_0_0_20px_rgba(192,132,252,0.05)] transition-all duration-300 group">
              <div className="p-3 glass rounded-xl text-neon-purple glow-purple shadow-[0_0_30px_rgba(192,132,252,0.15)] transition-all duration-300">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-purple-400/80 text-xs font-mono uppercase mb-1">
                  Physical Node
                </h4>
                <p className="text-white font-medium leading-relaxed">
                  Division of Pharmacogenomics and Personalized Medicine
                  <br />
                  Department of Pathology <br />
                  Faculty of Medicine
                  <br />
                  Laboratory for Pharmacogenomics Somdech Phra Debaratana
                  Medical Center (SDMC), Ramathibodi Hospital, Mahidol
                  University <br />
                  Bangkok 10400, Thailand <br />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
