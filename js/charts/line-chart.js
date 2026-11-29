import * as d3 from "https://d3js.org/d3.v7.min.js";
import { monthlyViews } from "../data.js";
import { top100Youtubers } from "../data.js";

const lineChart = document.getElementById("chart-3");

export const generateLineChart = () => {
  lineChart.innerHTML = "Line Chart";

}