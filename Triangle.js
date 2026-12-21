class Triangle
{
    a = {x: 0, y: 0};
    b = {x: 0, y: 0};
    c = {x: 0, y: 0};

    constructor(ax,ay,bx,by,cx,cy)
    {
        this.a = {x:ax,y:ay};
        this.b = {x:bx,y:by};
        this.c = {x:cx,y:cy};
    }

    testRect(rect)
{
console.log(this.a, this.b, this.c, rect);
    const triangle = [this.a, this.b, this.c];
    const corners = [
        {x: rect.x, y: rect.y},
        {x: rect.x + rect.width, y: rect.y},
        {x: rect.x + rect.width, y: rect.y + rect.height},
        {x: rect.x, y: rect.y + rect.height}
    ];
    // ugh a robot made this 
    // apparently the algo i nicked elsewhere was broken
    // #TODO actually write this crap.
    const axes = [{x: 1, y: 0}, {x: 0, y: 1}];

    for (let i = 0; i < 3; i++)
    {
        const a = triangle[i];
        const b = triangle[(i + 1) % 3];
        axes.push({x: b.y - a.y, y: a.x - b.x});
    }

    for (const axis of axes)
    {
        const triangleProjections = triangle.map(
            p => p.x * axis.x + p.y * axis.y
        );
        const rectProjections = corners.map(
            p => p.x * axis.x + p.y * axis.y
        );

        if (
            Math.max(...triangleProjections) < Math.min(...rectProjections) ||
            Math.max(...rectProjections) < Math.min(...triangleProjections)
        ) {
            return false;
        }
    }

    return true;
}

    checkCorner(pointA, pointB, corners)
    {
        let result = false;
        let line = {x:pointA.x-pointB.x, y:pointA.y-pointB.y};
        // {line.x, line.y, 0} x {0,0,1}
        let normal = {
            x:line.y,
            y:0-line.x
        };
        corners.forEach((c)=>{
            let a =[normal.x,normal.y];
            let b = [c.x-pointB.x,c.y-pointB.y];
            // a • b
            let D = a.reduce((l,r,i)=>l+r*b[i],0);
            //console.log(D);
            if(isNaN(D))
            {
                console.log(pointA,pointB,corners,a,b);
            }
            if(D < 0)
            {
                result = true;
            }
        });
        //console.log("edge "+(result?"pass":"fail"));
        return result;
    }

}