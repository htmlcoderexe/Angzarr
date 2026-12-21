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
        //console.log("testing rect/tri");
        let corners = [
            {x:rect.x,y:rect.y},
            {x:rect.x+rect.width,y:rect.y+rect.height},
            {x:rect.x+rect.width,y:rect.y},
            {x:rect.x,y:rect.y+rect.height}
        ];
        
        //console.log("edge 1");
        if(!this.checkCorner(this.a,this.b,corners))
        {
            return false;
        }
        //console.log("edge 2");
        if(!this.checkCorner(this.b,this.c,corners))
        {
            return false;
        }
        
        console.log("edge 3");
        if(!this.checkCorner(this.c,this.a,corners))
        {
            return false;
        }
        
        console.log("collision!!");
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