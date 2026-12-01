import { monthlyViews, top100Youtubers } from "../data.js";

const kpiChart1 = document.getElementById("kpi-1");
const kpiChart2 = document.getElementById("kpi-2");
const kpiChart3 = document.getElementById("kpi-3");

// Generate KPI
const generateKpi = (element, title, value, description) => {

    element.innerHTML = "";

    const container = d3.select(element);

    // KPI title
    container.append("h5")
        .text(title);

    // KPI value
    const kpiValue = container.append("div")
        .attr("class", "ctv-kpi-value")
        .text(0);

    // Initial transition
    kpiValue.transition()
        .duration(1000)
        .tween("text", function () {

            const interpolate = d3.interpolateNumber(0, value);

            return function (t) {

                this.textContent =
                    d3.format(",.0f")(interpolate(t));
            };
        });

    // KPI description
    container.append("div")
        .attr("class", "ctv-kpi-description")
        .text(description);
};

// KPI 1 - Total Channel Records
export const generateKpiChart1 = () => {

    const total = top100Youtubers.length;

    generateKpi(
        kpiChart1,
        "Total Channel Records",
        total,
        "YouTube Dataset"
    );
};

// KPI 2 - Total Countries
export const generateKpiChart2 = () => {

    const countries = d3.group(
        top100Youtubers,
        d => d.Country
    );

    const total = countries.size;

    generateKpi(
        kpiChart2,
        "Total Countries",
        total,
        "Countries in Dataset"
    );
};

// KPI 3 - Average Monthly Views
export const generateKpiChart3 = () => {

    const channels = Object.keys(monthlyViews[0])
        .filter(d => d !== "Month");

    const values = monthlyViews.flatMap(d =>
        channels.map(channel => Number(d[channel]))
    );

    const average = d3.mean(values);

    generateKpi(
        kpiChart3,
        "Average Monthly Views",
        average,
        "Across " + channels.length + " channels in 2020"
    );
};