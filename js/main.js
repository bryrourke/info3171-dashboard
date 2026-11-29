import * as d3 from "https://d3js.org/d3.v7.min.js";
import { initializeData, monthlyViews, top100Youtubers } from "./data.js";
import { generateAreaChart } from "./charts/area-chart.js";
import { generateBarChart } from "./charts/bar-chart.js";
import { generateLineChart } from "./charts/line-chart.js";
import { generateScatterChart } from "./charts/scatter-chart.js";
import { generatePieChart } from "./charts/pie-chart.js";
import { generateDonutChart } from "./charts/donut-chart.js";
import { generateKpiChart1, generateKpiChart2, generateKpiChart3 } from "./charts/kpi.js";

//DOM elements
const mainContainer = document.getElementById("main-container");

const initializeDashboard = async () => {

  //change main container to load screen while data is initializing?


  await initializeData();

  console.log(monthlyViews);
  console.log(top100Youtubers);

  //load charts
  generateKpiChart1();
  generateKpiChart2();
  generateKpiChart3();
  generateAreaChart();
  generateBarChart();
  generateLineChart();
  generateScatterChart();
  generatePieChart();
  generateDonutChart();

}

initializeDashboard();





