import type {Recipe} from './core';
export const example:Recipe={title:'蟲草花雞湯米線',ingredients:['雞鎚','薑','水','紅棗','杞子','蟲草花','片糖','紹興酒','米線'].map(label=>({id:label,label})),actions:[
{id:'chicken',label:'處理雞鎚',after:[],uses:['雞鎚','薑','水'],duration:5},
{id:'herbs',label:'準備湯料',after:[],uses:['紅棗','杞子','蟲草花','片糖'],duration:5},
{id:'simmer',label:'煲湯',after:['chicken','herbs'],uses:[],duration:30},
{id:'wine',label:'加酒',after:['simmer'],uses:['紹興酒'],duration:10,note:'水滾後'},
{id:'noodles',label:'準備米線',after:[],uses:['米線'],duration:5},
{id:'serve',label:'完成',after:['wine','noodles'],uses:[],duration:0}],final:'serve'};

function fixture(title:string, labels:string[], actions:Recipe['actions']):Recipe {
 return {title,ingredients:labels.map(label=>({id:label,label})),actions,final:'serve'};
}
const quantities:Record<string,NonNullable<Recipe['ingredients'][number]['quantity']>>={'雞鎚':{amount:2,unit:'隻'},'薑':{amount:15,unit:'g'},'水':{amount:800,unit:'ml'},'紅棗':{amount:4,unit:'粒'},'杞子':{amount:10,unit:'g'},'蟲草花':{amount:20,unit:'g'},'片糖':{amount:10,unit:'g'},'紹興酒':{amount:15,unit:'ml'},'米線':{amount:200,unit:'g'}};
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
