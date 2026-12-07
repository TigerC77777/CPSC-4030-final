
d3.csv("GT_FLD_U87.csv", d => ({
    track: +d.track_id,
    id: d.cell_id,
    parent: d.PARENT_ID,
    frame: +d.frame_t,
    x: +d.position_x_t,
    y: +d.position_y_t,
    distance: d.DISPLACEMENT.trim() === "" ? NaN : +d.DISPLACEMENT,
    status: d.FUTURE_STATUS
})).then(data => {
    const groups = d3.group(data, d => d.track);
    const ids = Array.from(groups.keys()).sort(d3.ascending);
    const selected = new Set();
    const color = d3.scaleOrdinal(ids, d3.schemeTableau10);
    const tracks = d3.select("#tracks");

    tracks.selectAll("option").data(ids).join("option")
        .attr("value", d => d)
        .text(d => `Track ${d}`);

    const outcomes = d3.select("#futures");

    const labels = {
        ok: "Recorded continuation",
        divided: "Division",
        no_future: "No recorded future"
    };

    const statusColor = d3.scaleOrdinal(
        ["ok", "divided", "no_future"],
        ["#94a3b8", "#2563eb", "#ea580c"]
    );

    outcomes.selectAll("option")
        .data(["all", "ok", "divided", "no_future"])
        .join("option")
        .attr("value", d => d)
        .text(d => d === "all" ? "All outcomes" : labels[d]);

    const setup = (id, width, height, margin) => {
        const svg = d3.select(id);
        const g = svg.append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        return {
            g,
            w: width - margin.left - margin.right,
            h: height - margin.top - margin.bottom
        };
    };

    const axisLabels = (g, w, h, x, y) => {
        g.append("text")
            .attr("x", w / 2)
            .attr("y", h + 42)
            .attr("text-anchor", "middle")
            .attr("font-size", 12)
            .text(x);

        g.append("text")
            .attr("transform", `translate(-44,${h / 2}) rotate(-90)`)
            .attr("text-anchor", "middle")
            .attr("font-size", 12)
            .text(y);
    };

    const a = setup("#scatterplot", 650, 500, {
        top: 20, right: 20, bottom: 65, left: 65
    });

    const x = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.x)])
        .nice()
        .range([0, a.w]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.y)])
        .nice()
        .range([a.h, 0]);

    a.g.append("g")
        .attr("transform", `translate(0,${a.h})`)
        .call(d3.axisBottom(x));

    a.g.append("g").call(d3.axisLeft(y));

    axisLabels(a.g, a.w, a.h, "X Position", "Y Position");

    const visible = data.filter(d => d.x >= 0 && d.y >= 0);

    const dots = a.g.append("g")
        .selectAll("circle")
        .data(visible)
        .join("circle")
        .attr("cx", d => x(d.x))
        .attr("cy", d => y(d.y))
        .attr("r", 1.6)
        .attr("fill", "#64748b")
        .attr("opacity", 0.26);

    const pathLayer = a.g.append("g")
        .attr("pointer-events", "none");

    const focus = a.g.append("g");

    const byId = new Map(data.map(d => [d.id, d]));

    const legend = d3.select("#legend");

    legend.append("text")
        .attr("x", 10)
        .attr("y", 18)
        .attr("font-size", 13)
        .text("Gray: all positions | Color: selected tracks");

    legend.append("text")
        .attr("x", 10)
        .attr("y", 36)
        .attr("font-size", 11)
        .text(`${data.length - visible.length} negative-coordinate observations omitted.`);

    function calculateStats(id, rows) {
        const values = rows
            .filter(d => d.status === "ok" && Number.isFinite(d.distance))
            .map(d => d.distance)
            .sort(d3.ascending);

        const q1 = d3.quantileSorted(values, 0.25);
        const median = d3.quantileSorted(values, 0.5);
        const q3 = d3.quantileSorted(values, 0.75);
        const iqr = q3 - q1;

        const inside = values.filter(
            v => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr
        );

        return {
            id,
            n: values.length,
            q1,
            median,
            q3,
            low: d3.min(inside),
            high: d3.max(inside),
            outliers: values.filter(
                v => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr
            )
        };
    }

    const stats = ids.map(id =>
        calculateStats(id, groups.get(id))
    ).filter(d => d.n);

    const pooled = calculateStats("All", data);

    const b = setup("#barchart", 650, 500, {
        top: 20, right: 20, bottom: 75, left: 70
    });

    const maxDist = d3.max(
        data.filter(d => Number.isFinite(d.distance)),
        d => d.distance
    );

    const by = d3.scaleLinear()
        .domain([0, maxDist])
        .nice()
        .range([b.h, 0]);

    b.g.append("g").call(d3.axisLeft(by));

    axisLabels(
        b.g, b.w, b.h + 10,
        "Track ID",
        "Frame-to-Frame Movement"
    );

    const bxAxis = b.g.append("g")
        .attr("transform", `translate(0,${b.h})`);

    const boxes = b.g.append("g");

    const c = setup("#life", 1200, 450, {
        top: 20, right: 30, bottom: 70, left: 65
    });

    const cx = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.frame)])
        .nice()
        .range([0, c.w]);

    const cy = d3.scaleBand()
        .domain(ids)
        .range([0, c.h])
        .padding(0.2);

    c.g.append("g")
        .attr("transform", `translate(0,${c.h})`)
        .call(d3.axisBottom(cx));

    const cyAxis = c.g.append("g");

    axisLabels(
        c.g, c.w, c.h,
        "Frame (First to Last Observed)",
        "Track ID"
    );

    const spans = ids.map(id => ({
        id,
        start: d3.min(groups.get(id), d => d.frame),
        end: d3.max(groups.get(id), d => d.frame)
    }));

    const bars = c.g.append("g");
    const events = c.g.append("g");

    const lifeLegend = d3.select("#life-legend");

    ["ok", "divided", "no_future"].forEach((s, i) => {
        lifeLegend.append("rect")
            .attr("x", i * 270 + 10)
            .attr("y", 9)
            .attr("width", 14)
            .attr("height", 14)
            .attr("fill", statusColor(s));

        lifeLegend.append("text")
            .attr("x", i * 270 + 30)
            .attr("y", 21)
            .attr("font-size", 13)
            .text(labels[s]);
    });

    lifeLegend.append("text")
        .attr("x", 10)
        .attr("y", 42)
        .attr("font-size", 12)
        .text("Gray intervals show observed track duration, not individual cell lifespan.");

    d3.select("#life")
        .select(function() { return this.parentNode; })
        .select("h2")
        .text("Track Duration and Recorded Outcomes");

    function updateLife() {
        const shown = selected.size
            ? ids.filter(id => selected.has(id))
            : ids;

        cy.domain(shown);

        cyAxis.call(
            d3.axisLeft(cy).tickValues(
                shown.filter((d, i) =>
                    i % Math.max(1, Math.ceil(shown.length / 24)) === 0
                )
            )
        );

        const filter = outcomes.property("value");

        bars.selectAll("rect")
            .data(spans.filter(d => shown.includes(d.id)), d => d.id)
            .join("rect")
            .attr("x", d => cx(d.start))
            .attr("y", d => cy(d.id) + (cy.bandwidth() - Math.min(12, cy.bandwidth())) / 2)
            .attr("width", d => Math.max(1, cx(d.end) - cx(d.start)))
            .attr("height", Math.min(12, cy.bandwidth()))
            .attr("fill", "#cbd5e1")
            .selectAll("title")
            .data(d => [d])
            .join("title")
            .text(d => `Track ${d.id}: Frames ${d.start}-${d.end}`);

        const records = data.filter(d =>
            shown.includes(d.track) &&
            (filter === "all" ? d.status !== "ok" : d.status === filter)
        );

        events.selectAll("circle")
            .data(records, d => d.id)
            .join("circle")
            .attr("cx", d => cx(d.frame))
            .attr("cy", d => cy(d.track) + cy.bandwidth() / 2)
            .attr("r", Math.min(4, Math.max(1.3, cy.bandwidth() / 2)))
            .attr("fill", d => statusColor(d.status))
            .selectAll("title")
            .data(d => [d])
            .join("title")
            .text(d => `Track ${d.track}, Frame ${d.frame}: ${labels[d.status]}`);
    }

    function update() {
        const chosen = visible.filter(d => selected.has(d.track));

        dots.attr("opacity", selected.size ? 0.12 : 0.26);

        const links = chosen
            .map(d => ({
                child: d,
                parent: byId.get(d.parent)
            }))
            .filter(d =>
                d.parent &&
                d.parent.track === d.child.track &&
                d.parent.x >= 0 &&
                d.parent.y >= 0
            );

        pathLayer.selectAll("line")
            .data(links, d => d.child.id)
            .join("line")
            .attr("x1", d => x(d.parent.x))
            .attr("y1", d => y(d.parent.y))
            .attr("x2", d => x(d.child.x))
            .attr("y2", d => y(d.child.y))
            .attr("stroke", d => color(d.child.track))
            .attr("stroke-width", 1.4)
            .attr("opacity", 0.65);

        focus.selectAll("circle")
            .data(chosen, d => d.id)
            .join("circle")
            .attr("cx", d => x(d.x))
            .attr("cy", d => y(d.y))
            .attr("r", 2.8)
            .attr("fill", d => color(d.track))
            .selectAll("title")
            .data(d => [d])
            .join("title")
            .text(d => `Track ${d.track}, Frame ${d.frame}\nX: ${d.x.toFixed(2)}, Y: ${d.y.toFixed(2)}`);

        const shown = selected.size
            ? stats.filter(d => selected.has(d.id))
            : [pooled];

        const bx = d3.scaleBand()
            .domain(shown.map(d => d.id))
            .range([0, b.w])
            .padding(0.35);

        bxAxis.call(
            d3.axisBottom(bx).tickValues(
                bx.domain().filter((d, i) =>
                    i % Math.max(1, Math.ceil(shown.length / 15)) === 0
                )
            )
        );

        boxes.selectAll("*").remove();

        const g = boxes.selectAll("g")
            .data(shown)
            .join("g")
            .attr("transform", d =>
                `translate(${bx(d.id) + bx.bandwidth() / 2},0)`
            );

        const bw = Math.min(85, bx.bandwidth());

        g.append("line")
            .attr("y1", d => by(d.low))
            .attr("y2", d => by(d.high))
            .attr("stroke", "#334155");

        g.append("rect")
            .attr("x", -bw / 2)
            .attr("width", bw)
            .attr("y", d => by(d.q3))
            .attr("height", d => Math.max(1, by(d.q1) - by(d.q3)))
            .attr("fill", d => d.id === "All" ? "#94a3b8" : color(d.id))
            .attr("opacity", 0.75)
            .attr("stroke", "#334155");

        g.append("line")
            .attr("x1", -bw / 2)
            .attr("x2", bw / 2)
            .attr("y1", d => by(d.median))
            .attr("y2", d => by(d.median))
            .attr("stroke", "#111827")
            .attr("stroke-width", 2);

        ["low", "high"].forEach(k => {
            g.append("line")
                .attr("x1", -bw / 4)
                .attr("x2", bw / 4)
                .attr("y1", d => by(d[k]))
                .attr("y2", d => by(d[k]))
                .attr("stroke", "#334155");
        });

        g.selectAll("circle")
            .data(d => d.outliers)
            .join("circle")
            .attr("cy", d => by(d))
            .attr("r", 2)
            .attr("fill", "#334155")
            .attr("opacity", 0.35);

        g.append("title")
            .text(d => `Track ${d.id}\nObservations: ${d.n}\nMedian: ${d.median.toFixed(2)}\nQ1: ${d.q1.toFixed(2)}\nQ3: ${d.q3.toFixed(2)}`);

        d3.select("#summary").text(
            selected.size
                ? `${selected.size} selected tracks | ${chosen.length} visible selected positions`
                : `All ${ids.length} tracks | ${data.length} observations. Select tracks to compare movement.`
        );

        updateLife();
    }

    tracks.on("change", function() {
        selected.clear();

        Array.from(this.selectedOptions).forEach(o =>
            selected.add(+o.value)
        );

        update();
    });

    d3.select("#reset").on("click", () => {
        selected.clear();
        tracks.selectAll("option").property("selected", false);
        update();
    });

    outcomes.on("change", updateLife);

    update();

}).catch(error => {
    console.error(error);

    d3.select("#summary").text(
        "Unable to load data. Check the CSV filename and run with Live Server."
    );
});
