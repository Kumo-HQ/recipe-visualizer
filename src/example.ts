import type {Recipe} from './core';
const quantities:Record<string,NonNullable<Recipe['ingredients'][number]['quantity']>>={'雞鎚':{amount:2,unit:'隻'},'薑':{amount:15,unit:'g'},'水':{amount:800,unit:'ml'},'紅棗':{amount:4,unit:'粒'},'杞子':{amount:10,unit:'g'},'蟲草花':{amount:20,unit:'g'},'片糖':{amount:10,unit:'g'},'紹興酒':{amount:15,unit:'ml'},'米線':{amount:200,unit:'g'}};
export const example:Recipe={title:'蟲草花雞湯米線',ingredients:['雞鎚','薑','水','紅棗','杞子','蟲草花','片糖','紹興酒','米線'].map(label=>({id:label,label,quantity:quantities[label]})),actions:[
{id:'chicken',label:'處理雞鎚',after:[],uses:['雞鎚','薑','水'],duration:5},
{id:'herbs',label:'準備湯料',after:[],uses:['紅棗','杞子','蟲草花','片糖'],duration:5},
{id:'simmer',label:'煲湯',after:['chicken','herbs'],uses:[],duration:30},
{id:'wine',label:'加酒',after:['simmer'],uses:['紹興酒'],duration:10,note:'水滾後'},
{id:'noodles',label:'準備米線',after:[],uses:['米線'],duration:5},
{id:'serve',label:'完成',after:['wine','noodles'],uses:[],duration:0}],final:'serve'};

function fixture(title:string, labels:string[], actions:Recipe['actions']):Recipe {
 const amounts:Record<string,Record<string,NonNullable<Recipe['ingredients'][number]['quantity']>>>={
 '番茄炒蛋':{'番茄':{amount:300,unit:'g'},'雞蛋':{amount:3,unit:'隻'},'鹽':'To taste','油':{amount:1,unit:'tbsp'},'糖':{amount:1,unit:'tsp'}},
 '日式咖喱飯':{'雞肉':{amount:250,unit:'g'},'洋蔥':{amount:1,unit:'pcs'},'薯仔':{amount:200,unit:'g'},'紅蘿蔔':{amount:100,unit:'g'},'水':{amount:500,unit:'ml'},'咖喱磚':{amount:80,unit:'g'},'米':{amount:150,unit:'g'}},
 '蒜香牛油意粉':{'意粉':{amount:200,unit:'g'},'水':{amount:2,unit:'L'},'蒜頭':{amount:3,unit:'cloves'},'牛油':{amount:30,unit:'g'},'巴馬臣芝士':{amount:25,unit:'g'}}
 };
 return {title,ingredients:labels.map(label=>({id:label,label,quantity:amounts[title]?.[label]})),actions,final:'serve'};
}
export const adjustableExample:Recipe={...example,schemaVersion:'1.0',servings:{mode:'adjustable',base:2},ingredients:example.ingredients.map(i=>({...i,quantity:quantities[i.id]}))};
export const examples:Recipe[]=[example,adjustableExample,
fixture('番茄炒蛋',['番茄','雞蛋','鹽','油','糖'],[
{id:'egg',label:'炒蛋',after:[],uses:['雞蛋','鹽','油'],duration:4},
{id:'tomato',label:'煮番茄',after:[],uses:['番茄','糖'],duration:6},
{id:'mix',label:'拌炒',after:['egg','tomato'],uses:[],duration:2},
{id:'serve',label:'完成',after:['mix'],uses:[],duration:0}]),
fixture('日式咖喱飯',['雞肉','洋蔥','薯仔','紅蘿蔔','水','咖喱磚','米'],[
{id:'prep',label:'切配食材',after:[],uses:['雞肉','洋蔥','薯仔','紅蘿蔔'],duration:10},
{id:'cook',label:'燉煮',after:['prep'],uses:['水'],duration:20},
{id:'curry',label:'加入咖喱磚',after:['cook'],uses:['咖喱磚'],duration:5},
{id:'rice',label:'煮飯',after:[],uses:['米'],duration:30},
{id:'serve',label:'盛飯加咖喱',after:['curry','rice'],uses:[],duration:0}]),
fixture('蒜香牛油意粉',['意粉','水','蒜頭','牛油','巴馬臣芝士'],[
{id:'pasta',label:'煮意粉',after:[],uses:['意粉','水'],duration:10},
{id:'sauce',label:'炒香蒜頭',after:[],uses:['蒜頭','牛油'],duration:3},
{id:'mix',label:'拌入意粉',after:['pasta','sauce'],uses:[],duration:2},
{id:'serve',label:'加芝士上碟',after:['mix'],uses:['巴馬臣芝士'],duration:0}])];

