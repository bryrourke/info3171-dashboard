import * as d3 from "https://d3js.org/d3.v7.min.js";
import { monthlyViews } from "../data.js";
import { top100Youtubers } from "../data.js";

const kpiChart1 = document.getElementById("kpi-1");
const kpiChart2 = document.getElementById("kpi-2");
const kpiChart3 = document.getElementById("kpi-3");

export const generateKpiChart1 = () => {
  kpiChart1.innerHTML = "KPI Chart 1";

}

export const generateKpiChart2 = () => {
  kpiChart2.innerHTML = "KPI Chart 2";

}

export const generateKpiChart3 = () => {
  kpiChart3.innerHTML = "KPI Chart 3";

}