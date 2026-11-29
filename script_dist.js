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
                    .range([0,dimensions.boundedWidth]);
    var yScaleBar = d3.scaleLinear()
                    .domain([0, d3.max(data.map(function(d){return d.DISPLACEMENT;}))])
                    .range([dimensions.boundedHeight,0]);
    var tracks = data.map(function(d){ return d.track_id;})
    var unique_tracks = [...new Set(tracks)]
    unique_tracks.sort(function(a, b){ return a - b })
    var colorScale = d3.scaleOrdinal()
                    .domain(unique_tracks)
                    .range(["#000000", "#ff0000"])
    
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
                .attr('cy', function(d) { return yScaleBar(d.DISPLACEMENT); })
                .attr('r', 3)
                .attr('fill', d => colorScale(d.track_id))

    var xAxis = d3.axisBottom(xScaleBar)
            .tickValues(xScaleBar.domain()).tickSizeOuter(0)
            
    svg_bar.append("g")
        .attr("transform", "translate("+ dimensions.margin.left + "," + (dimensions.boundedHeight+dimensions.margin.bottom/4) + ")")
        .call(xAxis)
        .selectAll("text")	
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-65)");

    var yAxis = d3.axisLeft(yScaleBar)
            .tickValues(yScaleBar.domain()).tickSizeOuter(0)

    var changing_axis = svg_bar.append("g")
        .attr("transform", "translate("+dimensions.margin.left+","+ dimensions.margin.top +")")
        .call(yAxis)
        
    var track_dropdown = d3.select("#tracks").selectAll("option").nodes()
    track_dropdown.forEach(function(d){
        val = d3.select(this)
        console.log(val);
        d3.select(this)
        .on('click', function(){
            barchart.transition(500)
                    .attr('r', function(d2){ return d2.track_id == val ? 3 : 0 });
        })
    })
})