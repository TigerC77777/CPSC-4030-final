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

    var changing_axis = svg.append("g")
        .attr("transform", "translate("+dimensions.margin.left+","+ dimensions.margin.top +")")
        .call(yAxis)
        
    // Add dropdown options
    var track_dropdown = d3.select("#tracks")
    track_dropdown.append('option')
        .attr("value", "all")
        .html("All Tracks")
        .on('click', function(){ scatterplot.transition(500).attr('r', 3) })
    
    var tracks = data.map(function(d){ return d.track_id;})
    var unique_tracks = [...new Set(tracks)]
    unique_tracks.sort(function(a, b){ return a - b })
    unique_tracks.forEach(function(d){ 
        track_dropdown.append('option')
        .attr("value", d)
        .html(`Track ${d}`)
        .on('click', function(){
            scatterplot.transition(500)
                .attr('r', function(d2){ return d2.track_id == d ? 3 : 0; })
        })
    })
        
    d3.select("#scatter").on('click', function(){
        yScale.domain(data.map(function(d){return d.position_y_t;}).sort(function(a, b){ return b - a }))
        
        scatterplot.transition(500)
            .attr('cy', function(d) { return yScale(d.position_y_t); })
            
        //changing_axis.transition().call(yAxis)
    })
    d3.select("#bar").on('click', function(){
        yScale.domain(data.map(function(d){return d.position_y_t;}).sort(function(a, b){ return a - b }))
        
        scatterplot.transition(500)
            .attr('cy', function(d) { return yScale(d.position_y_t); })
            
        //changing_axis.transition().call(yAxis)
    })
})