class UITemplate
{
    /**
     * Loads and displays a defined UI template.
     * @param {GUIManager} uimgr GUI manager 
     * @param {*} template Name of the template
     * @param {*} offset Coordinate origin of the template
     * @param  {...any} params Any additional data to pass to the template
     * @returns 
     */
    static ShowTemplate(uimgr, template, offset, ...params)
    {
        // get the template and fail if it doesn't exist
        let tpl = UI_TEMPLATES[template];
        if(!tpl)
        {
            console.error("Unable to load template: <"+template+">");
            return false;
        }
        // Write the params to the context to be accessible
        // inside the template functions
        for(let i =0;i<tpl.params.length;i++)
        {
            uimgr.contextParams[tpl.params[i]]=params[i];
        }
        // Create a container element
        // this allows for clean removal of the template's
        // elements
        let container = new UIElement(new Rectangle(...uimgr.hitbox));
        if(tpl.bgcolor)
            container.bgColor = tpl.bgcolor;
        console.warn(container);
        uimgr.add(container);
        let controls = [];
        // create each element and add it to the container
        for(let i= 0; i<tpl.controls.length;i++)
        {
            let c = UITemplate.InstantiateControl(tpl.controls[i], uimgr,offset);
            container.add(c);
            controls.push(c);
        }
        // this allows any element to close the template
        // by sending a "close" event to its .top()
        container.addEventListener("close",()=>{$destroy(container)});
        // also add a click handler to catch all clicks outside any template elements
        container.addEventListener("click",(x,y)=>{console.log("Outside template click: "+x+","+y);});
        // wire up event handlers specified in the template
        for(let i= 0; i<tpl.event_handlers.length;i++)
        {
            let control = tpl.event_handlers[i].control;
            let eventname = tpl.event_handlers[i].event;
            let handler = tpl.event_handlers[i].handler;
            $id(control).addEventListener(eventname, handler);
            console.log("Installed <"+eventname+"> for control <"+control+">");
        }
        // run init proc if given
        if(tpl.init)
        {
            tpl.init();
        }
    }
    /**
     * Creates a control given its type, bounding box and any additional params
     * @param {string} type name of the control as registered
     * @param {Rectangle} rekt a bounding box for the control
     * @param {Array} params any additional params the control would need
     * @returns {UIElement | null} the resulting control if successful
     */
    static ControlFactory(type, rekt,params)
    {
        let result;
        let cls = UIElement.controlRegistry[type];
        if(cls)
        {
            result = new cls(rekt,...params);     
            result.control_name = type;   
            return result;
        }
        console.error("Unable to load control: <"+type+">");
        return null;
    }
    /**
     * Creates a control out of its definition in a template
     * @param {*} control - control definition
     * @param {UIElement} parent - parent control of this
     * @param {int[]} offset - optional offset to shift the control's position by
     * @returns {UIElement | null} the resulting control if successful
     */
    static InstantiateControl(control, parent,offset=[0,0])
    {
        let params = control.params;
        if(!params)
            params = [];
        // params which are strings prefixed with an "$"
        // are references to the template's context params
        // so go through given params and replace
        // any references with the actual values
        for(let i=0;i<params.length;i++)
        {
            let p=params[i];
            if(typeof p =="string" && p[0]=="$")
            {
                params[i]=parent.uimgr.contextParams[p.substring(1)];
            }
        }
        // for centered controls, x=0 centers the control exactly
        // and any other x value offsets the control off that position
        let basex = offset[0];
        if(control.halign=="centre")
        {
            basex+=parent.hitbox.width/2-control.w/2;
        }
        let basey= offset[1];
        // define control hitbox based on the offset/centering as applicable
        let x = basex+control.x;
        let y = basey+control.y;
        let w = control.w;
        let h = control.h;
        let rekt = new Rectangle(x,y,w,h);
        // create the control
        let result = UITemplate.ControlFactory(control.type,rekt,params);
        if(!result)
        {
            return null;
        }
        // some controls have varying width that's only determined
        // once they are created; therefore, re-align the control
        // if it's supposed to be centered
        if(control.w==0 && control.halign=="centre")
        {
            result.hitbox=new Rectangle(x-result.hitbox.width/2,y,result.hitbox.width,result.hitbox.height);
            result.originalHitbox=new Rectangle(x-result.originalHitbox.width/2,y,result.hitbox.width,result.hitbox.height);
        }
        // set obligatory attributes
        result.id=control.id;
        result.uimgr = parent.uimgr;
        // recurse if children defined
        if(control.children)
            for(let i=0;i<control.children.length;i++)
            {
                let c=UITemplate.InstantiateControl(control.children[i],result);
                if(!c)
                {
                    break;
                }
                result.add(c);
            }
        return result;
    }
}


