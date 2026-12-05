d3.csv("GT_FLD_U87.csv").then(function (data){

    var dimensions = ({
        width1: 650,
        height1: 650,
        width2: 850,
        height2: 550,
        width3: 1500,
        height3: 550,
        margin: {
            top: 10,
            right: 10,
            bottom: 76,
            left: 40
        }
    })

    // Draw the first visualization, showing positions
    var svg = d3.select("#scatterplot")
                .style("width", dimensions.width1)
                .style("height", dimensions.height1)

    dimensions.boundedWidth1 = dimensions.width1 - dimensions.margin.right - dimensions.margin.left
    dimensions.boundedHeight1 = dimensions.height1 - dimensions.margin.top - dimensions.margin.bottom
    dimensions.boundedWidth2 = dimensions.width2 - dimensions.margin.right - dimensions.margin.left
    dimensions.boundedHeight2 = dimensions.height2 - dimensions.margin.top - dimensions.margin.bottom
    dimensions.boundedWidth3 = dimensions.width3 - dimensions.margin.right - dimensions.margin.left
    dimensions.boundedHeight3 = dimensions.height3 - dimensions.margin.top - dimensions.margin.bottom
    
    var xScale = d3.scaleBand()
            .domain(data.map(function(d){return d.position_x_t;}).sort(function(a, b){ return a - b }))
            .range([0,dimensions.boundedWidth1]).padding(0.2)
    var yScale = d3.scaleBand()
            .domain(data.map(function(d){return d.position_y_t;}).sort(function(a, b){ return b - a }))
            .range([0,dimensions.boundedHeight1])
    var colorScale = d3.scaleLinear([0, 384], ["#000000", "#ff0000"])

    var bounds = svg.append("g")
        .style("transform", `translate(${dimensions.margin.left}px, ${dimensions.margin.top}px)`)

    var scatterplot = bounds
                .selectAll("bar")
                .data(data) 
                .enter()
                .append('circle')
                .on('mouseover', function(d, i){
                    d3.select(this)
                    .attr("stroke", "black")
                    .attr("stroke-width", "1")
                })
                .on('mouseout', function(d, i){
                    d3.select(this)
                    .attr("stroke-width", "0")
                })
                .attr('cx', function(d) { return xScale(d.position_x_t); })
                .attr('cy', function(d) { return yScale(d.position_y_t); })
                .attr('r', 3)
                .attr("fill", d => colorScale(d.frame_t))
          
    // Draw the second visualization, showing distances
    var svg_dist = d3.select("#barchart")
            .style("width", dimensions.width2)
            .style("height", dimensions.height2)
            
    var xScaleDist = d3.scaleLinear()
                    .domain([0, 384])
                    .range([0,dimensions.boundedWidth2]);
    var yScaleDist = d3.scaleLinear()
                    .domain([0, d3.max(data.map(function(d){return d.DISPLACEMENT;}))])
                    .range([dimensions.boundedHeight2,0]);
    var tracks = data.map(function(d){ return d.track_id;})
    var unique_tracks = [...new Set(tracks)]
    unique_tracks.sort(function(a, b){ return a - b })
    var colorScaleDist = d3.scaleLinear([0, 113], ["#000000", "#0088ff"])
         
    var bounds_dist = svg_dist.append("g")
        .style("transform", `translate(${dimensions.margin.left}px, ${dimensions.margin.top}px)`)
    var distchart = bounds_dist
                .selectAll("bar")
                .data(data)
                .enter()
                .append('circle')
                .on('mouseover', function(d, i){
                    d3.select(this)
                    .attr("stroke", "black")
                    .attr("stroke-width", "1")
                })
                .on('mouseout', function(d, i){
                    d3.select(this)
                    .attr("stroke-width", "0")
                })
                .attr('cx', function(d) { return xScaleDist(d.frame_t); })
                .attr('cy', function(d) { return yScaleDist(d.DISPLACEMENT); })
                .attr('r', 3)
                .attr('fill', d => colorScaleDist(unique_tracks.indexOf(d.track_id)))
    
    // Add lines between points on second visualization
    var track_groups = []
    for (let i = 0; i < unique_tracks.length; i++)
    {
        var added_array = []
        data.forEach(function(d){
            if (d.track_id == unique_tracks[i])
            {
                added_array.push(d)
            }
        })
        track_groups.push(added_array)
    }
    
    var bounds_lines = svg_dist.append("g")
        .style("transform", `translate(${dimensions.margin.left}px, ${dimensions.margin.top}px)`)
    const line = d3.line().x((d) => xScaleDist(d.frame_t)).y((d) => yScaleDist(d.DISPLACEMENT))
    for (let j = 0; j < track_groups.length; j++)
    {
        bounds_lines.selectAll("bar").data(track_groups[j]).enter()
                    .append("path").attr("d", line(track_groups[j]))
                    .attr("stroke", d => colorScaleDist(unique_tracks.indexOf(d.track_id)))
                    .attr("stroke-width", 1)
                    .attr("fill", "none")
    }

    // Setup axes for both visualizations
    var dummyAxisScaleX = d3.scaleLinear()
                .domain([d3.min(data.map(function(d){return d.position_x_t;})), d3.max(data.map(function(d){return d.position_x_t;}))])
                .range([0, dimensions.boundedWidth1]);
    var xAxis = d3.axisBottom(dummyAxisScaleX).ticks(20, "s")

    svg.append("g")
        .attr("transform", "translate("+ dimensions.margin.left + "," + (dimensions.boundedHeight1+dimensions.margin.bottom/4) + ")")
        .call(xAxis)
        .selectAll("text")	
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-65)")
    svg.append("text")
        .attr("x", 295).attr("y", 630)
        .html("X Position")

    var dummyAxisScaleY = d3.scaleLinear()
                    .domain([0, 900])
                    .range([dimensions.boundedHeight1,0]);
    var yAxis = d3.axisLeft(dummyAxisScaleY).ticks(20, "s")

    svg.append("g")
        .attr("transform", "translate("+dimensions.margin.left+","+ dimensions.margin.top +")")
        .call(yAxis)
    svg.append("text")
        .attr("x", 12).attr("y", 330).attr("transform", "rotate(-90 12,330)")
        .html("Y Position")

    var xAxisDist = d3.axisBottom(xScaleDist).ticks(20, "s")
    svg_dist.append("g")
        .attr("transform", "translate("+ dimensions.margin.left + "," + (dimensions.boundedHeight2+dimensions.margin.bottom/4) + ")")
        .call(xAxisDist)
        .selectAll("text")	
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-65)");
    svg_dist.append("text")
        .attr("x", 425).attr("y", 530)
        .html("Frame")
        
    var yAxisDist = d3.axisLeft(yScaleDist).tickValues([10, 20, 30, 40, 50, 60, 70, 80, 90, 100])
    svg_dist.append("g")
        .attr("transform", "translate("+dimensions.margin.left+","+ dimensions.margin.top +")")
        .call(yAxisDist)
    svg_dist.append("text")
        .attr("x", 12).attr("y", 290).attr("transform", "rotate(-90 12,290)")
        .html("Displacement")

    // Add dropdown options
    var track_dropdown = d3.select("#tracks")
    track_dropdown.append('option')
        .attr("value", "all")
        .html("All Tracks")
        .on('click', function(){
            scatterplot.transition(500).attr('r', 3);
            distchart.transition(500).attr('r', 3);
        })
    
    var tracks = data.map(function(d){ return d.track_id;})
    var unique_tracks = [...new Set(tracks)]
    unique_tracks.sort(function(a, b){ return a - b })
    unique_tracks.forEach(function(d){ 
        track_dropdown.append('option')
        .attr("value", d)
        .html(`Track ${d}`)
        .on('click', function(){
            scatterplot.transition(500).attr('r', function(d2){ return d2.track_id == d ? 3 : 0; });
            distchart.transition(500).attr('r', function(d2){ return d2.track_id == d ? 3 : 0; });
            bounds_lines.transition(500).attr('stroke', function(d2){ return d2.track_id == d ? d => colorScaleDist(unique_tracks.indexOf(d.track_id)) : 'none' });
        })
    })
    
    // Add legend
    var legend = d3.select("#legend")
    var gradient_pos = legend.append("linearGradient")
                     .attr("id", "grad1")
                     .attr("x1", "0%").attr("x2", "100%")
                     .attr("y1", "0%").attr("y2", "0%")
    gradient_pos.append("stop").attr("offset", "0%").attr("stop-color", "#000000")
    gradient_pos.append("stop").attr("offset", "100%").attr("stop-color", "#ff0000")
    var gradient_dist = legend.append("linearGradient")
                     .attr("id", "grad2")
                     .attr("x1", "0%").attr("x2", "100%")
                     .attr("y1", "0%").attr("y2", "0%")
    gradient_dist.append("stop").attr("offset", "0%").attr("stop-color", "#000000")
    gradient_dist.append("stop").attr("offset", "100%").attr("stop-color", "#0088ff")
    
    legend.append("rect")
          .attr("x", 0).attr("y", 21)
          .attr("width", 250).attr("height", 30)
          .attr("fill", "url(#grad1)")
    legend.append("rect")
          .attr("x", 280).attr("y", 21)
          .attr("width", 250).attr("height", 30)
          .attr("fill", "url(#grad2)")
    legend.append("text")
          .attr("x", 35).attr("y", 15)
          .html("Position Legend (Frame)")
    legend.append("text")
          .attr("x", 315).attr("y", 15)
          .html("Distance Legend (Track)")
    legend.append("text")
          .attr("x", 5).attr("y", 42).attr("fill", "white")
          .html("0")
    legend.append("text")
          .attr("x", 216).attr("y", 42).attr("fill", "white")
          .html("384")
    legend.append("text")
          .attr("x", 285).attr("y", 42).attr("fill", "white")
          .html("0")
    legend.append("text")
          .attr("x", 490).attr("y", 42).attr("fill", "white")
          .html("1057")
          
    // Draw the third visualization, showing cell futures
    var svg_life = d3.select("#life")
            .style("width", dimensions.width3)
            .style("height", dimensions.height3)
    var xScaleLife = d3.scaleBand()
            .domain(data.map(function(d){return d.cell_id;}).sort(function(a, b){ return a - b }))
            .range([0, dimensions.boundedWidth3]).padding(0.2)
    var yScaleLife = d3.scaleLinear([0, 384], [dimensions.boundedHeight3, 0])
    function lifeColorScale(d) {
        if (d.FUTURE_STATUS == "ok") return "#888888";
        else if (d.FUTURE_STATUS == "divided") return "#0000ff";
        else return "#ff8800";
    }

    var bounds_life = svg_life.append("g")
        .style("transform", `translate(${dimensions.margin.left}px, ${dimensions.margin.top}px)`)
    var life_barchart = bounds_life
                        .selectAll("bar")
                        .data(data)
                        .enter()
                        .append("rect")
                        .on('mouseover', function(d, i){
                            d3.select(this)
                            .attr("stroke", "black")
                            .attr("stroke-width", "1")
                        })
                        .on('mouseout', function(d, i){
                            d3.select(this)
                            .attr("stroke-width", "0")
                        })
                        .attr("x", function(d){ return xScaleLife(d.cell_id); })
                        .attr("width", xScaleLife.bandwidth)
                        .attr("y", function(d){ return yScaleLife(d.frame_t); })
                        .attr("height", function(d){ return dimensions.boundedHeight3 - yScaleLife(d.frame_t); })
                        .attr("fill", d => lifeColorScale(d))
    var dummyAxisLifeX = d3.scaleLinear()
                .domain([d3.min(data.map(function(d){return d.cell_id;})), d3.max(data.map(function(d){return d.cell_id;}))])
                .range([dimensions.boundedWidth3, 0]);
    var xAxisLife = d3.axisBottom(dummyAxisLifeX).ticks(40, "s")
    svg_life.append("g")
        .attr("transform", "translate("+ dimensions.margin.left + "," + (dimensions.boundedHeight3+dimensions.margin.bottom/4) + ")")
        .call(xAxisLife)
        .selectAll("text")	
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-65)");
    svg_life.append("text")
        .attr("x", 750).attr("y", 530)
        .html("Cell ID")
    var yAxisLife = d3.axisLeft(yScaleLife).ticks(20, "s")
    svg_life.append("g")
        .attr("transform", "translate("+dimensions.margin.left+","+ dimensions.margin.top +")")
        .call(yAxisLife)
    svg_life.append("text")
        .attr("x", 12).attr("y", 290).attr("transform", "rotate(-90 12,290)")
        .html("Frame")
    
    // Add dropdown options
    var future_dropdown = d3.select("#futures")
    future_dropdown.append('option')
        .attr("value", "all")
        .html("All Cells")
        .on('click', function(){
            life_barchart.transition(500).attr("fill", d => lifeColorScale(d))
        })
    future_dropdown.append('option')
        .attr("value", "no-future")
        .html("No Future")
        .on('click', function(){
            life_barchart.transition(500).attr("fill", function(d){ return d.FUTURE_STATUS == "ok" ? 'none' : lifeColorScale(d); })
        })
    future_dropdown.append('option')
        .attr("value", "deaths")
        .html("Apoptosis Only")
        .on('click', function(){
            life_barchart.transition(500).attr("fill", function(d){ return d.FUTURE_STATUS == "no_future" ? lifeColorScale(d) : 'none'; })
        })
    future_dropdown.append('option')
        .attr("value", "divides")
        .html("Mitosis Only")
        .on('click', function(){
            life_barchart.transition(500).attr("fill", function(d){ return d.FUTURE_STATUS == "divided" ? lifeColorScale(d) : 'none'; })
        })
        
    // Add legend
    var legend2 = d3.select("#life-legend")
    legend2.append("rect")
          .attr("x", 10).attr("y", 21)
          .attr("width", 30).attr("height", 30)
          .attr("fill", "#888888")
    legend2.append("rect")
          .attr("x", 80).attr("y", 21)
          .attr("width", 30).attr("height", 30)
          .attr("fill", "#ff8800")
    legend2.append("rect")
          .attr("x", 150).attr("y", 21)
          .attr("width", 30).attr("height", 30)
          .attr("fill", "#0000ff")
    legend2.append("text")
          .attr("x", 39).attr("y", 15)
          .html("Future Legend")
    legend2.append("text")
          .attr("x", 0).attr("y", 65)
          .html("Future")
    legend2.append("text")
          .attr("x", 57).attr("y", 65)
          .html("Apoptosis")
    legend2.append("text")
          .attr("x", 138).attr("y", 65)
          .html("Mitosis")
})