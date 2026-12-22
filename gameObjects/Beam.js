/**
 * Vertical beam that can collide with stuff
 */
class VerticalBeam extends GameObject
{
    /**
    Determines whether this damages enemies or allies.
     */
    friendly = false;
    /**
    Base damage
     */
    damage = 30;
    /**
    Damage tick cooldown
     */
    hitmaxcd=2;
    /**
    Keeps track of current cooldown
     */
    hitcd=0;
    /**
    The beam fades to nothing over this time.
     */
    maxfade = 1.0;
    /**
    Keeps track of the fade-out.
    If this is lower than maxfade, the beam is drawn proportionally faded out,
    else it is drawn at full intensity. 
    */
    fadetimer = 1.0;
    /**
    Beam "core" colour
     */
    innerColour = [200,255,220,1];
    /**
    Beam "edge" colour, best set to 0 alpha for soft edge
     */
    outerColour = [20,200,150,0.0];

    tri1 = null;
    tri2 = null;
    width = 1;
    angle = 0;

    targetX = 0;
    targetY = 0;
    originX = 0;
    originY = 0;

    /**
     * Initialises a beam at specific coordinates
     * @param {number} width - beam width
     * @param {number} startX - beam origin X
     * @param {number} startY - beam origin Y
     * @param {number} endX - beam target X, unused for vertical beam
     * @param {number} endY - beam target Y
     */
    constructor(width, startX, startY, endX, endY)
    {
        super("beam");
        this.originX = startX;
        this.originY = startY;
        this.targetX = endX;
        this.targetY = endY;
        this.width = width;
        this.updateCoordinates();
        this.hitbox = new Rectangle(
            startX-width/2,
            startY,
            width,
            endY-startY
        );
        this.originalHitbox  = new Rectangle(
            startX-width/2,
            startY,
            width,
            endY-startY
        );
    }

    updateCoordinates()
    {
        this.angle = Math.atan2(this.targetY-this.originY, this.targetX-this.originX);
        let rAX = -1 * (Math.sin(this.angle));
        let rAY = Math.cos(this.angle);

        let offset=-this.width/2;



        // set up hitbox
        let ax = this.originX+offset*rAX;
        let ay = this.originY+offset*rAY;

        let bx = this.targetX+offset*rAX;
        let by = this.targetY+offset*rAY;

        let cx = this.targetX-offset*rAX;
        let cy = this.targetY-offset*rAY;

        let dx = this.originX-offset*rAX;
        let dy = this.originY-offset*rAY;
        this.tri1 = new Triangle(ax,ay,bx,by,cx,cy);
        this.tri2 = new Triangle(cx,cy,dx,dy,ax,ay);
    }

    testHit(other)
    {
        if(other.originalHitbox)
        {
            let t1 =this.tri1.testRect(other.hitbox); 
            console.log("t1:", t1);
            let t2 = this.tri2.testRect(other.hitbox);
            console.log("t2:", t2);
            if(t1 || t2)
            {
                return true;
            }
        }
        return false;
    }
    draw(ctx)
    {
        // set up a horisontal gradient
        const grad = ctx.createLinearGradient(this.tri1.a.x,this.tri1.a.y,this.tri2.b.x,this.tri2.b.y);
        // calculate the transparency based on the fade timer
        // the defaults start fading the beam halfway through the timer
        // alpha is clamped to not exceed 1
        let fade=Math.min(1,(2*this.fadetimer/this.maxfade));
        // gradient goes edge -> core in the middle -> edge
        grad.addColorStop(0, `rgb(${this.outerColour[0]} ${this.outerColour[1]} ${this.outerColour[2]}/ ${this.outerColour[3] * fade})`);
        grad.addColorStop(0.5, `rgb(${this.innerColour[0]} ${this.innerColour[1]} ${this.innerColour[2]}/ ${this.innerColour[3] * fade})`);
        grad.addColorStop(1, `rgb(${this.outerColour[0]} ${this.outerColour[1]} ${this.outerColour[2]}/ ${this.outerColour[3] * fade})`);
        ctx.fillStyle = grad;
        //ctx.fillRect(this.hitbox.x,this.hitbox.y,this.hitbox.width,this.hitbox.height);
        ctx.strokeStyle = "red";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.tri1.a.x,this.tri1.a.y);

        ctx.lineTo(this.tri1.b.x,this.tri1.b.y);
        ctx.lineTo(this.tri1.c.x,this.tri1.c.y);
        ctx.lineTo(this.tri1.a.x,this.tri1.a.y);

        ctx.lineTo(this.tri2.b.x,this.tri2.b.y);
        ctx.lineTo(this.tri2.a.x,this.tri2.a.y);
        ctx.fill();
        ctx.stroke();

    }
    update(dT)
    {
        if(this.isDead)
            return;
        super.update(dT);
        this.updateCoordinates();


        // currently inactive, was used to implement damage ticks
        // #TODO: actually implement damage ticks
        this.hitcd-=dT;
        if(this.hitcd<0)
            this.hitcd=0;
        // update fade timer
        this.fadetimer-=dT;
        // remove the beam once it is fully faded out
        if(this.fadetimer<=0)
        {
            this.isDead=true;
            return;
        }

    }
    /**
     * Runs when this beam collides with an entity
     * @param {Actor} other 
     */
    hit(other)
    {
        // damage the other thing
        // #TODO: add proper damage ticking as it currently applies damage every frame
        other.damage(this.damage);
    }
}