const englishLabels:Record<string,string>={"蟲草花雞湯米線":"Cordyceps Chicken Noodle Soup","處理雞鎚":"Prepare chicken","準備湯料":"Prepare soup ingredients","煲湯":"Simmer soup","加酒":"Add wine","準備米線":"Cook rice noodles","水滾後":"After the water boils","雞鎚":"Chicken drumsticks","蟲草花":"Cordyceps flowers","紹興酒":"Shaoxing wine","紅棗":"Red dates","杞子":"Goji berries","片糖":"Rock sugar","米線":"Rice noodles","薑":"Ginger","水":"Water","隻":"pcs","粒":"pcs","番茄炒蛋":"Tomato and Egg Stir-fry","炒蛋":"Scramble eggs","煮番茄":"Cook tomatoes","拌炒":"Combine and stir-fry","番茄":"Tomatoes","雞蛋":"Eggs","鹽":"Salt","油":"Oil","糖":"Sugar","日式咖喱飯":"Japanese Curry Rice","切配食材":"Prepare ingredients","燉煮":"Simmer","加入咖喱磚":"Add curry roux","煮飯":"Cook rice","盛飯加咖喱":"Serve curry with rice","雞肉":"Chicken","洋蔥":"Onion","薯仔":"Potatoes","紅蘿蔔":"Carrots","咖喱磚":"Curry roux","米":"Rice","蒜香牛油意粉":"Garlic Butter Pasta","煮意粉":"Cook pasta","炒香蒜頭":"Sauté garlic","拌入意粉":"Toss pasta","加芝士上碟":"Add cheese and serve","意粉":"Pasta","蒜頭":"Garlic","牛油":"Butter","巴馬臣芝士":"Parmesan","完成":"Serve"};
const catalogIds:Record<string,string>={"雞鎚":"chicken-drumstick","薑":"ginger","水":"water","紅棗":"red-date","杞子":"goji-berry","蟲草花":"cordyceps-flower","片糖":"rock-sugar","紹興酒":"shaoxing-wine","米線":"rice-noodle","番茄":"tomato","雞蛋":"egg","鹽":"salt","油":"oil","糖":"sugar","雞肉":"chicken","洋蔥":"onion","薯仔":"potato","紅蘿蔔":"carrot","咖喱磚":"curry-roux","米":"rice","意粉":"pasta","蒜頭":"garlic","牛油":"butter","巴馬臣芝士":"parmesan"};
export const legacyEnglishExamples:Recipe[]=examples.map(recipe=>({...recipe,title:englishLabels[recipe.title]??recipe.title,ingredients:recipe.ingredients.map(i=>({...i,catalogId:catalogIds[i.id],...(i.id==='水'?{nutrition:{basis:{amount:100,unit:'ml' as const},energyKcal:0,proteinG:0,fatG:0,carbohydrateG:0,source:'Plain water; macronutrients only'}}:{}),id:englishLabels[i.id]??i.id,label:englishLabels[i.label]??i.label,quantity:typeof i.quantity==='object'&&'unit' in i.quantity?{...i.quantity,unit:englishLabels[i.quantity.unit]??i.quantity.unit}:i.quantity})),actions:recipe.actions.map(a=>({...a,label:englishLabels[a.label]??a.label,uses:a.uses.map(id=>englishLabels[id]??id),note:a.note?englishLabels[a.note]??a.note:undefined}))}));

