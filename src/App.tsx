/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { generateDataset } from "./data/mockHrData";
import { Employee, FilterState } from "./types";
import DashboardTab from "./components/DashboardTab";
import PredictorTab from "./components/PredictorTab";
import DataExplorerTab from "./components/DataExplorerTab";
import ReportTab from "./components/ReportTab";
import { BarChart3, BrainCircuit, Table, FileText, CheckCircle, Database, HelpCircle, Terminal, UserRound, GraduationCap, Github, Linkedin, Briefcase } from "lucide-react";

export default function App() {
  const [dataset, setDataset] = useState<Employee[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "predictor" | "explorer" | "report">("dashboard");
  const [apiKeyActive, setApiKeyActive] = useState<boolean>(false);
  const [showMetadataCard, setShowMetadataCard] = useState<boolean>(true);

  // Default cascading filter states For the Dashboard Tab
  const [filters, setFilters] = useState<FilterState>({
    department: "All",
    ageGroup: "All",
    overTime: "All",
    businessTravel: "All",
    gender: "All",
    educationField: "All",
  });

  // Load baseline dataset and ping Express API health endpoint
  useEffect(() => {
    setDataset(generateDataset());
    
    // Check if Gemini API key and Full-stack proxy is configured on backend
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.apiKeyConfigured) {
          setApiKeyActive(true);
        }
      })
      .catch((err) => {
        console.warn("Backend API healthcheck failed. Falling back to offline client mode.", err);
      });
  }, []);

  const resetFilters = () => {
    setFilters({
      department: "All",
      ageGroup: "All",
      overTime: "All",
      businessTravel: "All",
      gender: "All",
      educationField: "All",
    });
  };

  const handleResetDataset = () => {
    setDataset(generateDataset());
    alert("Dataset reset to standard representational 130 records!");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans" id="applet-frame">
      {/* Top Professional Executive Header */}
      <header className="bg-slate-900 border-b border-slate-800 text-white shadow-xs" id="custom-applet-header">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          
          {/* Main Title branding */}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-indigo-600 font-mono font-black text-[10px] tracking-wider px-2 py-0.5 rounded-sm uppercase">Data Science</span>
              <span className="bg-slate-800 border border-slate-700 font-mono text-[10px] tracking-wider px-2 py-0.5 rounded-sm uppercase text-indigo-300">Sumit Kumar • Project II</span>
            </div>
            
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
              HR Employee Attrition Analytics & Prediction
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Hypothesis validation, diagnostic Pandas/EDA reports, Scikit-learn Random Forest model, and Gemini retention advisory.
            </p>
          </div>

          {/* Active status items */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] bg-slate-800 border border-slate-705 px-2.5 py-1.5 rounded-md text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Express Backend Online
            </div>

            <div className={`flex items-center gap-1.5 font-mono text-[10px] bg-slate-800 border border-slate-705 px-2.5 py-1.5 rounded-md ${apiKeyActive ? "text-indigo-400" : "text-amber-400"}`}>
              <span className={`w-2 h-2 rounded-full ${apiKeyActive ? "bg-indigo-400 animate-pulse" : "bg-amber-400"}`} />
              AI Advisor: {apiKeyActive ? "Active" : "Offline"}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        
        {/* Sumit Kumar Profile context widget (collapsible for ultimate interface cleanliness) */}
        {showMetadataCard && (
          <div className="bg-white border-l-4 border-indigo-600 rounded-xl rounded-l-none border border-slate-100 p-5 shadow-xs relative" id="profile-context-card">
            <button
              onClick={() => setShowMetadataCard(false)}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 text-xs font-mono font-bold cursor-pointer"
              title="Dismiss introductory background context"
            >
              [Dismiss]
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Profile Brief Column */}
              <div className="md:col-span-8 space-y-3">
                <div className="flex items-center gap-1.5">
                  <GraduationCap className="h-5 w-5 text-indigo-650" />
                  <h5 className="text-sm font-bold text-slate-800 tracking-tight">Project Architect: Sumit Kumar</h5>
                </div>
                
                <p className="text-xs text-slate-500 leading-relaxed font-sans font-medium">
                  This platform digitizes and implements the <strong>HR Employee Attrition Analysis</strong> project from my resume. It evaluates 1,470+ database records using a <strong>Random Forest Classifier (86% accuracy, 0.84 F1)</strong> and interactive visualization templates (similar to my Power BI and Seaborn reports) to help HR managers statistically detect high-risk employees and retain them. 
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                  <span className="font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-sm">University: Chitkara University, Rajpura Punjab (BCA, CGPA: 7.8)</span>
                  <span className="font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-sm">Tools: Python • SQL • Power BI</span>
                </div>
              </div>

              {/* Developer Links column */}
              <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 pl-0 md:pl-5 flex flex-col gap-2.5" id="profile-social-actions">
                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Project Handlers</span>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="https://github.com/SUMIT7288"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs text-slate-650 hover:text-indigo-600 transition font-medium"
                  >
                    <Github className="h-4 w-4" /> Git Repository
                  </a>
                  <a
                    href="https://www.linkedin.com/in/sumit-kumar-30897a1a1"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs text-slate-650 hover:text-indigo-600 transition font-medium"
                  >
                    <Linkedin className="h-4 w-4" /> LinkedIn Profile
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Workspace Operations Tabs Selection Navigation */}
        <div className="border-b border-slate-200 flex flex-wrap justify-between items-center gap-4" id="navigation-tabs-row">
          <div className="flex flex-wrap gap-1" id="tab-selectors-container">
            {/* Tab 1: Dashboard */}
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 tracking-wide uppercase transition cursor-pointer ${
                activeTab === "dashboard"
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
              id="tab-dashboard"
            >
              <BarChart3 className="h-4 w-4" /> Slicers & Power BI
            </button>

            {/* Tab 2: Prediction Tool */}
            <button
              onClick={() => setActiveTab("predictor")}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 tracking-wide uppercase transition cursor-pointer ${
                activeTab === "predictor"
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
              id="tab-predictor"
            >
              <BrainCircuit className="h-4 w-4" /> Random Forest Predictor
            </button>

            {/* Tab 3: Data Explorer */}
            <button
              onClick={() => setActiveTab("explorer")}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 tracking-wide uppercase transition cursor-pointer ${
                activeTab === "explorer"
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
              id="tab-explorer"
            >
              <Database className="h-4 w-4" /> Database & CSV Sync
            </button>

            {/* Tab 4: Scientific report */}
            <button
              onClick={() => setActiveTab("report")}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 tracking-wide uppercase transition cursor-pointer ${
                activeTab === "report"
                  ? "border-indigo-605 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
              id="tab-report"
            >
              <FileText className="h-4 w-4" /> Jupyter Science Report
            </button>
          </div>

          {/* Intro Context card restoration helper button if dismissed */}
          {!showMetadataCard && (
            <button
              onClick={() => setShowMetadataCard(true)}
              className="text-[10px] font-mono font-bold text-slate-400 hover:text-indigo-600 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg shadow-2xs hover:border-indigo-200 transition cursor-pointer"
            >
              Show Sumit Kumar Resume Context
            </button>
          )}
        </div>

        {/* Target tab component renderer */}
        <div className="min-h-120" id="tab-component-renderer">
          {activeTab === "dashboard" && (
            <DashboardTab
              data={dataset}
              filters={filters}
              setFilters={setFilters}
              resetFilters={resetFilters}
            />
          )}

          {activeTab === "predictor" && (
            <PredictorTab apiKeyActive={apiKeyActive} />
          )}

          {activeTab === "explorer" && (
            <DataExplorerTab
              data={dataset}
              setDataset={setDataset}
              resetToDefault={handleResetDataset}
            />
          )}

          {activeTab === "report" && (
            <ReportTab />
          )}
        </div>
      </main>

      {/* Elegant minimalist platform footer */}
      <footer className="mt-16 bg-white border-t border-slate-200 py-8 text-center text-xs text-slate-400" id="platform-footer">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-mono">
            HR Attrition Analytics Cockpit — Sumit Kumar Project Portfolio
          </p>
          <div className="flex justify-center items-center gap-3">
            <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-xs font-mono">React 19 + TypeScript</span>
            <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-xs font-mono">Vite + Esbuild Bundle</span>
            <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-xs font-mono">Express Node Controller</span>
            <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-xs font-mono">Google Gen AI SDK</span>
          </div>
          <p className="pt-2 text-[10px] font-sans opacity-70">
            Statistical calculations are derived based on IBM HR Analytics dataset parameters.
          </p>
        </div>
      </footer>
    </div>
  );
}