const UI_TEMPLATES = {
arcade_shop:
{
    bgcolor:"#00000090",
    controls: [
        {
            type:"selector", id: "shopselector",
            halign: "centre",
            x:0, y:0, w: 360, h: 180,
            params: [
            [
                {
                    description:"More bullets",
                    cost: 20,
                    bonus: "rof"
                },
                {
                    description:"More charge",
                    cost: 25,
                    bonus: "cap"
                },
                {
                    description:"More health",
                    cost: 15,
                    bonus: "hp"
                },
                {
                    description:"Faster charge",
                    cost: 40,
                    bonus: "bat"
                }]
            ],
            children: 
            [
                {
                    type:"button", id: "buybut",
                    halign:"centre",
                    x:-63,  y: 120, w: 110, h: 50,
                    params: [ "Buy", "green" ]
                },
                {
                    type:"button", id: "donebut",
                    halign:"centre",
                    x: 63, y: 120, w: 110,  h: 50,
                    params: [ "Done" ]
                },
                {
                    type:"label", id:"coinsdisplay",
                    halign:"centre",
                    x: 0,  y: -60, w: 170, h: 45,
                    params: [ "000000" ]
                },
                {
                    type:"label", id:"itemdisplay",
                    halign:"centre",
                    x: 0, y: 10, w: 240, h: 45,
                    params: [ "" ]
                },
                {
                    type:"label",  id:"costdisplay",
                    halign:"centre",
                    x: 0, y: 63,  w: 170, h: 45,
                    params: [ "0000" ]
                }
            ]
        }
    ],
    event_handlers:
    [
        {
            control: "donebut",
            event: "click",
            handler: ()=>{
                $destroy($id('shopselector').top());
            }
        },
        {
            control: "buybut",
            event: "click",
            handler: ()=>{
                let opt = $id('shopselector').options[$id('shopselector').selectedIndex];
                let player = $param('player');
                let adjusted_cost = opt.cost * player.upgrades[opt.bonus];
                if(adjusted_cost>player.coins)
                {
                    return;
                }
                switch(opt.bonus)
                {
                    case "rof":
                    {
                        const rofup=new StatEntry("ROF",1,1,STAT_EQUIP);
                        player.stats.add(rof);
                        break;
                    }
                    case "cap":
                    {
                        player.abilities[0].maxcharge+=1;
                        break;
                    }
                    case "bat":
                    {
                        player.abilities[0].base_recharge+=0.5;
                        break;
                    }
                    case "hp":
                    {
                        const hpup=new StatEntry("HP",1,1,STAT_EQUIP);
                        player.stats.add(hpup);
                        break;
                    }
                }
                player.coins-=adjusted_cost;
                player.upgrades[opt.bonus]++;
                $id('shopselector').raiseEvent("change");

            }
        },
        {
            control: "shopselector",
            event: "change",
            handler: ()=>{
                let opt = $id('shopselector').options[$id('shopselector').selectedIndex];
                let player = $param('player');
                let adjusted_cost = opt.cost * player.upgrades[opt.bonus];
                if(adjusted_cost>player.coins)
                {
                    $id("buybut").colourScheme="grey";
                }
                else
                {
                    $id("buybut").colourScheme="green";
                }
                $id("itemdisplay").text=opt.description;
                $id("costdisplay").text=String(adjusted_cost).padStart(4,"0");
                $id("coinsdisplay").text=String(player.coins).padStart(6,"0");
            }
        }
    ],
    params:[
        "player"
    ],
    init:()=>{            
        $id('shopselector').raiseEvent("change", 0);
    }
},
pause_rpg: {
    controls:[
        {
            type: "button", id: "unpausebt",
            halign: "centre",
            x: 0, y: 100, w: 240, h: 80,
            params: ["Continue"]
        },
        {
            type: "button", id: "exitbt",
            halign: "centre",
            x: 0, y: 220, w: 240, h: 80,
            params: ["Return"]
        }],
        event_handlers: [
        {
            control: "exitbt",
            event: "click",
            handler:(x,y)=>{
                
                $message("","#000000");
                window.gameManager.currentScene = new SceneLanded($param('scene').player);
            }
        },
        {
            control: "unpausebt",
            event: "click",
            handler:(x,y)=>{
                $message("","#000000");
                console.log("destroying template");
                $destroy($id('unpausebt').top());
                console.log("unpausing game");
                $param('scene').paused=false;
            }
        }],
        params: ["scene"]
},
pause_arcade: {
    controls:[
        {
            type: "button", id: "unpausebt",
            halign: "centre",
            x: 0, y: 100, w: 240, h: 80,
            params: ["Continue"]
        },
        {
            type: "button", id: "exitbt",
            halign: "centre",
            x: 0, y: 220, w: 240, h: 80,
            params: ["Exit"]
        }],
        event_handlers: [
        {
            control: "exitbt",
            event: "click",
            handler:(x,y)=>{
                window.gameManager.currentScene = new GameSceneTitle();
            }
        },
        {
            control: "unpausebt",
            event: "click",
            handler:(x,y)=>{
                $message("","#000000");
                console.log("destroying template");
                $destroy($id('unpausebt').top());
                console.log("unpausing game");
                $param('scene').paused=false;
            }
        }],
        params: ["scene"]
},
inventory_test: {
    bgcolor: "#000030B0",
    controls: [
        {
            type: "itemslot", id: "item_icon",
            halign: "centre", 
            x: -115, y: 200, w: 70, h: 70
        },
        {
            type: "text", id: "item_desc",
            halign: "centre", 
            x: 0, y:300, w:300, h:160,
            params: ["Select an item to view it.","bold 20px oxanium"]
        },
        {
            type: "text", id: "item_name",
            halign: "centre", 
            x: 40, y:200, w:200, h:40,
            params: ["","bold 32px oxanium"]
        },
        {
            type: "scroll", id: "inv_container",
            halign: "centre", 
            x:0,y:500, w: 300, h:200,
            params: [],
            children: [
            {
                type: "inventory", id: "inv_view",
                halign:"centre",
                x:0, y:0, w:0, h:0,
                params: [ "$inventory", 4 ]
            }

            ]
        },
        {
            type: "button",id:"back_bt",
            halign:"centre",
            x:0,y:750,w:240,h:80,
            params: ["Back"]
        }
    ],
    event_handlers: [
        {
            control: "inv_view",
            event: "select",
            handler: (index)=>{
                let item = $id('inv_view').selectedItem;
                if(item)
                {
                    $id('item_desc').text = item.tooltip;
                    $id('item_icon').item = item;
                    $id('item_name').text = item.name;
                    $id('item_name').fill = item.nameFill;
                    $id('item_name').stroke = item.nameStroke;
                }

            }
        },
        {
            control:"back_bt",
            event:"click",
            handler: (x,y)=>{
                $destroy($id('back_bt').top());
            }
        }
    ],
    params:[ "inventory"],
    init:()=>{
        $message("GAME PAUSED","#00C010",0.5,9999);
    }
},
rpg_level_done: {
    controls: [
        {
            type: "button", id: "continue_bt",
            halign: "centre",
            x: 0, y: 100, w: 240, h: 80,
            params: ["Continue"]
        }
    ],
    event_handlers: [
        {
            control:"continue_bt",
            event: "click",
            handler:(x,y)=>{
                $message("","#000000");
                window.gameManager.currentScene = new SceneLanded($param('player'));
            }
        }
    ],
    params:["mode","player"],
    init:()=>{
        $message("COMPLETE","#00C010",1,9999);
    }

},
arcade_level_done: {
    controls: [
        {
            type: "button", id: "continue_bt",
            halign: "centre",
            x: 0, y: 100, w: 240, h: 80,
            params: ["Continue"]
        },
        {
            type: "button", id: "shop_bt",
            halign: "centre",
            x: 0, y: 220, w: 240, h: 80,
            params: ["Shop","green"]
        }
    ],
    event_handlers: [
        {
            control:"continue_bt",
            event: "click",
            handler:(x,y)=>{
                $message("","#000000");
                $param('player').level++;
                console.log("next lvl go");
                window.gameManager.currentScene = new GameSceneDash("arcade",$param('player'));
            }
        },
        {
            control:"shop_bt",
            event:"click",
            handler:(x,y)=>{
                $show("system","arcade_shop",[0,$uimgr().h*0.60],$param('player'));
            }
        }
    ],
    params:["mode","player"],
    init:()=>{
        $message("LEVEL CLEAR","#00C010",1,9999);
    }
},
inventory_test2: {
    controls: [
        {
            type: "scroll", id: "inv_container",
            halign: "centre",
            x:0, y:0,  w: 300,  h:300,
            params: [],
            children: [
            {
                type: "text",  id: "lipsum",
                halign: "centre",
                x:0, y:50, w:280,  h:0,
                params: [ "Lorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably\nLorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably\nLorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably Lorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably Lorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably Lorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably Lorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably Lorem ipsum dolor sit on ur mums face lmao gottem -- xochi, probably " ]
            }
            ]
        }
    ],
    event_handlers: [
    ],
    params:[
        "inventory"
    ]
},
location_test: {
    controls: [
        {
            type: "button", id: "inv_bt",
            halign: "centre",
            x: 0, y: 100, w: 240, h: 80,
            params: ["Inventory"]
        },
        {
            type: "button", id: "ship_bt",
            halign: "centre",
            x: 0, y: 220, w: 240, h: 80,
            params: ["Ship"]
        },
        {
            type: "button", id: "shop_bt",
            halign: "centre",
            x: 0, y: 340, w: 240, h: 80,
            params: ["Shop","green"]
        },
        {
            type: "button", id: "craft_bt",
            halign: "centre",
            x: 0, y: 560, w: 240, h: 80,
            params: ["Craft"]
        },
        {
            type: "button", id: "continue_bt",
            halign: "centre",
            x: 0, y: 780, w: 240, h: 80,
            params: ["Continue"]
        }
    ],
    event_handlers:[
        {
            control:"continue_bt",
            event:"click",
            handler:(x,y)=>{
                window.gameManager.currentScene=new GameSceneDash("rpg",$param('scene').player);
            }
        },
        {
            control:"inv_bt",
            event:"click",
            handler:(x,y)=>{
                $show("system","inventory_test",[0,0],$param('scene').player.inventory);
            }
        },
        {
            control:"ship_bt",
            event:"click",
            handler:(x,y)=>{
                $show("system","equip_test",[0,0],$param('scene').player);
            }
        }
    ],
    params:[
        "scene"
    ]
},
equip_test : {
    bgcolor: "#003000FF",
    controls: [
        {
            type: "mobsprite",id: "ship_view",
            x:50, y:50, w:200,h:200,
            params: ['$player']
        },
        {
            type: "text", id: "ship_stats_labels",
            x: 260,y:50,w:120,h:250,
            params: ["Body\n  HP:\nMain weapon\n  Fire rate:\n","20px oxanium"]
        },
        {
            type: "text", id: "ship_stats",
            x: 390,y:50,w:120,h:250,
            params: ["", "20px oxanium"]
        },
        {
            type: "button",id:"back_bt",
            x:0,y:0,w:40,h:40,
            params: ["◀"]
        },
        {
            type: "tabpanel", id: "equip_tabs",
            halign: "centre",
            x: 0, y: 300, w: 480, h: 580,
            children: [
                {
                    type: "tab", id:"tab0",
                    x:0,y:0,w:1000,h:1000,
                    params: ['Weapons'],
                    children: [
                   
                    ]
                },
                {
                    type: "tab", id:"tab1",
                    x:0,y:0,w:1000,h:1000,
                    params: ['Body'],
                    children: [
                   
                    ]
                },
                {
                    type: "tab", id:"tab2",
                    x:0,y:0,w:1000,h:1000,
                    params: ['Modules'],
                    children: [
                   
                    ]
                }
            ]
        }
    ],
    event_handlers: [
        {
            control:"equip_tabs",
            event:"change",
            handler:(tab)=>{
                let player = $param('player');
                let current_tab = $id('tab'+tab);
                current_tab.selected_slot = 0;
                current_tab.parent.children.forEach((c)=>{
                    c.children = [];
                });
                let etype = tab;
                let slots = player.equipment[etype];
                let eslot = 0;
                for(eslot =0;eslot<slots.length;eslot++)
                {
                    let ectl = UITemplate.ControlFactory("itemslot",new Rectangle(10+eslot*70,10,64,64),[slots[eslot]]);
                    ectl.id="eslot"+eslot;
                    let fuckingscopebullshitfuckyoujavascript = eslot;
                    ectl.addEventListener("click",(x,y)=>{
                        current_tab.selected_slot = fuckingscopebullshitfuckyoujavascript;
                        for(let i =0;i<slots.length;i++)
                        {
                            $id('eslot'+i).highlighted = fuckingscopebullshitfuckyoujavascript == i;
                        }
                        $id('ship_stats').raiseEvent('click',0,0);
                    });
                    current_tab.add(ectl);
                }
                
                let suitableItems = player.inventory.items.filter((item)=>{
                    return item?.slot == tab;
                });
                let inv = new Inventory(24);
                suitableItems.forEach((item)=>{
                    inv.add(item);
                });
                let iview = UITemplate.ControlFactory("inventory",new Rectangle(10,170,400,400),[inv,6]);
                iview.id="equippable_items";
                current_tab.add(iview);
                iview.addEventListener("select",(idx)=>{
                    $id('equip_tabs').selected_item = iview.selectedItem;
                    $id('equip_tabs').selected_index = iview.selectedIndex;
                    iview.children.forEach((c,i)=>{
                        c.highlighted = i == iview.selectedIndex;
                    });
                    $id('ship_stats').raiseEvent('click',0,0);
                });

                let swapbt = UITemplate.ControlFactory("button",new Rectangle(10,82,200,70),["Swap"]);
                swapbt.id = "swap_bt";
                current_tab.add(swapbt);
                swapbt.addEventListener("click",(x,y)=>{
                    let eqinv = $id('equippable_items');
                    let eqslot = current_tab.selected_slot;
                    let slot_content = $id('eslot'+eqslot);
                    let eqtype =tab;
                    let curr_eq = player.equipment[eqtype][eqslot];
                    let new_eq = eqinv.selectedItem;
                    slot_content.item = curr_eq;
                    player.inventory.remove(new_eq);
                    player.inventory.add(curr_eq);
                    eqinv.children[$id('equip_tabs').selected_index].item = curr_eq;
                    player.equipment[eqtype][eqslot] = null;
                    player.onDequipItem(curr_eq);
                    player.tryEquip(new_eq);
                    current_tab.parent.raiseEvent("change",tab);
                    $id('ship_stats').raiseEvent('click',0,0);

                });

                $id('eslot0').raiseEvent('click',0,0);
            }
        },
        {
            control:"back_bt",
            event:"click",
            handler: (x,y)=>{
                $destroy($id('back_bt').top());
            }
        },
        {
            control:"ship_stats",
            event:"click",
            handler: (x,y)=>{
                let player = $param('player');

                let iview = $id('equippable_items');
                let tab = $id('equip_tabs').selectedIndex;
                let current_tab = $id('tab'+tab);
                let selected_slot = current_tab.selected_slot;
                let selected_equip = $id('eslot'+selected_slot);
                let swapbtn = $id('swap_bt');
                console.error(iview,tab,current_tab,selected_slot,selected_equip,iview.selectedItem);

                let current_hp =player.stats.calculateStat("HP");
                let current_rof =player.stats.calculateStat("ROF");
                let new_hp = current_hp;
                let new_rof = current_rof;
                let display_hp = current_hp.toString();
                let display_rof = current_rof.toString();

                if(iview.selectedItem)
                {
                    if(selected_equip.item)
                    {
                        swapbtn.hidden=false;
                        swapbtn.text = "Swap";
                        player.onDequipItem(selected_equip.item);
                        player.onEquipItem(iview.selectedItem);
                        new_hp = player.stats.calculateStat("HP");
                        new_rof = player.stats.calculateStat("ROF");
                        player.onDequipItem(iview.selectedItem);
                        player.onEquipItem(selected_equip.item);

                    }
                    else
                    {
                        swapbtn.hidden=false;
                        swapbtn.text = "Equip";
                        player.onEquipItem(iview.selectedItem);
                        new_hp = player.stats.calculateStat("HP");
                        new_rof = player.stats.calculateStat("ROF");
                        player.onDequipItem(iview.selectedItem);
                    }
                }
                else
                {
                    if(selected_equip.item && iview.selectedIndex!=-1)
                    {
                        swapbtn.hidden=false;
                        swapbtn.text = "Remove";
                        player.onDequipItem(selected_equip.item);
                        new_hp = player.stats.calculateStat("HP");
                        new_rof = player.stats.calculateStat("ROF");
                        player.onEquipItem(selected_equip.item);
                    }
                    else
                    {
                        swapbtn.hidden=true;
                        swapbtn.text = "------";
                    }
                }

                if(new_hp>current_hp)
                {
                    display_hp+=" ^00FF00  ▲ "+new_hp.toString();
                }
                else if(new_hp<current_hp)
                {
                    display_hp+="  ^FF0000  ▼ "+new_hp.toString();
                }
                if(new_rof>current_rof)
                {
                    display_rof+=" ^00FF00  ▲ "+new_rof.toString();
                }
                else if(new_rof<current_rof)
                {
                    display_rof+=" ^FF0000  ▼ "+new_rof.toString();
                }


                $id('ship_stats').setText("");
                $id('ship_stats').addText(display_hp,true);
                $id('ship_stats').addText("\n");
                $id('ship_stats').addText(display_rof,true);

            }
        }
    ],
    params: [
        "player"
    ],
    init:()=>{
        $id('equip_tabs').raiseEvent('change',0);
        $id('ship_stats').raiseEvent('click',0,0);
    }
}
};