// Recipe adaptations: Wikibooks contributors, CC BY-SA 4.0. Source and changes noted in each final action.
export const englishExamples:Recipe[]=[
  {
    "title": "French Toast",
    "servings": {
      "mode": "adjustable",
      "base": 2
    },
    "ingredients": [
      {
        "id": "egg",
        "label": "Egg",
        "quantity": {
          "amount": 1,
          "unit": "pc"
        }
      },
      {
        "id": "milk",
        "label": "Milk",
        "quantity": {
          "amount": 60,
          "unit": "ml"
        },
        "image": {
          "source": "emoji",
          "value": "🥛"
        }
      },
      {
        "id": "bread",
        "label": "Bread",
        "quantity": {
          "amount": 2,
          "unit": "slices"
        },
        "image": {
          "source": "emoji",
          "value": "🍞"
        }
      },
      {
        "id": "butter",
        "label": "Butter",
        "quantity": "As needed"
      }
    ],
    "actions": [
      {
        "id": "mix",
        "label": "Whisk egg and milk",
        "duration": 2,
        "after": [],
        "uses": [
          "egg",
          "milk"
        ],
        "techniques": [
          "whisk"
        ]
      },
      {
        "id": "pan",
        "label": "Heat and grease pan",
        "duration": 2,
        "after": [],
        "uses": [
          "butter"
        ],
        "techniques": [
          "preheat",
          "grease"
        ]
      },
      {
        "id": "dip",
        "label": "Soak bread",
        "duration": 2,
        "after": [
          "mix"
        ],
        "uses": [
          "bread"
        ],
        "techniques": [
          "soak"
        ]
      },
      {
        "id": "fry",
        "label": "Fry both sides until cooked through",
        "duration": 6,
        "after": [
          "dip",
          "pan"
        ],
        "uses": [],
        "techniques": [
          "pan-fry"
        ]
      },
      {
        "id": "serve",
        "label": "Serve",
        "duration": 0,
        "after": [
          "fry"
        ],
        "uses": []
      }
    ],
    "final": "serve"
  },
  {
    "title": "Spaghetti Aglio e Olio",
    "servings": {
      "mode": "generic"
    },
    "ingredients": [
      {
        "id": "spaghetti",
        "label": "Spaghetti",
        "quantity": "100–150 g"
      },
      {
        "id": "garlic",
        "label": "Garlic",
        "quantity": "1–2 cloves"
      },
      {
        "id": "oil",
        "label": "Olive oil",
        "quantity": "2–3 mm depth"
      },
      {
        "id": "salt",
        "label": "Salt",
        "quantity": "To taste"
      },
      {
        "id": "water",
        "label": "Water",
        "quantity": "As needed"
      },
      {
        "id": "pepper",
        "label": "Black pepper",
        "quantity": "To taste",
        "catalogId": "black-pepper"
      },
      {
        "id": "parsley",
        "label": "Parsley",
        "quantity": "To taste"
      }
    ],
    "actions": [
      {
        "id": "boil",
        "label": "Cook spaghetti al dente",
        "duration": 10,
        "after": [],
        "uses": [
          "spaghetti",
          "water",
          "salt"
        ],
        "techniques": [
          "boil"
        ]
      },
      {
        "id": "garlic",
        "label": "Crush garlic",
        "duration": 2,
        "after": [],
        "uses": [
          "garlic"
        ],
        "techniques": [
          "crush"
        ]
      },
      {
        "id": "oil",
        "label": "Fry garlic until golden; remove garlic",
        "duration": 3,
        "after": [
          "garlic"
        ],
        "uses": [
          "oil"
        ],
        "techniques": [
          "pan-fry"
        ]
      },
      {
        "id": "toss",
        "label": "Drain and toss pasta in oil",
        "duration": 2,
        "after": [
          "boil",
          "oil"
        ],
        "uses": [
          "pepper",
          "parsley"
        ],
        "techniques": [
          "drain",
          "toss"
        ]
      },
      {
        "id": "serve",
        "label": "Serve",
        "duration": 0,
        "after": [
          "toss"
        ],
        "uses": []
      }
    ],
    "final": "serve"
  },
  {
    "title": "Basic Indian Tomato Gravy",
    "servings": {
      "mode": "adjustable",
      "base": 4
    },
    "ingredients": [
      {
        "id": "tomato",
        "label": "Tomatoes",
        "quantity": {
          "amount": 5,
          "unit": "pcs"
        }
      },
      {
        "id": "onion",
        "label": "Onion",
        "quantity": {
          "amount": 1,
          "unit": "pc"
        }
      },
      {
        "id": "ghee",
        "label": "Ghee",
        "quantity": {
          "amount": 1,
          "unit": "tbsp"
        }
      },
      {
        "id": "ginger",
        "label": "Ginger paste",
        "quantity": {
          "amount": 0.5,
          "unit": "tsp"
        }
      },
      {
        "id": "garlic",
        "label": "Garlic",
        "quantity": {
          "amount": 5,
          "unit": "cloves"
        }
      },
      {
        "id": "chile",
        "label": "Chile powder",
        "quantity": {
          "amount": 1,
          "unit": "tsp"
        },
        "image": {
          "source": "emoji",
          "value": "🌶️"
        }
      },
      {
        "id": "coriander",
        "label": "Coriander powder",
        "quantity": {
          "amount": 0.5,
          "unit": "tsp"
        },
        "catalogId": "coriander-powder"
      },
      {
        "id": "cumin",
        "label": "Cumin powder",
        "quantity": {
          "amount": 0.5,
          "unit": "tsp"
        },
        "catalogId": "cumin-powder"
      },
      {
        "id": "turmeric",
        "label": "Turmeric",
        "quantity": {
          "amount": 0.25,
          "unit": "tsp"
        }
      },
      {
        "id": "salt",
        "label": "Salt",
        "quantity": "To taste"
      }
    ],
    "actions": [
      {
        "id": "onion",
        "label": "Brown diced onion in ghee",
        "duration": 5,
        "after": [],
        "uses": [
          "onion",
          "ghee"
        ],
        "techniques": [
          "dice",
          "brown"
        ]
      },
      {
        "id": "spice",
        "label": "Stir in ginger, garlic and spices",
        "duration": 3,
        "after": [
          "onion"
        ],
        "uses": [
          "ginger",
          "garlic",
          "chile",
          "coriander",
          "cumin",
          "turmeric"
        ],
        "techniques": [
          "stir"
        ]
      },
      {
        "id": "tomato",
        "label": "Add diced tomatoes and salt",
        "duration": 2,
        "after": [
          "spice"
        ],
        "uses": [
          "tomato",
          "salt"
        ],
        "techniques": [
          "dice"
        ]
      },
      {
        "id": "simmer",
        "label": "Cover and simmer on medium heat",
        "duration": 10,
        "after": [
          "tomato"
        ],
        "uses": [],
        "techniques": [
          "cover",
          "simmer"
        ]
      },
      {
        "id": "serve",
        "label": "Serve",
        "duration": 0,
        "after": [
          "simmer"
        ],
        "uses": []
      }
    ],
    "final": "serve"
  },
  {
    "title": "Chicken Soup with Pasta",
    "servings": {
      "mode": "generic"
    },
    "ingredients": [
      {
        "id": "mushroom",
        "label": "Dried mushrooms",
        "quantity": {
          "amount": 15,
          "unit": "g"
        },
        "catalogId": "dried-mushroom"
      },
      {
        "id": "flour",
        "label": "Flour",
        "quantity": {
          "amount": 60,
          "unit": "g"
        }
      },
      {
        "id": "chicken",
        "label": "Chicken thighs",
        "quantity": {
          "amount": 570,
          "unit": "g"
        }
      },
      {
        "id": "butter",
        "label": "Butter",
        "quantity": {
          "amount": 2,
          "unit": "tbsp"
        }
      },
      {
        "id": "oil",
        "label": "Olive oil",
        "quantity": {
          "amount": 1,
          "unit": "tbsp"
        }
      },
      {
        "id": "onion",
        "label": "Onion",
        "quantity": {
          "amount": 1,
          "unit": "pc"
        }
      },
      {
        "id": "garlic",
        "label": "Garlic",
        "quantity": {
          "amount": 3,
          "unit": "cloves"
        }
      },
      {
        "id": "thyme",
        "label": "Thyme",
        "quantity": {
          "amount": 0.25,
          "unit": "tsp"
        }
      },
      {
        "id": "basil",
        "label": "Basil",
        "quantity": {
          "amount": 0.25,
          "unit": "tsp"
        }
      },
      {
        "id": "rosemary",
        "label": "Rosemary",
        "quantity": "½ (unit unspecified)"
      },
      {
        "id": "broth",
        "label": "Chicken broth",
        "quantity": {
          "amount": 1.1,
          "unit": "L"
        },
        "catalogId": "chicken-broth"
      },
      {
        "id": "water",
        "label": "Water",
        "quantity": {
          "amount": 240,
          "unit": "ml"
        }
      },
      {
        "id": "peas",
        "label": "Frozen peas",
        "quantity": {
          "amount": 0.75,
          "unit": "cup"
        },
        "catalogId": "frozen-peas"
      },
      {
        "id": "carrot",
        "label": "Carrots",
        "quantity": {
          "amount": 2,
          "unit": "pcs"
        }
      },
      {
        "id": "pasta",
        "label": "Small pasta",
        "quantity": {
          "amount": 1,
          "unit": "cup"
        }
      },
      {
        "id": "celery",
        "label": "Celery",
        "quantity": {
          "amount": 2,
          "unit": "stalks"
        }
      },
      {
        "id": "parsley",
        "label": "Parsley",
        "quantity": {
          "amount": 0.5,
          "unit": "cup"
        }
      },
      {
        "id": "lemon",
        "label": "Lemon",
        "quantity": {
          "amount": 0.5,
          "unit": "pc"
        }
      },
      {
        "id": "salt",
        "label": "Salt",
        "quantity": "To taste"
      },
      {
        "id": "pepper",
        "label": "Black pepper",
        "quantity": "To taste",
        "catalogId": "black-pepper"
      }
    ],
    "actions": [
      {
        "id": "soak",
        "label": "Rehydrate mushrooms in hot water",
        "duration": 15,
        "after": [],
        "uses": [
          "mushroom"
        ],
        "techniques": [
          "rehydrate"
        ]
      },
      {
        "id": "coat",
        "label": "Coat chicken with flour",
        "duration": 3,
        "after": [],
        "uses": [
          "chicken",
          "flour"
        ],
        "techniques": [
          "coat"
        ]
      },
      {
        "id": "brown",
        "label": "Brown chicken and set aside",
        "duration": 7,
        "after": [
          "coat"
        ],
        "uses": [
          "butter",
          "oil"
        ],
        "techniques": [
          "brown"
        ]
      },
      {
        "id": "aromatics",
        "label": "Sauté onion, garlic and herbs",
        "duration": 5,
        "after": [
          "brown"
        ],
        "uses": [
          "onion",
          "garlic",
          "thyme",
          "basil",
          "rosemary"
        ],
        "techniques": [
          "saute"
        ]
      },
      {
        "id": "broth",
        "label": "Bring broth to simmer",
        "duration": 5,
        "after": [
          "aromatics"
        ],
        "uses": [
          "broth",
          "water"
        ],
        "techniques": [
          "simmer"
        ]
      },
      {
        "id": "cut",
        "label": "Cut chicken into bite-sized pieces",
        "duration": 3,
        "after": [
          "brown"
        ],
        "uses": [],
        "techniques": [
          "cut"
        ]
      },
      {
        "id": "soup",
        "label": "Add chicken, drained mushrooms and vegetables; simmer",
        "duration": 5,
        "after": [
          "broth",
          "cut",
          "soak"
        ],
        "uses": [
          "peas",
          "carrot"
        ],
        "techniques": [
          "simmer"
        ]
      },
      {
        "id": "pasta",
        "label": "Cook pasta and celery in soup",
        "duration": 5,
        "after": [
          "soup"
        ],
        "uses": [
          "pasta",
          "celery"
        ],
        "techniques": [
          "boil"
        ]
      },
      {
        "id": "season",
        "label": "Season and finish; ensure chicken is cooked through",
        "duration": 2,
        "after": [
          "pasta"
        ],
        "uses": [
          "parsley",
          "lemon",
          "salt",
          "pepper"
        ],
        "techniques": [
          "season"
        ]
      },
      {
        "id": "serve",
        "label": "Serve",
        "duration": 0,
        "after": [
          "season"
        ],
        "uses": []
      }
    ],
    "final": "serve"
  }
];

export const exampleCredits=["Adapted from Wikibooks contributors: https://en.wikibooks.org/wiki/Cookbook:French_Toast · CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Timing and dependency estimates added for visualization.","Adapted from Wikibooks contributors: https://en.wikibooks.org/wiki/Cookbook:Spaghetti_Aglio_e_Olio · CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Timing and dependency estimates added for visualization.","Adapted from Wikibooks contributors: https://en.wikibooks.org/wiki/Cookbook:Basic_Indian_Tomato_Gravy · CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Timing and dependency estimates added for visualization.","Adapted from Wikibooks contributors: https://en.wikibooks.org/wiki/Cookbook:Easy_Chicken_Soup · CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Timing and dependency estimates added for visualization."];
