class ItemDisplay extends UIElement
{
    #_item = null;
    inventoryIndex =0;
    get item() 
    {
        return this.#_item;
    }
    set item(value)
    {
        if(value && value.inventorySprite)
        {
            value.inventorySprite.play("inventory");
        }
        this.#_item = value;
    }
    static {
        UIElement.controlRegistry.itemslot=this;
    }
    constructor(rekt,item=undefined)
    {
        super(new Rectangle(rekt.x,rekt.y,64,64));
        this.item = item;
        this.addEventListener("click",(x,y)=>
        {
            if(this.parent && this.parent.control_name=="inventory")
            {
                this.parent.selectedIndex = this.inventoryIndex;
                console.log(x,y,this.parent,this.inventoryIndex);
                return true;
            }
        });
    }
    drawControl(ctx)
    {
        UIRenderer.drawFrame(ctx, 0,0,this.w,this.h);
        if(this.highlighted)
        {
            UIRenderer.drawFrame(ctx, 0,0,this.w,this.h,"","200 32 0");
        }
        if(this.item)
        {
            if(this.item.count>1)
            {
                // font, #TODO: replace with something cooler, Geo font looks nice
                ctx.font = "bold 16px oxanium";
                // braindead centering logic at 3AM
                ctx.textAlign="left";
                ctx.textBaseline="bottom";
                // draw the shit
                ctx.lineWidth = 2;
                ctx.strokeStyle="#000000";
                ctx.fillStyle="#FFFFFF";
                ctx.strokeText(this.item.count,12,64-3);
                ctx.fillText(this.item.count,12,64-3);
            }
            if(this.item.inventorySprite)
            {
                ctx.translate(32,32);
                this.item.inventorySprite.draw(ctx);
                ctx.translate(-32,-32);
            }
        }
    }
    update(dt)
    {
        if(this.item && this.item.inventorySprite)
        {
            this.item.inventorySprite.update(dt);
        }
    }
}