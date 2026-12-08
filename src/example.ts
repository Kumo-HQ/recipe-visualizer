import type {Recipe} from './core';
export const example:Recipe={title:'蟲草花雞湯米線',ingredients:['雞鎚','薑','水','紅棗','杞子','蟲草花','片糖','紹興酒','米線'].map(label=>({id:label,label})),actions:[
{id:'chicken',label:'處理雞鎚',after:[],uses:['雞鎚','薑','水'],duration:5},
{id:'herbs',label:'準備湯料',after:[],uses:['紅棗','杞子','蟲草花','片糖'],duration:5},
{id:'simmer',label:'煲湯',after:['chicken','herbs'],uses:[],duration:30},
{id:'wine',label:'加酒',after:['simmer'],uses:['紹興酒'],duration:10,note:'水滾後'},
{id:'noodles',label:'準備米線',after:[],uses:['米線'],duration:5},
{id:'serve',label:'完成',after:['wine','noodles'],uses:[],duration:0}],final:'serve'};
