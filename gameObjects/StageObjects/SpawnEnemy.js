class SpawnEnemy extends StageObject
{
    spawn;
    static {
        StageObject.register(this,"enemy");
    }
    constructor(obj)
    {
        super(obj);
        // console.warn(obj);
        this.spawn  = Hostile.fromTemplate(HostileData.hostiles[obj.enemy_type]);
        this.spawn.x=this.x;
        this.spawn.y=this.y;
        this.spawn.targetX=this.x;
        this.spawn.targetY=this.y;
    }
    trigger(scene, diff)
    {
        super.trigger(scene,diff);
        // offset the object exactly
        this.spawn.y+=diff;
        this.spawn.onDeath=()=>{
                let dtable = HostileData.dropTables[this.spawn.dropTable];
                if(dtable)
                {
                    let drops = Hostile.doDrops(dtable);
                    for(let i=0;i<drops.length;i++)
                    {
                        let ptpl = PickupData.pickups[drops[i]];
                        if(ptpl)
                        {
                            let p = Pickup.fromTemplate(ptpl)
                            p.x=this.spawn.x;
                            p.y=this.spawn.y;
                            p.sprite.randomPhase();
                            scene.addObject(p);
                        }
                    }
                }
        };
        scene.addObject(this.spawn);
    }
}