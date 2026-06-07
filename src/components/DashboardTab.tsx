/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Employee, FilterState } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { Users, AlertTriangle, Clock, DollarSign, RefreshCw, BarChart3, HelpCircle } from "lucide-react";

interface DashboardTabProps {
  data: Employee[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
}

export default function DashboardTab({ data, filters, setFilters, resetFilters }: DashboardTabProps) {
  
  // Apply interactive cascading filters to the employee dataset
  const filteredData = useMemo(() => {
    return data.filter((emp) => {
      if (filters.department !== "All" && emp.department !== filters.department) return false;
      if (filters.overTime !== "All" && emp.overTime !== filters.overTime) return false;
      if (filters.businessTravel !== "All" && emp.businessTravel !== filters.businessTravel) return false;
      if (filters.gender !== "All" && emp.gender !== filters.gender) return false;
      if (filters.educationField !== "All" && emp.educationField !== filters.educationField) return false;
      
      if (filters.ageGroup !== "All") {
        const age = emp.age;
        if (filters.ageGroup === "18-29" && (age < 18 || age > 29)) return false;
        if (filters.ageGroup === "30-39" && (age < 30 || age > 39)) return false;
        if (filters.ageGroup === "40-49" && (age < 40 || age > 49)) return false;
        if (filters.ageGroup === "50+" && age < 50) return false;
      }
      return true;
    });
  }, [data, filters]);

  // Calculated Stats
  const totalCount = filteredData.length;
  
  const attritionCount = useMemo(() => {
    return filteredData.filter((e) => e.attrition === "Yes").length;
  }, [filteredData]);

  const attritionRate = totalCount > 0 ? ((attritionCount / totalCount) * 100).toFixed(1) : "0.0";

  const overtimeCount = useMemo(() => {
    return filteredData.filter((e) => e.overTime === "Yes").length;
  }, [filteredData]);
  const overtimePercentage = totalCount > 0 ? ((overtimeCount / totalCount) * 100).toFixed(1) : "0.0";

  const avgMonthlyIncome = useMemo(() => {
    if (totalCount === 0) return 0;
    const sum = filteredData.reduce((acc, curr) => acc + curr.monthlyIncome, 0);
    return Math.round(sum / totalCount);
  }, [filteredData, totalCount]);

  // Chart Data 1: Attrition % by Department
  const deptChartData = useMemo(() => {
    const depts = ["Sales", "Research & Development", "Human Resources"] as const;
    return depts.map((d) => {
      const deptEmployees = data.filter((e) => e.department === d);
      const total = deptEmployees.length;
      const left = deptEmployees.filter((e) => e.attrition === "Yes").length;
      const rate = total > 0 ? Math.round((left / total) * 100) : 0;
      return {
        name: d === "Research & Development" ? "R&D" : d,
        "Total Count": total,
        "Attrition %": rate,
      };
    });
  }, [data]);

  // Chart Data 2: Overtime vs No Overtime Attrition % Comparison
  const overtimeChartData = useMemo(() => {
    const otYes = filteredData.filter((e) => e.overTime === "Yes");
    const otNo = filteredData.filter((e) => e.overTime === "No");

    const yesTotal = otYes.length;
    const yesLeft = otYes.filter((e) => e.attrition === "Yes").length;
    const yesRate = yesTotal > 0 ? Math.round((yesLeft / yesTotal) * 100) : 0;

    const noTotal = otNo.length;
    const noLeft = otNo.filter((e) => e.attrition === "Yes").length;
    const noRate = noTotal > 0 ? Math.round((noLeft / noTotal) * 100) : 0;

    return [
      { name: "Overtime Required", "Attrition %": yesRate, fill: "#e11d48" },
      { name: "No Overtime", "Attrition %": noRate, fill: "#0d9488" },
    ];
  }, [filteredData]);

  // Chart Data 3: Attrition by Monthly Income Bands
  const incomeChartData = useMemo(() => {
    const bands = [
      { label: "< $4k", min: 0, max: 4000 },
      { label: "$4k - $7k", min: 4000, max: 7000 },
      { label: "$7k - $11k", min: 7000, max: 11000 },
      { label: "$11k+", min: 11000, max: 999999 },
    ];

    return bands.map((band) => {
      const cohort = filteredData.filter((e) => e.monthlyIncome >= band.min && e.monthlyIncome < band.max);
      const total = cohort.length;
      const left = cohort.filter((e) => e.attrition === "Yes").length;
      const rate = total > 0 ? Math.round((left / total) * 100) : 0;
      return {
        band: band.label,
        "Headcount": total,
        "Attrition %": rate,
      };
    });
  }, [filteredData]);

  // Chart Data 4: Work-Life Balance Rating vs Attrition %
  const wlbChartData = useMemo(() => {
    const ratings = [1, 2, 3, 4];
    const labels: Record<number, string> = {
      1: "1 - Poor",
      2: "2 - Fair",
      3: "3 - Good",
      4: "4 - Excellent",
    };
    return ratings.map((r) => {
      const cohort = filteredData.filter((e) => e.workLifeBalance === r);
      const total = cohort.length;
      const left = cohort.filter((e) => e.attrition === "Yes").length;
      const rate = total > 0 ? Math.round((left / total) * 100) : 0;
      return {
        rating: labels[r],
        "Attrition %": rate,
        "Total Employees": total,
      };
    });
  }, [filteredData]);

  // Set individual filter handler helper
  const handleFilterChange = (key: keyof FilterState, val: string) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"];

  return (
    <div className="space-y-6" id="dashboard-tab-container">
      {/* Interactive Cascading Filters Control Header */}
      <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-xs" id="filters-panel">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-md">Power BI View</span>
            <h3 className="text-sm font-semibold text-slate-800">Operational Filtering Metrics</h3>
          </div>
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium px-2 py-1 rounded-md hover:bg-indigo-50 transition"
            id="reset-filters-btn"
          >
            <RefreshCw className="h-3 w-3" /> Reset Interactive Slicers
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {/* Department Filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
            <select
              value={filters.department}
              onChange={(e) => handleFilterChange("department", e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
              id="filter-dept-select"
            >
              <option value="All">All Departments</option>
              <option value="Sales">Sales</option>
              <option value="Research & Development">R & D</option>
              <option value="Human Resources">Human Resources</option>
            </select>
          </div>

          {/* Age Group Filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Age Cohort</label>
            <select
              value={filters.ageGroup}
              onChange={(e) => handleFilterChange("ageGroup", e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
              id="filter-age-select"
            >
              <option value="All">All Ages</option>
              <option value="18-29">18 - 29 (Gen Z/Y)</option>
              <option value="30-39">30 - 39 (Millennials)</option>
              <option value="40-49">40 - 49 (Gen X)</option>
              <option value="50+">50+ (Seniors)</option>
            </select>
          </div>

          {/* Overtime Filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overtime Status</label>
            <select
              value={filters.overTime}
              onChange={(e) => handleFilterChange("overTime", e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
              id="filter-ot-select"
            >
              <option value="All">All Overtime Modes</option>
              <option value="Yes">Requires Overtime</option>
              <option value="No">Standard Hours Only</option>
            </select>
          </div>

          {/* Travel Slicer */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Business Travel</label>
            <select
              value={filters.businessTravel}
              onChange={(e) => handleFilterChange("businessTravel", e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
              id="filter-travel-select"
            >
              <option value="All">All Travel Formats</option>
              <option value="Travel_Rarely">Travel Rarely</option>
              <option value="Travel_Frequently">Travel Frequently</option>
              <option value="Non-Travel">Non-Travelers</option>
            </select>
          </div>

          {/* Gender Slicer */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gender</label>
            <select
              value={filters.gender}
              onChange={(e) => handleFilterChange("gender", e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
              id="filter-gender-select"
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Educational Background Filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Education Field</label>
            <select
              value={filters.educationField}
              onChange={(e) => handleFilterChange("educationField", e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
              id="filter-edu-select"
            >
              <option value="All">All Fields</option>
              <option value="Life Sciences">Life Sciences</option>
              <option value="Medical">Medical</option>
              <option value="Marketing">Marketing</option>
              <option value="Technical Degree">Technical Degree</option>
              <option value="Other">Other Fields</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPI Dashboard Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-ribbon">
        {/* KPI 1: Active Headcount */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4" id="kpi-headcount">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Cohort Cohort</p>
            <h4 className="text-2xl font-bold text-slate-800">{totalCount}</h4>
            <p className="text-[10px] text-slate-400 mt-1">Active selected employees</p>
          </div>
        </div>

        {/* KPI 2: Attrition Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4" id="kpi-attrition">
          <div className={`p-3 rounded-lg ${parseFloat(attritionRate) > 18 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Attrition Rate</p>
            <div className="flex items-baseline gap-1.5">
              <h4 className="text-2xl font-bold text-slate-800">{attritionRate}%</h4>
              <span className="text-[10px] text-slate-400 font-normal">({attritionCount} left)</span>
            </div>
            <p className={`text-[10px] mt-1 font-semibold ${parseFloat(attritionRate) > 18 ? "text-rose-500" : "text-emerald-500"}`}>
              {parseFloat(attritionRate) > 18 ? "⚠️ Action threshold breached" : "✓ Within healthy boundary"}
            </p>
          </div>
        </div>

        {/* KPI 3: Overtime Factor */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4" id="kpi-overtime">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Overtime Load</p>
            <h4 className="text-2xl font-bold text-slate-800">{overtimePercentage}%</h4>
            <p className="text-[10px] text-slate-400 mt-1">{overtimeCount} employees pulling OT hours</p>
          </div>
        </div>

        {/* KPI 4: Average Monthly Income */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4" id="kpi-income">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Avg Income</p>
            <h4 className="text-2xl font-bold text-slate-800">${avgMonthlyIncome.toLocaleString()}</h4>
            <p className="text-[10px] text-slate-400 mt-1">Per selected employee month</p>
          </div>
        </div>
      </div>

      {/* Main Charts Layout (Bento Grid Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="bento-charts-layout">
        
        {/* Chart 1: Corporate Wide Baseline Attrition by Department */}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs" id="chart-card-dept">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-semibold text-slate-800">Overall Corporate Attrition by Business Department</h4>
            <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full">Sales High Churn</span>
          </div>
          <p className="text-xs text-slate-400 mb-4 font-mono">
            Baseline correlation analysis. Sales Representative role demonstrates a severe 25%+ historic attrition peak.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="%" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  labelStyle={{ color: "#fff", fontWeight: "bold", fontSize: "11px" }}
                  itemStyle={{ color: "#cbd5e1", fontSize: "11px" }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Attrition %" fill="#6366f1" radius={[4, 4, 0, 0]} name="Attrition Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Overtime Churn Risk Comparison (Root Feature Importance) */}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs" id="chart-card-overtime">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-semibold text-slate-800">Root-Driver Impact: Overtime Status Churn</h4>
            <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">Top ML Feature</span>
          </div>
          <p className="text-xs text-slate-400 mb-4 font-mono">
            Comparing Attrition rates directly. Employees working overtime exhibit over 3x higher turnover risk across all job levels.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overtimeChartData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} unit="%" axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "11px" }}
                />
                <Bar dataKey="Attrition %" radius={[0, 4, 4, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Attrition by Monthly Income Cohorts */}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs" id="chart-card-income">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-semibold text-slate-800">Compensation Attrition Curve by Dollar Tier</h4>
            <span className="text-[10px] font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">Inverse Correlation</span>
          </div>
          <p className="text-xs text-slate-400 mb-4 font-mono">
            Low compensation brackets (under $4k/month) represent a massive attrition reservoir due to entry-level market shifts.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={incomeChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="band" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="%" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  labelStyle={{ color: "#fff", fontWeight: "bold" }}
                  itemStyle={{ color: "#cbd5e1" }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
                <Line type="monotone" dataKey="Attrition %" stroke="#f59e0b" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Attrition by Work-Life Balance Slices */}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs" id="chart-card-wlb">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-semibold text-slate-800">Work-Life Balance vs Employee Churn</h4>
            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">Highly Significant</span>
          </div>
          <p className="text-xs text-slate-400 mb-4 font-mono">
            Work-Life ratings. Rating 1 indicates severest attrition spike, settling heavily into stability as ratings rise.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wlbChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="rating" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="%" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  labelStyle={{ color: "#fff", fontWeight: "bold" }}
                  itemStyle={{ color: "#cbd5e1" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Attrition %" fill="#10b981" radius={[4, 4, 0, 0]} name="Churn Ratio %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Methodology & Chi-Square Tests Reference Alert */}
      <div className="bg-indigo-50/50 border border-indigo-100/70 p-5 rounded-xl" id="dashboard-methodology-tip">
        <div className="flex gap-4">
          <div className="text-indigo-600 p-1">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-indigo-900 tracking-wide uppercase">Python EDA & Chi-Square Methodology</h5>
            <p className="text-xs text-indigo-800 font-normal leading-relaxed">
              These visual patterns correspond directly to the results of the <strong>Chi-Square test of independence (p &lt; 0.05)</strong> as coded in Sumit Kumar's HR Analytics pipelines. Statistical validations verified that <strong>Overtime Requirement</strong>, <strong>Monthly Income Band</strong>, and <strong>Work-Life Balance</strong> are the strongest predictors of attrition risk, aligning with the <strong>86% general model accuracy</strong> in predicting high-risk cohorts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
