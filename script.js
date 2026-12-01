d3.csv("GT_FLD_U87.csv").then(function (data){

    var dimensions = ({
            width: 900, 
            height: 550,
            margin: {
            top: 10,
            right: 10,
            bottom: 76,
            left: 40
        }
    })

    // Draw the first visualization, showing positions
    var svg = d3.select("#scatterplot")
                .style("width", dimensions.width)
                .style("height", dimensions.height)

    dimensions.boundedWidth = dimensions.width - dimensions.margin.right - dimensions.margin.left
    dimensions.boundedHeight = dimensions.height - dimensions.margin.top - dimensions.margin.bottom
    
    var xScale = d3.scaleBand()
            .domain(data.map(function(d){return d.position_x_t;}).sort(function(a, b){ return a - b }))
            .range([0,dimensions.boundedWidth]).padding(0.2)
    var yScale = d3.scaleBand()
            .domain(data.map(function(d){return d.position_y_t;}).sort(function(a, b){ return b - a }))
            .range([0,dimensions.boundedHeight])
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
            .style("width", dimensions.width)
            .style("height", dimensions.height)
            
    //console.log(d3.max(data.map(function(d){return d.frame_t;})))
    var xScaleDist = d3.scaleLinear()
                    .domain([0, 384])
                    .range([0,dimensions.boundedWidth]);
    var yScaleDist = d3.scaleLinear()
                    .domain([0, d3.max(data.map(function(d){return d.DISPLACEMENT;}))])
                    .range([dimensions.boundedHeight,0]);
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

    // Setup axes for both visualizations
    var xAxis = d3.axisBottom(xScale)
            .tickValues(xScale.domain().filter(function(d,i){ return !(i%100)})).tickSizeOuter(0)
            .tickFormat(d3.format(".3r"))

    svg.append("g")
        .attr("transform", "translate("+ dimensions.margin.left + "," + (dimensions.boundedHeight+dimensions.margin.bottom/4) + ")")
        .call(xAxis)
        .selectAll("text")	
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-65)");

    var yAxis = d3.axisLeft(yScale)
            .tickValues(yScale.domain().filter(function(d,i){ return !(i%100)})).tickSizeOuter(0)
            .tickFormat(d3.format(".3r"))

    svg.append("g")
        .attr("transform", "translate("+dimensions.margin.left+","+ dimensions.margin.top +")")
        .call(yAxis)

    var xAxisDist = d3.axisBottom(xScaleDist).ticks(20, "s")
    svg_dist.append("g")
        .attr("transform", "translate("+ dimensions.margin.left + "," + (dimensions.boundedHeight+dimensions.margin.bottom/4) + ")")
        .call(xAxisDist)
        .selectAll("text")	
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-65)");
        
    var yAxisDist = d3.axisLeft(yScaleDist).tickValues([10, 20, 30, 40, 50, 60, 70, 80, 90, 100])
    svg_dist.append("g")
        .attr("transform", "translate("+dimensions.margin.left+","+ dimensions.margin.top +")")
        .call(yAxisDist)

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
        })
    })
})