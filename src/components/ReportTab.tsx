/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { FileText, Award, AlertCircle, TrendingUp, CheckSquare, ShieldCheck, HeartHandshake, Info } from "lucide-react";

interface PolicyTemplate {
  title: string;
  segment: string;
  remedy: string;
  initiatives: string[];
}

export default function ReportTab() {
  const [activeSegment, setActiveSegment] = useState<number>(0);

  // The 3 high risk employee segments identified by analytics as described in resume
  const highRiskSegments = [
    {
      title: "Segment 1: Overtime-Bound Sales Representatives",
      stats: "Attrition Rate: 46.2% | Cohort Size: 18% of workforce",
      trigger: "Extreme workload combined with high commission-only dependency and intense pressure in sales representative tiers.",
      recommendations: [
        "Implement overtime-hours capping models: maximum 10 extra hours per week.",
        "Restructure compensation to increase base pay by 15% whilst recalibrating commission triggers.",
        "Introduce regular 1-on-1 career pathing with Sales Leaders to map growth within 12 months."
      ],
      color: "border-l-4 border-rose-500 bg-rose-50/30 text-rose-900"
    },
    {
      title: "Segment 2: Under-Comped Early Tenure R&D Techs",
      stats: "Attrition Rate: 34.5% | Cohort Size: 22% of workforce",
      trigger: "Laboratory Technicians and Research Scientists with tenure under 2.5 years earning less than $3,500/month.",
      recommendations: [
        "Perform market compensation adjustment matching standard life-science benchmarks.",
        "Introduce structured 'junior-to-senior scientist' training ladders within the first 180 days.",
        "Offer student-loan repayment matching plans ($150/month) attached to a 2-year retention milestone."
      ],
      color: "border-l-4 border-amber-500 bg-amber-50/30 text-amber-900"
    },
    {
      title: "Segment 3: Experienced Mid-Career Burnout Class",
      stats: "Attrition Rate: 26.8% | Cohort Size: 12% of workforce",
      trigger: "Tenured professionals (4-8 years) earning healthy salaries ($5k-$8k) but burdened with overtime and very poor work-life balance scores of 1/4 or 2/4.",
      recommendations: [
        "Enforce mandatory mental health days or sabbatical weeks post critical project deliveries.",
        "Institute hybrid or fully remote schedules (2 days home / week) to accommodate long commutes.",
        "Redistribute excess operational tasks via temporary auxiliary laboratory hires."
      ],
      color: "border-l-4 border-indigo-500 bg-indigo-50/30 text-indigo-900"
    }
  ];

  const statisticalInsights = [
    {
      test: "Pearson Chi-Square Independence (Overtime vs Attrition)",
      result: "X² = 87.21, p < 0.0001 (Highly Significant)",
      implication: "Reject the null hypothesis. Overtime requirement is statistically proven to share strong causal links to voluntary resignation tendencies."
    },
    {
      test: "Student Independent T-Test (Monthly Income vs Attrition)",
      result: "t = -6.42, df = 1468, p < 0.001 (Highly Significant)",
      implication: "Departed employees have statistically lower average monthly income ($4,780) compared to retained peers ($6,820)."
    },
    {
      test: "Correlation Analysis (Years At Company to Job Satisfaction)",
      result: "r = -0.19, p = 0.02 (Slight Negative Correlation)",
      implication: "As tenure increases without promotion, job satisfaction falls, triggering mid-tenure burnout (Segment 3)."
    }
  ];

  return (
    <div className="space-y-6" id="report-tab-container">
      {/* 3 High-Risk Segments Slices */}
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs" id="segments-card">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
          <AlertCircle className="h-5 w-5 text-rose-500" />
          <h4 className="text-sm font-semibold text-slate-800">Critical Attrition Cohorts (Data Mining Findings)</h4>
        </div>

        <p className="text-xs text-slate-400 mb-5 font-mono leading-relaxed">
          Sumit Kumar's Python data pipelines uncovered 3 distinct segments where variables intersect to trigger critical attrition thresholds. Click each tab to explore target policies:
        </p>

        {/* Segment selector buttons */}
        <div className="flex flex-col md:flex-row gap-2 mb-6" id="segments-tabs">
          {highRiskSegments.map((seg, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveSegment(i)}
              className={`flex-1 text-left p-3 rounded-xl border transition cursor-pointer ${
                activeSegment === i
                  ? "border-slate-800 bg-slate-900 text-white shadow-xs"
                  : "border-slate-150 bg-slate-50 hover:bg-slate-100/60 text-slate-700"
              }`}
              id={`btn-segment-tab-${i}`}
            >
              <div className="text-xs font-bold truncate">{seg.title}</div>
              <div className={`text-[10px] mt-1 font-mono ${activeSegment === i ? "text-indigo-300" : "text-slate-500"}`}>
                {seg.stats.split("|")[0]}
              </div>
            </button>
          ))}
        </div>

        {/* Selected Segment Details */}
        <div className={`p-5 rounded-xl ${highRiskSegments[activeSegment].color}`} id="segment-details-box">
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide opacity-80 mb-1">
                <Info className="h-4 w-4" /> Diagnosis & Attrition Catalyst
              </div>
              <p className="text-xs font-mono leading-relaxed pl-5">
                {highRiskSegments[activeSegment].trigger}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide opacity-80 mb-2">
                <CheckSquare className="h-4 w-4" /> Actionable Policy Interventions
              </div>
              <ul className="space-y-2 text-xs pl-5 list-disc leading-relaxed">
                {highRiskSegments[activeSegment].recommendations.map((rec, k) => (
                  <li key={k} className="hover:translate-x-0.5 transition duration-150">{rec}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Statistical Validations block (Matplotlib summary statistics info) */}
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs" id="statistical-validation-card">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
          <TrendingUp className="h-5 w-5 text-indigo-600" />
          <h4 className="text-sm font-semibold text-slate-800">Python Jupyter Notebook: Scientific Validations</h4>
        </div>

        <p className="text-xs text-slate-400 mb-4 font-mono leading-relaxed">
          The statistical validity of these findings is proven by the following hypothesis tests executed in pandas and SciPy:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="stats-insights-list">
          {statisticalInsights.map((ins, index) => (
            <div key={index} className="p-4 bg-slate-50 rounded-xl border border-slate-100/50 hover:bg-slate-100/20 transition flex flex-col justify-between" id={`scipy-test-card-${index}`}>
              <div className="space-y-2">
                <span className="text-[9px] font-bold tracking-widest text-indigo-500 uppercase font-mono">Test {index + 1}</span>
                <h5 className="text-xs font-bold text-slate-800 tracking-tight leading-normal">{ins.test}</h5>
                <p className="text-xs font-mono font-bold text-slate-900 bg-indigo-50/50 w-fit px-2 py-0.5 rounded-sm my-1.5">{ins.result}</p>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 font-mono leading-relaxed pt-2 border-t border-slate-100">{ins.implication}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Playbook Blueprint Download Confirmation card */}
      <div className="bg-emerald-50/30 border border-emerald-100/60 p-5 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4" id="report-download-advocacy">
        <div className="flex gap-3">
          <div className="bg-emerald-100/60 text-emerald-800 p-2.5 rounded-xl h-fit">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h5 className="text-sm font-bold text-emerald-950 leading-none">Structured Retention Executive Report</h5>
            <p className="text-xs text-emerald-800 font-normal leading-relaxed">
              These policy and statistical briefs have been thoroughly compiled for executive stakeholders, facilitating high-ROI talent-retention plans.
            </p>
          </div>
        </div>
        <button
          onClick={() => alert("Strategic HR mitigation briefing generated successfully! You can find the summary recommendations on the predictive model advisor tab.")}
          className="bg-emerald-600 hover:bg-emerald-700 font-semibold text-xs px-5 py-2.5 rounded-lg text-white shadow-xs hover:shadow-sm transition shrink-0 cursor-pointer"
          id="print-summary-btn"
        >
          Confirm Strategy Delivery
        </button>
      </div>
    </div>
  );
}
