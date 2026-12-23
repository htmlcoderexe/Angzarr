const EQUIP_NONE = -1;
const EQUIP_MAIN_WEAPON = 0;
const EQUIP_HULL = 1;
const EQUIP_MODULE = 2;
class InventoryItem
{
    static ColourGrades = [
        "#FFFFFFFF",
        "#10FF40FF",
        "#4D20CFFF",
        "#AE10EFFF",
        "#EF4E12FF",
        "#F8D71BFF"
    ];
    type ="item";
    inventorySprite = null;
    name = "Unspecifed Item";
    nameFill = "#FFFFFFFF";
    nameStroke = "#000000FF";
    description ="This item does not exist and you're seeing it due to a bug.";
    grade = 0;
    slot = EQUIP_NONE;
    stats = [];
    level = 0;
    socketCount=0;
    socketItems = [];
    maxStack = 1;
    count = 1;
    display_stats_main = [];
    display_stats_addon = [];
    canStackWith(other)
    {
        return this.type==other.type;
    }

    static stack(a,b)
    {
        if(!a.canStackWith(b))
        {
            return [a,b];
        }
        let total = a.count+b.count;
        let leftover = total-a.maxStack;
        if(leftover<=0)
        {
            a.count=total;
            return [a,null];
        }
        a.count=a.maxStack;
        b.count=leftover;
        return [a,b];
    }

    static fromTemplate(tpl)
    {
        let result = new InventoryItem();
        // mandatory properties from template
        result.inventorySprite = GraphicsData.get(tpl.sprite,tpl.palette);
        result.name = tpl.name;
        result.description = tpl.description;
        result.type = tpl.type;
        
        // optional properties from template
        result.grade = tpl.grade??0;
        result.level = tpl.level??0;
        result.slot = tpl.slot??EQUIP_NONE;
        result.socketCount = tpl.sockets??0;
        result.maxStack = tpl.stack??1;
        tpl.main_stats?.forEach((stat)=>{
            result.stats.push(new StatEntry(stat[0], stat[1], stat[2]));
            result.display_stats_main.push(new StatEntry(stat[0], stat[1], stat[2]));
        });
        tpl.addon_stats?.forEach((stat)=>{
            result.stats.push(new StatEntry(stat[0], stat[1], stat[2]));
            result.display_stats_addon.push(new StatEntry(stat[0], stat[1], stat[2]));
        });

        result.projectile = tpl.projectile;
        // computed properties
        result.nameFill = InventoryItem.ColourGrades[result.grade];

        return result;
    }

    get tooltip() {
        let tipText = "";
        let needsPause = false;
        this.display_stats_main.forEach((stat)=>{
            let info = StatEntry.stat_data[stat.stat];
            let statname = info.title;
            let numtext = "";
            if(stat.multiplier == 1)
            {
                numtext = stat.flat + info.unit; 
            }
            else
            {
                numtext = Math.round(100*(stat.multiplier-1)) + "%";
            }
            tipText+="^FFFFFF "+statname + ": "+numtext+"\n";
            needsPause = true;
        });
        if(needsPause)
        {
            tipText+="\n";
            needsPause = false;
        }
        this.display_stats_addon?.forEach((stat)=>{
            let info = StatEntry.stat_data[stat.stat];
            let statname = info.title;
            let numtext = "";
            if(stat.multiplier == 1)
            {
                numtext = stat.flat + info.unit; 
            }
            else
            {
                numtext = Math.round(100*(stat.multiplier-1)) + "%";
            }
            tipText+="^4063ff "+statname + ": +"+numtext+"\n";
            needsPause = true;
        });
        if(needsPause)
        {
            tipText+="\n";
            needsPause = false;
        }
        tipText+="^fdffa1 "+this.description;
        return tipText;
    }
}