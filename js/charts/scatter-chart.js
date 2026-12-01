import { top100Youtubers } from "../data.js";
import { generateTooltip } from "./tooltip.js";

const scatterChart = document.getElementById("chart-4");

export const generateScatterChart = () => {

    scatterChart.innerHTML = "";

    const tooltip = generateTooltip();

    const svgwidth = 600;
    const svgheight = 350;
    const margin = { top: 25, right: 25, bottom: 65, left: 80 };

    const inner_width = svgwidth - margin.left - margin.right;
    const inner_height = svgheight - margin.top - margin.bottom;

    const container = d3.select(scatterChart);

    // Chart title
    container.append("h5")
        .text("Subscribers vs. Views");

    // Prepare data
    const data = top100Youtubers.map(d => ({
        channel: d.ChannelName,
        country: d.Country,
        followers: Number(d.followers),
        views: Number(d.Views)
    }));

    // Chart controls
    const controls = container.append("div")
        .attr("class", "ctv-chart-controls");

    const resetButton = controls.append("button")
        .attr("type", "button")
        .attr("class", "ctv-secondary-btn")
        .text("Reset Zoom");

    // Create SVG
    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${svgwidth} ${svgheight}`);

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Create scales
    const xscale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.followers) || 1])
        .range([0, inner_width])
        .nice();

    const yscale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.views) || 1])
        .range([inner_height, 0])
        .nice();

    // Grid lines
    const grid = g.append("g")
        .attr("class", "scatter-grid");

    const updateGrid = (scale) => {

        grid.call(
            d3.axisLeft(scale)
                .ticks(5)
                .tickSize(-inner_width)
                .tickFormat("")
        );

        grid.selectAll("line")
            .attr("stroke", "#CBCBF6")
            .attr("stroke-dasharray", "3,3");

        grid.select(".domain").remove();
    };

    updateGrid(yscale);

    // X axis
    const xaxis = g.append("g")
        .attr("transform", `translate(0,${inner_height})`)
        .call(
            d3.axisBottom(xscale)
                .ticks(5)
                .tickFormat(d3.format(".2s"))
        );

    // Y axis
    const yaxis = g.append("g")
        .call(
            d3.axisLeft(yscale)
                .ticks(5)
                .tickFormat(d3.format(".2s"))
        );

    // X axis label
    g.append("text")
        .attr("x", inner_width / 2)
        .attr("y", inner_height + 45)
        .attr("class", "ctv-axis-label")
        .text("Subscribers");

    // Y axis label
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -inner_height / 2)
        .attr("y", -60)
        .attr("class", "ctv-axis-label")
        .text("Views");

    // Clip path
    svg.append("defs")
        .append("clipPath")
        .attr("id", "ctv-scatter-clip")
        .append("rect")
        .attr("width", inner_width)
        .attr("height", inner_height);

    // Zoom background
    g.insert("rect", ":first-child")
        .attr("width", inner_width)
        .attr("height", inner_height)
        .attr("fill", "transparent")
        .style("pointer-events", "all");

    // Create scatter points
    const points = g.append("g")
        .attr("clip-path", "url(#ctv-scatter-clip)")
        .selectAll("circle")
        .data(data)
        .enter()
        .append("circle")
        .attr("cx", d => xscale(d.followers))
        .attr("cy", d => yscale(d.views))
        .attr("r", 0)
        .attr("fill", "#11268D")
        .attr("opacity", 0.7)
        .style("cursor", "pointer");

    // Initial transition
    points.transition()
        .duration(1000)
        .attr("r", 5);

    // Tooltip
    tooltip.bind(points, d =>
        d.channel + "\n" +
        "Country: " + d.country + "\n" +
        "Subscribers: " +
        d3.format(",")(d.followers) + "\n" +
        "Views: " +
        d3.format(",")(d.views)
    );

    // Highlight point
    points.on("mouseenter.highlight", function () {

        d3.select(this)
            .attr("fill", "#B21665")
            .attr("r", 7);

    })
    .on("mouseleave.highlight", function () {

        d3.select(this)
            .attr("fill", "#11268D")
            .attr("r", 5);
    });

    // Zoom functionality
    const zoom = d3.zoom()
        .extent([
            [0, 0],
            [inner_width, inner_height]
        ])
        .on("zoom", function (event) {

            tooltip.hide();

            const newX = event.transform.rescaleX(xscale);
            const newY = event.transform.rescaleY(yscale);

            xaxis.call(
                d3.axisBottom(newX)
                    .ticks(5)
                    .tickFormat(d3.format(".2s"))
            );

            yaxis.call(
                d3.axisLeft(newY)
                    .ticks(5)
                    .tickFormat(d3.format(".2s"))
            );

            updateGrid(newY);

            points
                .attr("cx", d => newX(d.followers))
                .attr("cy", d => newY(d.views));
        });

    g.call(zoom);

    // Reset zoom
    resetButton.on("click", function () {

        tooltip.hide();

        g.transition()
            .duration(500)
            .call(zoom.transform, d3.zoomIdentity);
    });

    // Chart note
    container.append("div")
        .attr("class", "ctv-chart-note")
        .text("Total Channel Records: " + data.length);
};