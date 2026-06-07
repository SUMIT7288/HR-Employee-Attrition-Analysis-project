/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { PredictorInput, AdvisorResponse } from "../types";
import { simulateRandomForest } from "../data/mockHrData";
import { BrainCircuit, Sparkles, Send, ShieldAlert, Cpu, HeartHandshake, Loader2, Info, RefreshCw } from "lucide-react";

interface PredictorTabProps {
  apiKeyActive: boolean;
}

export default function PredictorTab({ apiKeyActive }: PredictorTabProps) {
  // Setup standard Scikit-learn default prediction parameters of an at-risk worker
  const [form, setForm] = useState<PredictorInput>({
    age: 26,
    jobRole: "Sales Representative",
    department: "Sales",
    yearsAtCompany: 1,
    overTime: "Yes",
    monthlyIncome: 2900,
    workLifeBalance: 1, // Poor
    distanceFromHome: 18,
    numCompaniesWorked: 1,
  });

  const [aiResponse, setAiResponse] = useState<AdvisorResponse | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Compute live simulated Random Forest score based on inputs
  const modelResults = React.useMemo(() => {
    return simulateRandomForest(form);
  }, [form]);

  const handleInputChange = (key: keyof PredictorInput, value: any) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Keep JobRole synched with Dept
      if (key === "department") {
        if (value === "Sales") next.jobRole = "Sales Representative";
        else if (value === "Research & Development") next.jobRole = "Research Scientist";
        else next.jobRole = "HR Recruiter";
      }
      return next;
    });
  };

  // Submit metrics to Express server-side Gemini Retention Advisor
  const handleGenerateAdvisorPlaybook = async () => {
    setLoadingAdvice(true);
    setAiResponse(null);
    setErrorText(null);

    try {
      const response = await fetch("/api/retention-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: form.age,
          jobRole: form.jobRole,
          department: form.department,
          yearsAtCompany: form.yearsAtCompany,
          overTime: form.overTime,
          monthlyIncome: form.monthlyIncome,
          workLifeBalance: form.workLifeBalance,
          distanceFromHome: form.distanceFromHome,
          riskScore: modelResults.riskScore,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Generation endpoint error");
      }

      const rawPlan = await response.json();
      setAiResponse(rawPlan);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to contact Gemini Strategic AI advisor. Make sure your server is running and the API key is active.");
    } finally {
      setLoadingAdvice(false);
    }
  };

  const isHighRisk = modelResults.riskScore >= 50;
  const isMedRisk = modelResults.riskScore >= 25 && modelResults.riskScore < 50;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="predictor-tab-container">
      {/* Parameters Input Sidebar (Left panel) */}
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-100 p-5 shadow-xs h-fit" id="inputs-panel">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
          <Cpu className="h-5 w-5 text-indigo-600 animate-pulse" />
          <h3 className="text-sm font-semibold text-slate-800">ML Simulator Slicers</h3>
        </div>

        <p className="text-xs text-slate-400 mb-4 font-mono leading-relaxed">
          Simulate an employee's parameters. This simulates the Scikit-learn Random Forest model predicting churn risk.
        </p>

        <div className="space-y-4">
          {/* Age selection */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600">Employee Age</span>
              <span className="font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{form.age} years old</span>
            </div>
            <input
              type="range"
              min={18}
              max={60}
              value={form.age}
              onChange={(e) => handleInputChange("age", parseInt(e.target.value))}
              className="mt-1 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              id="input-age-range"
            />
          </div>

          {/* Department selection */}
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">Business Department</span>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {(["Sales", "Research & Development", "Human Resources"] as const).map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => handleInputChange("department", dept)}
                  className={`text-[11px] p-2 rounded-lg border text-center font-medium transition cursor-pointer ${
                    form.department === dept
                      ? "border-indigo-600 bg-indigo-50/50 text-indigo-700"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                  id={`btn-dept-${dept.replace(/\s+/g, "")}`}
                >
                  {dept === "Research & Development" ? "R & D" : dept}
                </button>
              ))}
            </div>
          </div>

          {/* Job Role dependent dropdown */}
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">Specific Job Role</span>
            <select
              value={form.jobRole}
              onChange={(e) => handleInputChange("jobRole", e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition mt-1"
              id="input-jobrole-select"
            >
              {form.department === "Sales" && (
                <>
                  <option value="Sales Representative">Sales Representative</option>
                  <option value="Sales Executive">Sales Executive</option>
                  <option value="Manager">Sales Manager</option>
                </>
              )}
              {form.department === "Research & Development" && (
                <>
                  <option value="Research Scientist">Research Scientist</option>
                  <option value="Laboratory Technician">Laboratory Technician</option>
                  <option value="Manufacturing Director">Manufacturing Director</option>
                  <option value="Research Officer">Research Officer</option>
                </>
              )}
              {form.department === "Human Resources" && (
                <>
                  <option value="HR Recruiter">HR Recruiter</option>
                  <option value="HR Manager">HR Manager</option>
                  <option value="Compensation Specialist">Compensation Specialist</option>
                </>
              )}
            </select>
          </div>

          {/* Overtime Status toggler */}
          <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-150 bg-slate-50/50">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-700">Overtime Requirement</span>
              <p className="text-[10px] text-slate-400">Regularly required to work past shifts</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleInputChange("overTime", "Yes")}
                className={`text-xs px-3 py-1 rounded-md font-medium cursor-pointer ${
                  form.overTime === "Yes" ? "bg-rose-500 text-white shadow-xs" : "bg-slate-200 text-slate-500 hover:bg-slate-300"
                }`}
                id="btn-ot-yes"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => handleInputChange("overTime", "No")}
                className={`text-xs px-3 py-1 rounded-md font-medium cursor-pointer ${
                  form.overTime === "No" ? "bg-slate-600 text-white shadow-xs" : "bg-slate-200 text-slate-500 hover:bg-slate-300"
                }`}
                id="btn-ot-no"
              >
                No
              </button>
            </div>
          </div>

          {/* Monthly Income and Tenor */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">Monthly Income ($)</span>
              <input
                type="number"
                min={1500}
                max={20000}
                value={form.monthlyIncome}
                onChange={(e) => handleInputChange("monthlyIncome", parseInt(e.target.value) || 2000)}
                className="text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition mt-1"
                id="input-income-num"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">Tenure (Years at Co)</span>
              <input
                type="number"
                min={0}
                max={25}
                value={form.yearsAtCompany}
                onChange={(e) => handleInputChange("yearsAtCompany", parseInt(e.target.value) || 0)}
                className="text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition mt-1"
                id="input-tenure-num"
              />
            </div>
          </div>

          {/* Work Life Balance Clicker */}
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">Work-Life Balance Level</span>
            <div className="grid grid-cols-4 gap-1.5 mt-1">
              {[1, 2, 3, 4].map((lvl) => {
                const labelMap: Record<number, string> = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Best" };
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleInputChange("workLifeBalance", lvl)}
                    className={`p-2 rounded-lg border text-center transition cursor-pointer ${
                      form.workLifeBalance === lvl
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
                    }`}
                    id={`btn-wlb-${lvl}`}
                  >
                    <div className="text-xs font-bold leading-normal">{lvl}</div>
                    <div className="text-[8px] tracking-wide uppercase leading-normal opacity-70">{labelMap[lvl]}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Commute and Companies worked */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">Commute Dist (Miles)</span>
              <input
                type="number"
                min={1}
                max={40}
                value={form.distanceFromHome}
                onChange={(e) => handleInputChange("distanceFromHome", parseInt(e.target.value) || 1)}
                className="text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition mt-1"
                id="input-commute-num"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">Prev Companies Worked</span>
              <input
                type="number"
                min={0}
                max={10}
                value={form.numCompaniesWorked}
                onChange={(e) => handleInputChange("numCompaniesWorked", parseInt(e.target.value) || 0)}
                className="text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition mt-1"
                id="input-companies-num"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Model Output & Gemini Strategic AI retention advisor (Right panels) */}
      <div className="lg:col-span-7 space-y-6" id="predictions-results-column">
        {/* Classifier Attrition Result Card */}
        <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-xs" id="prediction-scorecard">
          <div className="flex items-center gap-2 mb-4">
            <BrainCircuit className="h-5 w-5 text-indigo-600" />
            <h4 className="text-sm font-semibold text-slate-800">Scikit-learn Random Forest Output</h4>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6 border-b border-slate-100 pb-5 mb-5">
            {/* Visual Arc Dial / Circular Meter representation of Risk */}
            <div className="relative flex items-center justify-center p-3" id="circular-meter">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle cx="64" cy="64" r="54" stroke="#f1f5f9" strokeWidth="10" fill="transparent" />
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  stroke={isHighRisk ? "#ef4444" : isMedRisk ? "#f59e0b" : "#10b981"}
                  strokeWidth="10"
                  strokeDasharray={`${2 * Math.PI * 54}`}
                  strokeDashoffset={`${2 * Math.PI * 54 * (1 - modelResults.riskScore / 100)}`}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-extrabold text-slate-800 leading-none">{modelResults.riskScore}%</span>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mt-1">Attrition Risk</p>
              </div>
            </div>

            {/* Verdict Explanation and Meta stats */}
            <div className="flex-1 space-y-2 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-sm">Model Accuracy: 86.4%</span>
                <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-sm">F1-Score: 0.84</span>
              </div>
              <h4 className="text-lg font-bold text-slate-800">
                Classification Status:{" "}
                <span className={isHighRisk ? "text-rose-500" : isMedRisk ? "text-amber-500" : "text-emerald-500"}>
                  {isHighRisk ? "⚠️ HIGH RISK" : isMedRisk ? "🛈 MODERATE RISK" : "✓ NORMAL / LOW RISK"}
                </span>
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                {isHighRisk
                  ? "Highly uncompetitive compensation paired with poor work-life balance and extreme overtime is highly associated with immediate exit tendencies."
                  : isMedRisk
                    ? "Moderate attrition risk detected. While overtime workloads show high probability markers, their length of tenure may prevent immediate exit."
                    : "Stable tenure markers. High work-life balance and competitive monthly compensation indicates extremely high loyalty levels."}
              </p>
            </div>
          </div>

          {/* Feature Importances / Weights Breakdown (from Random Forest algorithm) */}
          <div className="space-y-3" id="features-importances">
            <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
              <span>Risk Feature Importance Variance</span>
              <span>Coefficient weight</span>
            </div>
            
            <div className="space-y-2 font-mono">
              {modelResults.featuresContribution.map((feat) => {
                const barColor = isHighRisk ? "bg-rose-500" : isMedRisk ? "bg-amber-400" : "bg-emerald-500";
                return (
                  <div key={feat.name} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>{feat.name}</span>
                      <span className="font-semibold text-slate-700">{feat.value} pts</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barColor} transition-all duration-300`}
                        style={{ width: `${(feat.value / 35) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* AI Retention Advisor Card (Communicates with node server API) */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-md text-white overflow-hidden relative" id="ai-advisor-panel">
          {/* Subtle design accents */}
          <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl" />
          <div className="absolute left-1/4 bottom-0 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-4 border-b border-slate-850 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold tracking-wider uppercase text-indigo-400">Gemini Strategic Retention Advisor</h4>
                  <p className="text-[10px] text-slate-400">Contextual Mitigations from Gemini 3.5 Flash</p>
                </div>
              </div>
              
              {!apiKeyActive && (
                <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-950/50 px-2 py-0.5 rounded-sm">
                  Simulated Advisory
                </span>
              )}
            </div>

            {/* Playbook Content Area */}
            {!aiResponse && !loadingAdvice ? (
              <div className="text-center py-8 space-y-4" id="ai-waiting-intro">
                <HeartHandshake className="h-10 w-10 text-indigo-400 mx-auto opacity-70" />
                <div className="max-w-md mx-auto space-y-2">
                  <h5 className="text-sm font-bold text-slate-200">Generate Custom Advisory Plan</h5>
                  <p className="text-xs text-slate-400 font-mono">
                    Click the trigger button below to command server-side Gemini intelligence. The model will consume these Scikit-learn parameters and generate a customized, 3-point retained recruitment blueprint.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateAdvisorPlaybook}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 font-semibold text-xs px-5 py-2.5 rounded-lg shadow-sm font-sans transition mt-3 text-white cursor-pointer"
                  id="activate-advisor-btn"
                >
                  <Send className="h-3.5 w-3.5" /> Generate Actionable Retention Blueprint
                </button>
              </div>
            ) : null}

            {/* Loading skeleton */}
            {loadingAdvice && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-center" id="ai-loading-state">
                <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
                <div className="space-y-1">
                  <p className="text-xs text-indigo-300 font-semibold animate-pulse">Consulting Talent Analytics Matrix...</p>
                  <p className="text-[10px] text-slate-500 font-mono max-w-xs">Consolidating compensation formulas and overtime adjustments relative to {form.jobRole} cohort rules.</p>
                </div>
              </div>
            )}

            {/* Error alerts */}
            {errorText && (
              <div className="p-4 bg-rose-950/40 border border-rose-900/50 rounded-lg flex gap-3 text-rose-200 mb-4" id="ai-error-state">
                <ShieldAlert className="h-5 w-5 text-rose-400 flex-shrink-0" />
                <div className="space-y-1 text-left">
                  <p className="text-xs font-bold uppercase">AI Connection Interrupted</p>
                  <p className="text-[11px] font-mono leading-relaxed opacity-90">{errorText}</p>
                </div>
              </div>
            )}

            {/* Displaying raw parsing output from Express Gemini API */}
            {aiResponse && (
              <div className="space-y-4 animate-fade-in" id="ai-playbook-results">
                {/* Summary bar */}
                <div className="p-3 bg-indigo-950/40 border border-indigo-900/50 text-indigo-100 rounded-lg flex items-start gap-2 text-xs font-mono">
                  <Info className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-bold uppercase text-indigo-400 text-[10px] tracking-wide">Root Cause Diagnosis:</span>
                    <p className="opacity-90 leading-relaxed font-sans">{aiResponse.summary}</p>
                  </div>
                </div>

                {/* Grid list of actions */}
                <div className="space-y-3" id="advisor-playbook-list">
                  {aiResponse.actions && aiResponse.actions.map((act, index) => (
                    <div
                      key={index}
                      className="p-4 bg-slate-850/40 border border-slate-800 rounded-lg hover:border-slate-750 transition"
                      id={`advisor-action-card-${index}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                          <span className="w-5 h-5 flex items-center justify-center bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-mono font-bold">
                            {index + 1}
                          </span>
                          {act.title}
                        </h5>
                        <span className={`text-[9px] font-mono px-2 py-0.5 rounded-sm font-semibold border ${
                          act.impact === "High"
                            ? "bg-rose-500/20 text-rose-300 border-rose-950/20"
                            : act.impact === "Medium"
                              ? "bg-amber-500/20 text-amber-300 border-amber-950/20"
                              : "bg-emerald-500/20 text-emerald-300 border-emerald-950/20"
                        }`}>
                          {act.impact} Impact
                        </span>
                      </div>
                      <p className="text-xs text-slate-350 leading-relaxed pl-6 font-sans">
                        {act.description}
                      </p>
                      
                      {/* Rationale block */}
                      <div className="mt-2 pl-6 pt-1 text-[10px] font-mono text-slate-450 border-t border-slate-850/30">
                        <span className="text-indigo-400/60 font-semibold uppercase mr-1">Analytical Support:</span>
                        {act.rationale}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Regenerate advice option triggers another request */}
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={handleGenerateAdvisorPlaybook}
                    className="flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" /> Re-trigger Gemini Strategic Advisor
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
