/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from "react";
import { Employee } from "../types";
import { parseCSVData } from "../data/mockHrData";
import { Table, Search, Upload, Download, ArrowUpDown, ChevronLeft, ChevronRight, HelpCircle, FileSpreadsheet, Eye } from "lucide-react";

interface DataExplorerTabProps {
  data: Employee[];
  setDataset: React.Dispatch<React.SetStateAction<Employee[]>>;
  resetToDefault: () => void;
}

export default function DataExplorerTab({ data, setDataset, resetToDefault }: DataExplorerTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<keyof Employee>("age");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [dragActive, setDragActive] = useState(false);
  const [showTemplateTip, setShowTemplateTip] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ITEMS_PER_PAGE = 10;

  // Search logic
  const searchedData = useMemo(() => {
    return data.filter((emp) => {
      const term = searchTerm.toLowerCase();
      return (
        emp.id.toString().toLowerCase().includes(term) ||
        emp.jobRole.toLowerCase().includes(term) ||
        emp.department.toLowerCase().includes(term)
      );
    });
  }, [data, searchTerm]);

  // Sorting logic
  const sortedData = useMemo(() => {
    return [...searchedData].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = (bValue as string).toLowerCase();
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [searchedData, sortField, sortOrder]);

  // Pagination bounds
  const totalPages = Math.ceil(sortedData.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedData, currentPage]);

  const handleSort = (field: keyof Employee) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  // Drag-and-drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === "string") {
        const parsed = parseCSVData(text);
        if (parsed.length > 0) {
          setDataset(parsed);
          setCurrentPage(1);
          alert(`Successfully uploaded and parsed ${parsed.length} employee records! All interactive metrics are updated.`);
        } else {
          alert("Error: Failed to parse CSV. Please ensure your headers match standard fields (e.g., 'Age', 'Attrition', 'Department', 'JobRole', 'MonthlyIncome', 'Overtime', 'WorkLifeBalance', etc.).");
        }
      }
    };
    reader.readAsText(file);
  };

  // Standard sample CSV generator helper
  const handleDownloadTemplate = () => {
    const headers = "Age,Attrition,BusinessTravel,Department,DistanceFromHome,EducationField,Gender,JobRole,JobSatisfaction,MonthlyIncome,NumCompaniesWorked,OverTime,WorkLifeBalance,YearsAtCompany\n";
    const sampleRows = [
      '31,Yes,Travel_Frequently,Sales,12,Marketing,Female,Sales Representative,2,2700,1,Yes,1,1\n',
      '42,No,Travel_Rarely,Research & Development,4,Medical,Male,Research Scientist,4,4900,2,No,3,8\n',
      '22,No,Non-Travel,Research & Development,2,Life Sciences,Female,Laboratory Technician,3,2900,0,No,3,2\n',
      '38,Yes,Travel_Rarely,Sales,24,Marketing,Male,Sales Executive,3,6800,2,Yes,2,4\n',
      '29,Yes,Travel_Frequently,Human Resources,1,Human Resources,Female,HR Recruiter,1,3100,5,Yes,1,2\n'
    ].join("");
    
    const blob = new Blob([headers + sampleRows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hr_attrition_database_template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6" id="data-explorer-tab-container">
      {/* File Upload Area */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Upload Container Zone */}
        <div className="md:col-span-2 bg-white rounded-xl border border-slate-100 p-5 shadow-xs" id="drag-drop-container">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-slate-800">Operational Database Synchronization</h4>
            <button
              onClick={resetToDefault}
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
              id="reload-default-dataset-btn"
            >
              Reload Preloaded Dataset
            </button>
          </div>

          <form
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer group border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition ${
              dragActive
                ? "border-indigo-600 bg-indigo-50/20"
                : "border-slate-200 bg-slate-50 hover:bg-slate-100/60 hover:border-slate-350"
            }`}
            id="drag-file-form"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="csv-file-selector"
            />
            <div className="p-3 bg-white rounded-xl shadow-xs text-indigo-600 group-hover:scale-105 transition duration-300">
              <Upload className="h-6 w-6" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-xs font-bold text-slate-800">Drag & Drop your HR Dataset (.csv)</p>
              <p className="text-[10px] text-slate-400 font-mono">Accepts custom columns matching IBM metrics</p>
            </div>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-sm">
              Browse Files manually
            </span>
          </form>
        </div>

        {/* Template Downloads & Info */}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs flex flex-col justify-between" id="templates-instructional-card">
          <div className="space-y-3">
            <h5 className="text-sm font-semibold text-slate-850 flex items-center gap-1.5">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" /> Upload Specifications
            </h5>
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              The dashboard supports importing custom sheets. It parses header aliases for age, department, job satisfaction, monthly income, overtime and years. Ensure standard spellings are used for accurate mapping.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-1">
            <button
              onClick={handleDownloadTemplate}
              className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-950 font-semibold text-xs py-2.5 rounded-lg text-white transition cursor-pointer"
              id="download-csv-template-btn"
            >
              <Download className="h-3.5 w-3.5" /> Download Standard CSV Template
            </button>
            <p className="text-[9px] text-slate-400 text-center font-mono mt-1">Preloaded rows: {data.length}</p>
          </div>
        </div>
      </div>

      {/* Database grid view */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden" id="table-card">
        {/* Table Filters Ribbon */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2" id="db-header-labels">
            <Table className="h-4 w-4 text-slate-500" />
            <h4 className="text-sm font-bold text-slate-800">Operational Database Table</h4>
            <span className="text-[10px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">{sortedData.length} records found</span>
          </div>

          <div className="relative w-full md:w-72" id="search-bar-container">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, Job Role, Dept..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
              id="table-search-input"
            />
          </div>
        </div>

        {/* Database Table Rendering (Scrollable) */}
        <div className="overflow-x-auto" id="employees-scrollable-table">
          <table className="w-full text-left border-collapse font-mono text-[11px]">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 border-b border-slate-200">
                <th onClick={() => handleSort("id")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none">
                  <div className="flex items-center gap-1">Employee ID <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("age")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none">
                  <div className="flex items-center gap-1">Age <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("attrition")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none">
                  <div className="flex items-center gap-1">Attrition <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("department")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none">
                  <div className="flex items-center gap-1">Department <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("jobRole")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none">
                  <div className="flex items-center gap-1">Job Role <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("monthlyIncome")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none text-right">
                  <div className="flex items-center justify-end gap-1">Monthly Salary <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("overTime")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none text-center">
                  <div className="flex items-center justify-center gap-1">Overtime <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("workLifeBalance")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none text-center">
                  <div className="flex items-center justify-center gap-1">W-Life Balance <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort("yearsAtCompany")} className="p-3.5 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 select-none text-center">
                  <div className="flex items-center justify-center gap-1">Tenure <ArrowUpDown className="h-3 w-3" /></div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-10 text-center text-slate-400 font-sans leading-relaxed">
                    No corresponding records matches your active filter set. Adjust the search query details or reload the preloaded set.
                  </td>
                </tr>
              ) : (
                paginatedData.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-3.5 font-bold text-indigo-700">{emp.id}</td>
                    <td className="p-3.5">{emp.age} yr</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-sm font-semibold ${
                        emp.attrition === "Yes"
                          ? "bg-rose-50 text-rose-600 border border-rose-100"
                          : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                      }`}>
                        {emp.attrition}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-650">{emp.department === "Research & Development" ? "R & D" : emp.department}</td>
                    <td className="p-3.5 font-sans font-medium text-slate-800">{emp.jobRole}</td>
                    <td className="p-3.5 text-right font-bold text-slate-900">${emp.monthlyIncome.toLocaleString()}</td>
                    <td className="p-3.5 text-center">{emp.overTime}</td>
                    <td className="p-3.5 text-center">
                      <span className={`inline-block w-6 text-center rounded-sm font-semibold ${
                        emp.workLifeBalance <= 2 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"
                      }`}>
                        {emp.workLifeBalance}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">{emp.yearsAtCompany} yr</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Database Pagination Bottom Bar */}
        {totalPages > 1 && (
          <div className="p-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between font-sans text-xs" id="table-pagination">
            <span className="text-slate-400 font-mono">
              Page {currentPage} of {totalPages} ({sortedData.length} records total)
            </span>

            <div className="flex items-center gap-1.5" id="pagination-buttons">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="p-1 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="p-1 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
