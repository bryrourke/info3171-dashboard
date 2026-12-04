import { top100Youtubers } from "../data.js";
import { generateLegend } from "./legend.js";
import { generateTooltip } from "./tooltip.js";

const donutChart = document.getElementById("chart-6");

export const generateDonutChart = () => {

    donutChart.innerHTML = "";

    const tooltip = generateTooltip();

    const svgwidth = 600;
    const svgheight = 350;
    const radius = 145;

    const container = d3.select(donutChart);

    // Chart title
    container.append("h5")
        .text("YouTube Channels by Category");

    // Group data by category
    const allData = d3.rollups(
        top100Youtubers,
        v => v.length,
        d => d.Category
    )
    .map(([category, value]) => ({
        category,
        value
    }))
    .sort((a, b) => b.value - a.value);

    // Keep the top 6 categories and group the remaining categories
    const data = allData.slice(0, 6);
    const others = allData.slice(6);

    if (others.length > 0) {
        data.push({
            category: "Others",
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
        .domain(data.map(d => d.category))
        .range([
            "#B21665",
            "#CBE1F6",
            "#11268D",
            "#E1CBF6",
            "#78118D",
            "#CBCBF6",
            "#3B118D"
        ]);

    // Pie generator
    const pie = d3.pie()
        .sort(null)
        .value(d => d.value);

    // Arc generator
    const arc = d3.arc()
        .innerRadius(radius * 0.6)
        .outerRadius(radius);

    const labelArc = d3.arc()
        .innerRadius(radius * 0.8)
        .outerRadius(radius * 0.8);

    // Create donut groups
    const graph = g.selectAll("g")
        .data(pie(data))
        .enter()
        .append("g");

    // Create donut slices
    const slices = graph.append("path")
        .attr("fill", d => color(d.data.category))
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
            ].includes(color(d.data.category))
                ? "#11268D"
                : "#FEFAFB"
        )
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .text(d =>
            d3.format(".1%")(d.data.value / total)
        );

    // Center value
    const centerValue = g.append("text")
        .attr("text-anchor", "middle")
        .attr("y", -5)
        .attr("fill", "#11268D")
        .style("font-size", "32px")
        .style("font-weight", "bold")
        .text(total);

    // Center label
    const centerLabel = g.append("text")
        .attr("text-anchor", "middle")
        .attr("y", 20)
        .attr("fill", "#11268D")
        .style("font-size", "12px")
        .text("Channel Records");

    // Tooltip
    tooltip.bind(slices, d => {

        let message =
            d.data.category + "\n" +
            "Channels: " + d.data.value + "\n" +
            "Percentage: " +
            d3.format(".1%")(d.data.value / total);

        if (d.data.details) {
            message += "\n\n" +
                d.data.details
                    .map(item =>
                        `${item.category}: ${item.value}`
                    )
                    .join("\n");
        }

        return message;
    });

    // Highlight selected category
    const highlight = (selectedCategory) => {

        graph.transition("highlight")
            .duration(200)
            .style("opacity", d =>
                selectedCategory == null ||
                d.data.category === selectedCategory
                    ? 1
                    : 0.25
            );

        const selected = data.find(
            d => d.category === selectedCategory
        );

        if (selected) {

            centerValue.text(selected.value);
            centerLabel.text(selected.category);

        } else {

            centerValue.text(total);
            centerLabel.text("Channel Records");
        }
    };

    // Interactive legend
    generateLegend(
        svg,
        data.map(d => ({
            key: d.category,
            label: `${d.category} (${d.value})`,
            color: color(d.category)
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
            "Top 6 categories and remaining categories grouped as Others. " +
            "Click a category to highlight or reset."
        );
};
