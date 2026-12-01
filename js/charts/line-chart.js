import { monthlyViews } from "../data.js";
import { generateTooltip } from "./tooltip.js";

const lineChart = document.getElementById("chart-3");

export const generateLineChart = () => {

    lineChart.innerHTML = "";

    const tooltip = generateTooltip();

    // Declare necessary variables
    const svgwidth = 600;
    const svgheight = 350;
    const margin = { top: 25, right: 25, bottom: 65, left: 80 };

    const inner_width = svgwidth - margin.left - margin.right;
    const inner_height = svgheight - margin.top - margin.bottom;

    const channels = Object.keys(monthlyViews[0])
        .filter(d => d !== "Month");

    const container = d3.select(lineChart);

    // Chart title
    container.append("h5")
        .text("Monthly Average Views");

    // Dropdown
    const controls = container.append("div")
        .attr("class", "ctv-chart-controls");

    controls.append("label")
        .attr("for", "line-channel")
        .text("Channel: ");

    const dropdown = controls.append("select")
        .attr("id", "line-channel");

    dropdown.selectAll("option")
        .data(channels)
        .enter()
        .append("option")
        .text(d => d)
        .attr("value", d => d);

    // Create SVG
    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${svgwidth} ${svgheight}`);

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`)
        .attr("class", "line-graph");

    // Create scales
    const xscale = d3.scaleTime()
        .range([0, inner_width])
        .domain(d3.extent(monthlyViews, d => d.Month));

    const yscale = d3.scaleLinear()
        .range([inner_height, 0]);

    // Grid lines
    const grid = g.append("g")
        .attr("class", "line-grid");

    // X axis
    const xaxis = d3.axisBottom()
        .scale(xscale)
        .ticks(d3.timeMonth.every(1))
        .tickFormat(d3.timeFormat("%b"));

    g.append("g")
        .attr("transform", `translate(0, ${inner_height})`)
        .call(xaxis)
        .style("font-size", "11px");

    // X axis label
    g.append("text")
        .attr("x", inner_width / 2)
        .attr("y", inner_height + 45)
        .attr("class", "ctv-axis-label")
        .text("Month (2020)");

    // Y axis
    const yaxis = g.append("g")
        .attr("class", "line-y-axis")
        .style("font-size", "11px");

    // Y axis label
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -inner_height / 2)
        .attr("y", -60)
        .attr("class", "ctv-axis-label")
        .text("Average Views");

    // Line generator
    const generateLine = d3.line()
        .x(d => xscale(d.Month))
        .y(d => yscale(d.value));

    const initialLine = d3.line()
        .x(d => xscale(d.Month))
        .y(() => inner_height);

    // Create line
    const path = g.append("path")
        .attr("fill", "none")
        .attr("stroke", "#B21665")
        .attr("stroke-width", 2.5);

    // Circle group
    const circles = g.append("g")
        .attr("class", "line-circles");

    // Legend
    const legend = container.append("div")
        .attr("class", "ctv-line-legend");

    legend.append("span")
        .attr("class", "ctv-line-legend-symbol");

    const legendText = legend.append("span");

    // Update chart
    const updateChart = (selectedChannel) => {

        const data = monthlyViews.map(d => ({
            Month: d.Month,
            value: Number(d[selectedChannel])
        }));

        yscale.domain([
            0,
            d3.max(data, d => d.value) || 1
        ]).nice();

        // Update Y axis
        yaxis.transition()
            .duration(800)
            .call(
                d3.axisLeft(yscale)
                    .ticks(5)
                    .tickFormat(d3.format(".2s"))
            );

        // Update grid lines
        grid.call(
            d3.axisLeft(yscale)
                .ticks(5)
                .tickSize(-inner_width)
                .tickFormat("")
        );

        grid.selectAll("line")
            .attr("stroke", "#CBCBF6")
            .attr("stroke-dasharray", "3,3");

        grid.select(".domain").remove();

        // Update line
        if (!path.attr("d")) {
            path.attr("d", initialLine(data));
        }

        path.datum(data)
            .transition()
            .duration(800)
            .attr("d", generateLine);

        // Update circles
        const points = circles.selectAll("circle")
            .data(data)
            .join(
                enter => enter.append("circle")
                    .attr("cy", inner_height),
                update => update,
                exit => exit.remove()
            )
            .attr("cx", d => xscale(d.Month))
            .attr("r", 4)
            .attr("fill", "#B21665")
            .attr("stroke", "transparent")
            .attr("stroke-width", 12)
            .style("pointer-events", "all")
            .style("cursor", "pointer");

        points.transition()
            .duration(800)
            .attr("cy", d => yscale(d.value));

        // Tooltip
        tooltip.bind(points, d =>
            selectedChannel + "\n" +
            d3.timeFormat("%B %Y")(d.Month) + "\n" +
            "Average Views: " +
            d3.format(",")(d.value)
        );

        legendText.text(selectedChannel);
    };

    // Dropdown change event
    dropdown.on("change", function () {

        tooltip.hide();

        const selectedChannel =
            d3.select(this).property("value");

        updateChart(selectedChannel);
    });

    // Initial chart
    updateChart(channels[0]);
};