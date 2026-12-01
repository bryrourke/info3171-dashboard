export const generateLegend = (
    svg, data, color, options = {}
) => {

    const {
        x = 350,
        y = 65,
        spacing = 32,
        onHover = () => {},
        onLeave = () => {},
        onClick = () => {}
    } = options;

    let selectedKey = null;

    // Create legend group
    const legend = svg.append("g")
        .attr("class", "ctv-legend")
        .attr("transform", `translate(${x}, ${y})`);

    // Bind data
    const legendItems = legend.selectAll(".legend-item")
        .data(data)
        .join("g")
        .attr("class", "legend-item")
        .attr("transform", (d, i) =>
            `translate(0, ${i * spacing})`
        )
        .attr("tabindex", 0)
        .attr("role", "button")
        .attr("aria-label", d => d.label)
        .attr("aria-pressed", "false");

    // Legend shapes
    legendItems.append("circle")
        .attr("cx", 8)
        .attr("cy", 8)
        .attr("r", 7)
        .style("fill", d => color(d.key));

    // Legend labels
    legendItems.append("text")
        .attr("x", 24)
        .attr("y", 8)
        .attr("alignment-baseline", "middle")
        .text(d => d.label);

    // Update selected legend
    const selectItem = (d) => {

        selectedKey =
            selectedKey === d.key ? null : d.key;

        legendItems.attr("aria-pressed", item =>
            item.key === selectedKey ? "true" : "false"
        );

        legendItems.transition()
            .duration(300)
            .style("opacity", item =>
                selectedKey === null ||
                item.key === selectedKey
                    ? 1 : 0.4
            );

        onClick(selectedKey);
    };

    // Mouse hover event
    legendItems.on("mouseenter", function (event, d) {

        onHover(d.key);
    });

    // Mouse leave event
    legendItems.on("mouseleave", function () {

        onLeave(selectedKey);
    });

    // Click event
    legendItems.on("click", function (event, d) {

        selectItem(d);
    });

    // Keyboard event
    legendItems.on("keydown", function (event, d) {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();
            selectItem(d);
        }
    });

    return legend;
};