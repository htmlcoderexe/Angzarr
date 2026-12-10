class ActorDisplay extends UIElement
{
    #_actor = null;
    get actor() 
    {
        return this.#_actor;
    }
    set actor(value)
    {
        if(value && value.sprite)
        {
            value.sprite.play("idle");
        }
        this.#_actor = value;
    }
    static {
        UIElement.controlRegistry.mobsprite=this;
    }
    constructor(rekt,actor=undefined)
    {
        super(new Rectangle(rekt.x,rekt.y,rekt.width,rekt.height));
        this.actor = actor;
    }
    drawControl(ctx)
    {
        UIRenderer.drawFrame(ctx, 0,0,this.w,this.h, "255 0 255");
        if(this.actor && this.actor.sprite)
        {
            ctx.translate(this.w/2,this.h/2);
            this.actor.sprite.draw(ctx);
            ctx.translate(-1*this.w/2,-1*this.h/2);
        }
    }
    update(dt)
    {
        if(this.actor && this.actor.sprite)
        {
            this.actor.sprite.update(dt);
        }
    }
}