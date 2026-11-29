import * as d3 from "https://d3js.org/d3.v7.min.js";
import { monthlyViews } from "../data.js";
import { top100Youtubers } from "../data.js";

const donutChart = document.getElementById("chart-6");

export const generateDonutChart = () => {
  donutChart.innerHTML = "Donut Chart";

}