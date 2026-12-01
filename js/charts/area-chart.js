import { monthlyViews } from "../data.js";
import { generateTooltip } from "./tooltip.js";

const areaChart = document.getElementById("chart-1");

export const generateAreaChart = () => {

    areaChart.innerHTML = "";

    const tooltip = generateTooltip();

    // Declare necessary variables
    const svgwidth = 600;
    const svgheight = 350;
    const margin = { top: 25, right: 25, bottom: 65, left: 80 };

    const inner_width = svgwidth - margin.left - margin.right;
    const inner_height = svgheight - margin.top - margin.bottom;

    // Prepare data
    const channels = Object.keys(monthlyViews[0])
        .filter(d => d !== "Month");

    const data = monthlyViews.map(d => ({
        Month: d.Month,
        value: d3.sum(channels, channel => Number(d[channel]))
    }));

    const container = d3.select(areaChart);

    // Chart title
    container.append("h5")
        .text("Combined Monthly Average Views");

    // Controls
    const controls = container.append("div")
        .attr("class", "ctv-chart-controls");

    const resetButton = controls.append("button")
        .attr("type", "button")
        .attr("class", "ctv-secondary-btn")
        .text("Reset Selection");

    // Create SVG
    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${svgwidth} ${svgheight}`);

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`)
        .attr("class", "area-graph");

    // Create scales
    const xscale = d3.scaleTime()
        .range([0, inner_width])
        .domain(d3.extent(data, d => d.Month));

    const yscale = d3.scaleLinear()
        .range([inner_height, 0])
        .domain([0, d3.max(data, d => d.value) || 1])
        .nice();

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
        .text("Combined Average Views");

    // Area generator
    const generateArea = d3.area()
        .x(d => xscale(d.Month))
        .y0(inner_height)
        .y1(d => yscale(d.value));

    const initialArea = d3.area()
        .x(d => xscale(d.Month))
        .y0(inner_height)
        .y1(inner_height);

    // Create area
    const area = g.append("path")
        .datum(data)
        .attr("d", initialArea)
        .attr("fill", "#CBE1F6")
        .attr("stroke", "#11268D")
        .attr("stroke-width", 2);

    // Initial transition
    area.transition()
        .duration(1000)
        .attr("d", generateArea);

    // Clip path for selected area
    const clip = svg.append("defs")
        .append("clipPath")
        .attr("id", "ctv-area-brush-clip")
        .append("rect")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", 0)
        .attr("height", inner_height);

    // Highlighted area
    const selectedArea = g.append("path")
        .datum(data)
        .attr("d", generateArea)
        .attr("fill", "#11268D")
        .attr("fill-opacity", 0.65)
        .attr("clip-path", "url(#ctv-area-brush-clip)")
        .style("pointer-events", "none");

    // Create data points
    const points = g.append("g")
        .selectAll("circle")
        .data(data)
        .join("circle")
        .attr("cx", d => xscale(d.Month))
        .attr("cy", inner_height)
        .attr("r", 4)
        .attr("fill", "#11268D");

    points.transition()
        .duration(1000)
        .attr("cy", d => yscale(d.value));

    // Selection information
    const selectionText = container.append("div")
        .attr("class", "ctv-chart-note")
        .text("Drag across the chart to select months.");

    // Create brush
    const brush = d3.brushX()
        .extent([[0, 0], [inner_width, inner_height]])
        .on("start brush end", brushed);

    const brushGroup = g.append("g")
        .attr("class", "area-brush")
        .call(brush);

    // Brush style
    brushGroup.select(".selection")
        .attr("fill", "#E1CBF6")
        .attr("fill-opacity", 0.2)
        .attr("stroke", "#B21665")
        .attr("stroke-dasharray", "4,4");

    // Brush event
    function brushed(event) {

        tooltip.hide();

        const selection = event.selection;

        if (selection === null) {

            area.style("opacity", 1);
            points.style("opacity", 1);
            clip.attr("width", 0);

            selectionText.text(
                "Drag across the chart to select months."
            );

            return;
        }

        const [x0, x1] = selection;

        area.style("opacity", 0.25);

        clip.attr("x", x0)
            .attr("width", x1 - x0);

        points.style("opacity", d => {

            const x = xscale(d.Month);

            return x >= x0 && x <= x1
                ? 1 : 0.25;
        });

        const selectedData = data.filter(d => {

            const x = xscale(d.Month);

            return x >= x0 && x <= x1;
        });

        selectionText.text(
            "Selected Months: " + selectedData.length +
            " | Combined Values: " +
            d3.format(",")(
                d3.sum(selectedData, d => d.value)
            )
        );
    }

    // Tooltip
    brushGroup.on("mousemove.tooltip", function (event) {

        if (event.buttons) {
            tooltip.hide();
            return;
        }

        const [mouseX] = d3.pointer(event, g.node());

        const bisect = d3.bisector(d => d.Month).center;

        const index = bisect(
            data,
            xscale.invert(mouseX)
        );

        const d = data[index];

        if (d) {

            tooltip.show(
                event,
                d3.timeFormat("%B %Y")(d.Month) + "\n" +
                "Combined Average Views: " +
                d3.format(",")(d.value)
            );
        }
    });

    brushGroup.on("mouseleave.tooltip", tooltip.hide);

    // Reset selection
    resetButton.on("click", function () {

        brushGroup.call(brush.move, null);
    });
};