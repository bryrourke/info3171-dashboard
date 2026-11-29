import * as d3 from "https://d3js.org/d3.v7.min.js";
import { monthlyViews } from "../data.js";
import { top100Youtubers } from "../data.js";

const scatterChart = document.getElementById("chart-4");

export const generateScatterChart = () => {
  scatterChart.innerHTML = "Scatter Chart";

}