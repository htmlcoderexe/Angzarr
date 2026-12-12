/**
 * Represents an active entity on the playing field, such as the player or an enemy.
 */
class Actor extends GameObject
{
    /**
    Entity's current hitpoints.
     */
    HP = 10;
    /**
    Entity's full hitpoints.
     */
    MaxHP = 10;
    stats = new StatBlock();
    effects = [];
    /**
    List of abilities usable by the entity.
     */
    abilities = [];
    /**
    Contains any equipment carried.
     */
    equipment = [[],[],[]];
    /**
    Defines available slots of each type (hull, main weapon, modules)
     */
    slotConfig = [1,1,1];
    /**
     * Creates a new entity, given visual data and type, defaulting to "actor"
     * @param {Array} shape - the visual data, see other classes or VectorSprite class for information on how it should be structured.
     * @param {string} type - object type, defaults to "actor" 
     */
    constructor(shape, type="actor")
    {
        super(type);
        // creates the VectorSprite to be rendered
        this.sprite=shape;
    }
    initEquipment()
    {
        this.slotConfig.forEach((capacity,slot)=>{
            this.equipment[slot] = new Array(capacity);
            console.log(slot, capacity);
        });
    }
    refresh()
    {
        this.MaxHP=this.stats.calculateStat("HP");
        this.HP=this.MaxHP;
        this.abilities.forEach((a)=>{
            a.refresh();
        });
        console.log("refreshed", this);
    }
    /**
     * Updates the entity state
     * @param {number} dT - elapsed time
     */
    update(dT)
    {
        // update charges, cooldowns etc
        this.abilities.forEach((a)=>{
            a.update(dT);
        });
        this.effects.forEach((e)=>{
            e.update(dT);
            if(e.expired)
            {
                e.remove(this);
                
            }
        });
        this.effects=this.effects.filter((e)=>e.expired);
        this.MaxHP=this.stats.calculateStat("HP");
        this.HP+=this.stats.calculateStat("HPRegen")*dT;
        this.HP=Math.min(this.MaxHP,this.HP);
        if(this.HP<=0)
            this.die();
        super.update(dT);
    }
    /**
     * Applies damage to the entity
     * @param {number} amount - raw amount to apply
     * @param {any} type - damage type
     */
    damage(amount, type=0)
    {
        // currently just applies the damage as is
        this.HP-=amount;
        // kill the entity before next update does
        if(this.HP<=0)
        {
            this.die();
        }
        // apply a red flash effect
        this.sprite.applyFade("255 0 0",0.5);
    }
    applyEffect(effect,ttl=-1)
    {
        this.effects.push(effect);
        if(ttl!=-1)
        {
            effect.ttl=ttl;
        }
        effect.apply(this);
    }
    applyBoost(stat, flat, multiplier, ttl)
    {
        let boost = new StatEntry(stat,flat,multiplier,STAT_EFFECT);
        let effect = new Effect([boost],ttl);
        this.applyEffect(effect);
    }

    tryEquip(item)
    {
        if(!item || item.slot === EQUIP_NONE)
        {
            return false;
        }
        let eslot = this.equipment[item.slot];
        if(eslot?.length < 1)
        {
            return false;
        }
        // #TODO: check if item can be added
        let slotnum = 0;
        for(slotnum = 0; slotnum < eslot.length; slotnum++)
        {
            if(!eslot[slotnum])
            {
                break;
            }
        }
        let outItem = eslot[slotnum];
        this.onDequipItem(outItem);
        eslot[slotnum] = item;
        this.onEquipItem(item);
        return outItem;
    }
    onEquipItem(item)
    {
        item?.stats?.forEach((stat)=>{
            this.stats.add(stat);
        });
    }
    onDequipItem(item)
    {
        item?.stats?.forEach((stat)=>{
            this.stats.remove(stat);
        });
    }
}