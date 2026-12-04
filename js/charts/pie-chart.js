import { top100Youtubers } from "../data.js";
import { generateLegend } from "./legend.js";
import { generateTooltip } from "./tooltip.js";

const pieChart = document.getElementById("chart-5");

export const generatePieChart = () => {

    pieChart.innerHTML = "";

    const tooltip = generateTooltip();

    const svgwidth = 600;
    const svgheight = 350;
    const radius = 145;

    const container = d3.select(pieChart);

    // Chart title
    container.append("h5")
        .text("YouTube Channels by Country");

    // Group data by country
    const allData = d3.rollups(
        top100Youtubers,
        v => v.length,
        d => d.Country
    )
    .map(([country, value]) => ({
        country,
        value
    }))
    .sort((a, b) => b.value - a.value);

    // Keep the top 6 countries and group the remaining countries
    const data = allData.slice(0, 6);
    const others = allData.slice(6);

    if (others.length > 0) {
        data.push({
            country: "Others",
            value: d3.sum(others, d => d.value),
            details: others
        });
    }

    const total = d3.sum(data, d => d.value);

    // Create SVG
    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${svgwidth} ${svgheight}`);

    const g = svg.append("g")
        .attr("transform", "translate(175,175)");

    // Color scale
    const color = d3.scaleOrdinal()
        .domain(data.map(d => d.country))
        .range([
            "#11268D",
            "#B21665",
            "#CBE1F6",
            "#78118D",
            "#CBCBF6",
            "#3B118D",
            "#E1CBF6"
        ]);

    // Pie generator
    const pie = d3.pie()
        .sort(null)
        .value(d => d.value);

    // Arc generator
    const arc = d3.arc()
        .innerRadius(0)
        .outerRadius(radius);

    const labelArc = d3.arc()
        .innerRadius(radius * 0.7)
        .outerRadius(radius * 0.7);

    // Create pie groups
    const graph = g.selectAll("g")
        .data(pie(data))
        .enter()
        .append("g");

    // Create pie slices
    const slices = graph.append("path")
        .attr("fill", d => color(d.data.country))
        .attr("stroke", "#FEFAFB")
        .attr("stroke-width", 2);

    // Initial transition
    slices.transition()
        .duration(1000)
        .attrTween("d", function (d) {

            const interpolate = d3.interpolate(
                {
                    startAngle: d.startAngle,
                    endAngle: d.startAngle
                },
                d
            );

            return t => arc(interpolate(t));
        });

    // Percentage labels
    graph.append("text")
        .attr("transform", d =>
            `translate(${labelArc.centroid(d)})`
        )
        .attr("text-anchor", "middle")
        .attr("dy", "0.35em")
        .attr("fill", d =>
            [
                "#CBE1F6",
                "#CBCBF6",
                "#E1CBF6"
            ].includes(color(d.data.country))
                ? "#11268D"
                : "#FEFAFB"
        )
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .text(d =>
            d3.format(".1%")(d.data.value / total)
        );

    // Tooltip
    tooltip.bind(slices, d => {

        let message =
            d.data.country + "\n" +
            "Channels: " + d.data.value + "\n" +
            "Percentage: " +
            d3.format(".1%")(d.data.value / total);

        if (d.data.details) {
            message += "\n\n" +
                d.data.details
                    .map(item =>
                        `${item.country}: ${item.value}`
                    )
                    .join("\n");
        }

        return message;
    });

    // Highlight selected country
    const highlight = (selectedCountry) => {

        graph.transition("highlight")
            .duration(200)
            .style("opacity", d =>
                selectedCountry == null ||
                d.data.country === selectedCountry
                    ? 1
                    : 0.25
            );
    };

    // Interactive legend
    generateLegend(
        svg,
        data.map(d => ({
            key: d.country,
            label: `${d.country} (${d.value})`,
            color: color(d.country)
        })),
        color,
        {
            x: 350,
            y: 65,
            spacing: 32,
            onHover: highlight,
            onLeave: highlight,
            onClick: highlight
        }
    );

    // Chart note
    container.append("div")
        .attr("class", "ctv-chart-note")
        .text(
            "Total Channel Records: " + total +
            " | Top 6 countries and remaining countries grouped as Others."
        );
};
