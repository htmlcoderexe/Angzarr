/**
 * Represents the player.
 */
class Player extends Actor
{
    
    /**
    keeps track of main gun cooldown.
     */
    shootingCoolDown = 0;
    currentScore = 0;
    coins=0;
    level=1;
    upgrades={
        rof:1,
        cap:1,
        bat:1,
        hp:1
    };
    inventory=null;
    /**
     * Creates a new Player with default settings.
     */
    constructor()
    {
        super(GraphicsData.get("ship_scout"), "player");
        this.slotConfig = [1,1,2];
        this.initEquipment();
        // this is the speed in pixels/sec for following the controls.
        this.speed=1200.00;
        // define hitboxes
        this.hitbox = new Rectangle(-10,-35,20,70);
        this.originalHitbox = new Rectangle(-10,-35,20,70);
        this.inventory= new Inventory(32);
        let testgun = InventoryItem.fromTemplate(ItemData.items['starter_ship1_main']);
        let testgun2 = InventoryItem.fromTemplate(ItemData.items['starter_ship2_main']);
        this.inventory.add(testgun2);
        console.log(this.tryEquip(testgun));
        console.log(this);
    }
    update(dT)
    {
        super.update(dT);
        let rof = this.stats.calculateStat("ROF");
        let count = this.stats.calculateStat("projectile_count");
        let wep = this.equipment[EQUIP_MAIN_WEAPON][0];
        if(rof > 0 && wep && wep.projectile)
        {
        // update and fire main gun
            this.shootingCoolDown-=dT;
            if(this.shootingCoolDown<=0)
            {
                // calculate cooldown based on RoF
                const bulletCD = 1/rof;
                // advance the cooldown
                this.shootingCoolDown+=bulletCD;
                // if the player is prevented from shooting for a time,
                // (most commonly if the tab has been paused by the browser)
                // large negative cooldown may accumulate
                // this causes an endless stream of bullets (one per frame)
                // until the cooldown is again positive
                // this prevents that from happening.
                if(this.shootingCoolDown<0)
                {
                    this.shootingCoolDown=0;
                }
                // spawn a bullet at player's location
                for(let i =0;i<count;i++)
                {
                    let bb = Projectile.fromTemplate(ProjectileData.projectiles[wep.projectile]);
                    if(bb)
                    {
                        let shift = (bb.hitbox.width*(count*2-1))*-0.5+bb.hitbox.width/2;
                        shift+=bb.hitbox.width*2*i;    
                        bb.x=this.hitbox.x+this.hitbox.width/2+shift;
                        bb.y=this.hitbox.y-bb.hitbox.height;
                        // make it home towards the point straight ahead of the player
                        bb.targetX=this.hitbox.x+shift;
                        bb.targetY =-1;
                        this.scene.addObject(bb);
                    }
                
                }
            }
        }
       
    }
    /**
     * Currently used as the function for firing the laser
     #TODO: move this into a proper ability definition
     */
    doSkill()
    {
        let beam = new VerticalBeam(150,this.x,this.y,this.x+100,0);
        this.scene.addObject(beam);
    }
}