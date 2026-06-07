/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  id: string | number;
  age: number;
  attrition: "Yes" | "No";
  businessTravel: "Travel_Rarely" | "Travel_Frequently" | "Non-Travel";
  department: "Sales" | "Research & Development" | "Human Resources";
  distanceFromHome: number;
  educationField: "Life Sciences" | "Medical" | "Marketing" | "Technical Degree" | "Other" | "Human Resources";
  gender: "Male" | "Female";
  jobRole: string;
  jobSatisfaction: number; // 1-4 scale
  monthlyIncome: number;
  numCompaniesWorked: number;
  overTime: "Yes" | "No";
  workLifeBalance: number; // 1-4 scale
  yearsAtCompany: number;
}

export interface FilterState {
  department: string;
  ageGroup: string;
  overTime: string;
  businessTravel: string;
  gender: string;
  educationField: string;
}

export interface PredictorInput {
  age: number;
  jobRole: string;
  department: "Sales" | "Research & Development" | "Human Resources";
  yearsAtCompany: number;
  overTime: "Yes" | "No";
  monthlyIncome: number;
  workLifeBalance: number;
  distanceFromHome: number;
  numCompaniesWorked: number;
}

export interface AdvisorAction {
  title: string;
  impact: string;
  description: string;
  rationale: string;
}

export interface AdvisorResponse {
  summary: string;
  actions: AdvisorAction[];
}
