import * as d3 from "https://d3js.org/d3.v7.min.js";
import { monthlyViews } from "../data.js";
import { top100Youtubers } from "../data.js";

const barChart = document.getElementById("chart-2");

export const generateBarChart = () => {
  barChart.innerHTML = "Bar Chart";

}