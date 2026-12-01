import { monthlyViews } from "../data.js";
import { generateTooltip } from "./tooltip.js";

const barChart = document.getElementById("chart-2");

export const generateBarChart = () => {

    barChart.innerHTML = "";

    const tooltip = generateTooltip();

    // Declare necessary variables
    const svgwidth = 600;
    const svgheight = 350;
    const margin = { top: 25, right: 25, bottom: 120, left: 80 };

    const inner_width = svgwidth - margin.left - margin.right;
    const inner_height = svgheight - margin.top - margin.bottom;

    // Prepare data
    const channels = Object.keys(monthlyViews[0])
        .filter(d => d !== "Month");

    const data = channels.map(channel => ({
        channel: channel,
        value: d3.mean(monthlyViews, d => Number(d[channel]))
    }));

    // Color scale
    const color = d3.scaleOrdinal()
        .domain(channels)
        .range([
            "#11268D",
            "#3B118D",
            "#78118D",
            "#B21665",
            "#CBCBF6"
        ]);

    const container = d3.select(barChart);

    // Chart title
    container.append("h5")
        .text("Average Monthly Views by Channel");

    // Checkbox
    const controls = container.append("div")
        .attr("class", "ctv-chart-controls");

    const label = controls.append("label");

    const checkbox = label.append("input")
        .attr("type", "checkbox")
        .attr("id", "bar-style");

    label.append("span")
        .text("Highlight Bars");

    // Create SVG
    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${svgwidth} ${svgheight}`);

    // Create scales
    const xscale = d3.scaleBand()
        .range([0, inner_width])
        .paddingInner(0.4)
        .paddingOuter(0.2)
        .domain(data.map(d => d.channel));

    const yscale = d3.scaleLinear()
        .range([inner_height, 0])
        .domain([0, d3.max(data, d => d.value) || 1])
        .nice();

    // Chart group
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`)
        .attr("class", "bar-graph");

    // Grid lines
    const grid = g.append("g")
        .call(
            d3.axisLeft(yscale)
                .ticks(5)
                .tickSize(-inner_width)
                .tickFormat("")
        );

    grid.selectAll("line")
        .attr("stroke", "#CBCBF6")
        .attr("stroke-dasharray", "3,3");

    grid.select(".domain").remove();

    // X axis
    const xaxis = d3.axisBottom()
        .scale(xscale);

    g.append("g")
        .attr("transform", `translate(0, ${inner_height})`)
        .call(xaxis)
        .selectAll("text")
        .attr("transform", "rotate(-40)")
        .style("text-anchor", "end")
        .style("font-size", "11px");

    // X axis label
    g.append("text")
        .attr("x", inner_width / 2)
        .attr("y", inner_height + 105)
        .attr("class", "ctv-axis-label")
        .text("YouTube Channel");

    // Y axis
    const yaxis = d3.axisLeft()
        .scale(yscale)
        .ticks(5)
        .tickFormat(d3.format(".2s"));

    g.append("g")
        .call(yaxis)
        .style("font-size", "11px");

    // Y axis label
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -inner_height / 2)
        .attr("y", -60)
        .attr("class", "ctv-axis-label")
        .text("Average Views");

    // Bind data
    const graph = g.selectAll(".bar-item")
        .data(data)
        .enter()
        .append("g")
        .attr("class", "bar-item");

    // Create bars
    const bars = graph.append("rect")
        .attr("class", "ctv-bar")
        .attr("fill", d => color(d.channel))
        .attr("x", d => xscale(d.channel))
        .attr("y", yscale(0))
        .attr("width", xscale.bandwidth())
        .attr("height", 0);

    // Data labels
    const dataLabels = graph.append("text")
        .attr("class", "dataLabel")
        .attr("x", d =>
            xscale(d.channel) + xscale.bandwidth() / 2
        )
        .attr("y", d => yscale(d.value) - 8)
        .attr("text-anchor", "middle")
        .attr("fill", "#11268D")
        .attr("font-size", "11px")
        .style("opacity", 0)
        .text(d => d3.format(".3s")(d.value));

    // Initial transition
    bars.transition()
        .duration(800)
        .delay((d, i) => i * 100)
        .attr("y", d => yscale(d.value))
        .attr("height", d =>
            inner_height - yscale(d.value)
        );

    dataLabels.transition()
        .duration(800)
        .delay((d, i) => i * 100)
        .style("opacity", 1);

    // Tooltip
    tooltip.bind(bars, d =>
        d.channel + "\n" +
        "Average Views: " +
        d3.format(",.0f")(d.value)
    );

    // Checkbox change event
    checkbox.on("change", function () {

        const checked =
            d3.select(this).property("checked");

        bars.classed("ctv-bar-highlight", checked);
    });
};