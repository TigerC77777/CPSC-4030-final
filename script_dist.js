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
    
    var svg_bar = d3.select("#barchart")
            .style("width", dimensions.width)
            .style("height", dimensions.height)
            
    dimensions.boundedWidth = dimensions.width - dimensions.margin.right - dimensions.margin.left
    dimensions.boundedHeight = dimensions.height - dimensions.margin.top - dimensions.margin.bottom
    
    var xScaleBar = d3.scaleLinear()
                    .domain([0, d3.max(data.map(function(d){return d.frame_t;}))])
                    .range([0,dimensions.boundedWidth]).padding(0.2)
    var yScaleBar = d3.scaleLinear()
                    .domain([0, d3.max(data.map(function(d){return d.displacement;}))])
                    .range([dimensions.boundedHeight,0]);
    var colorScale = d3.scaleLinear([0, 384], ["#000000", "#ff0000"])
    
    var bounds_bar = svg_bar.append("g")
        .style("transform", `translate(${dimensions.margin.left}px, ${dimensions.margin.top}px)`)
        
    var barchart = bounds_bar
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
                .attr('cx', function(d) { return xScaleBar(d.frame_t); })
                .attr('cy', function(d) { return yScaleBar(d.displacement); })
                .attr('r', 3)
                .attr('fill', d => colorScale(d.frame_t))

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
})