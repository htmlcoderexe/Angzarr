class UITab extends UIElement
{
    title = "tab";
    static {
        UIElement.controlRegistry.tab=this;
    }
    constructor(rekt, title)
    {
        super(rekt);
        this.title = title;
        this.addEventFilter("click",(x,y)=>{
            if(y<this.parent.tabHeight)
            {
                this.parent.raiseEvent("tabclick",x);
                return [-1,-1];
            }
            console.log("mogrified to",x,y-this.parent.tabHeight);
            return [x,y-this.parent.tabHeight];
        
        });
    }
}

class TabContainer extends UIElement
{
    static {
        UIElement.controlRegistry.tabpanel=this;
    }
    #_tabindex = 0;

    get selectedIndex() {
        return this.#_tabindex;
    }
    set selectedIndex(value) {
        this.#_tabindex = value;
    }

    tabHeight = 42;

    constructor(rekt)
    {
        super(rekt);
        this.addEventListener("tabclick",(x)=>{
            let tabwidth = this.w/this.children.length;
            let index = Math.floor(x/tabwidth);
            this.#_tabindex = index;
            this.raiseEvent("change",index);
        });
    }

    update(dT)
    {
        this.children.forEach((c,i)=>{
            if(this.#_tabindex == i)
            {
                c.hidden = false;
            }
            else
            {
                c.hidden = true;
            }
        });
    }

    drawTab(ctx,title,active=false,index = 0)
    {
        
        let tabwidth = this.w/this.children.length;
        let taboffset = tabwidth * index;
        ctx.lineWidth = 3;
        ctx.textAlign="center";
        ctx.font ="bold 26px oxanium";
        ctx.strokeStyle = "#FF8000";
        ctx.fillStyle = active?"#FF4000":"#782800";
        ctx.beginPath();
        ctx.moveTo(0+taboffset+2,this.tabHeight-2.5);
        ctx.lineTo(0+taboffset+2,0.5);
        ctx.lineTo(tabwidth+taboffset-2,0.5);
        ctx.lineTo(tabwidth+taboffset-2,this.tabHeight-2.5);
        if(active)
        {
            ctx.lineTo(this.w-2, this.tabHeight-2.5);
            ctx.lineTo(this.w-2, this.h-2);
            ctx.lineTo(2, this.h-2);
            ctx.lineTo(2, this.tabHeight-2.5);
            ctx.lineTo(0+taboffset+2,this.tabHeight-2.5);
            
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active?"#FFFFFF":"#7F7F7F";
        ctx.strokeStyle = "#000000";
        ctx.strokeText(title,taboffset+tabwidth/2,20);
        ctx.fillText(title,taboffset+tabwidth/2,20);
    }
    /**
     * Draws the element to the canvas
     * @param {CanvasRenderingContext2D} ctx 
     */
    draw(ctx)
    {
        ctx.translate(this.originalHitbox.x,this.originalHitbox.y);
        this.drawControl(ctx);
        // this might be needed later to properly offset child controls?
        // ctx.translate(this.hitbox.x,this.hitbox.y);
        // base implementation just recursively draws children
        this.children.forEach((c, i)=>{
            //UIRenderer.drawFrame(ctx, taboffset,0,tabwidth, this.tabHeight);
            
            if(i==this.#_tabindex)
            {
                this.drawTab(ctx,c.title,true,i);
                ctx.translate(0, this.tabHeight);
                c.draw(ctx);
                ctx.translate(0, -this.tabHeight);
            }
            else
            {
                this.drawTab(ctx,c.title,false,i);
            }
            
        });
        ctx.translate(-this.originalHitbox.x,-this.originalHitbox.y);
        
        
    }
}