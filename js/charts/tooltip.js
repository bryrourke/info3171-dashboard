export const generateTooltip = () => {

    // Create tooltip
    let tooltip = d3.select("body")
        .select("#ctv-tooltip");

    if (tooltip.empty()) {

        tooltip = d3.select("body")
            .append("div")
            .attr("id", "ctv-tooltip")
            .attr("class", "ctv-tooltip")
            .attr("role", "tooltip")
            .style("opacity", 0);
    }

    // Move tooltip
    const move = (event) => {

        const width = tooltip.node().offsetWidth;
        const height = tooltip.node().offsetHeight;

        const x = Math.max(
            8,
            Math.min(
                event.clientX + 15,
                window.innerWidth - width - 8
            )
        );

        const y = Math.max(
            8,
            Math.min(
                event.clientY + 15,
                window.innerHeight - height - 8
            )
        );

        tooltip
            .style("left", x + "px")
            .style("top", y + "px");
    };

    // Show tooltip
    const show = (event, content) => {

        tooltip.interrupt()
            .text(content);

        move(event);

        tooltip.transition()
            .duration(200)
            .style("opacity", 1);
    };

    // Hide tooltip
    const hide = () => {

        tooltip.interrupt()
            .transition()
            .duration(200)
            .style("opacity", 0);
    };

    // Bind mouse events
    const bind = (selection, content) => {

        selection
            .on("mouseenter.tooltip", function (event, d) {

                show(event, content(d));
            })
            .on("mousemove.tooltip", function (event) {

                move(event);
            })
            .on("mouseleave.tooltip", function () {

                hide();
            });
    };

    return { show, move, hide, bind };
};