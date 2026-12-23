class ItemData
{
static items = {
    starter_ship1_main: {
        type: "main_weapon1",
        slot: EQUIP_MAIN_WEAPON,
        sprite: "item_crystal1",
        name: "Basic autocannon",
        description: "Standard-issue main ship gun.",
        projectile: "basic1",
        main_stats: [
            ["ROF",4,1],["projectile_count",1,1]
        ],
        addon_stats: [
            ["HP",2,1]
        ]
    },
    starter_ship2_main: {
        type: "main_weapon2",
        slot: EQUIP_MAIN_WEAPON,
        sprite: "item_crystal1",
        palette: ["#00e82dff","#57ff57ff","#007100ff","#005000ff"],
        name: "Energy orb thrower",
        description: "Standard-issue main ship gun.",
        projectile: "basic2",
        main_stats: [
            ["ROF",3,1],["projectile_count",1,1]
        ],
        addon_stats: [
            ["HP",5,1]
        ]
    },
    basic_essence:{
        type: "basic_essence",
        sprite: "pickup_essence",
        name: "Crystal essence",
        description: "Remnants of ancient crystals, ground to a fine dust and energized over millenia by hard radiation of the interstellar space.",
        grade: 1,
        level: 0,
        stack: 10
    }
}
}