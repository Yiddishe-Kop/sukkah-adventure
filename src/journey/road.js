import {trail} from './trail.js'

function camp(){
 const {c,arc,ledge,fruit,prop,basket,canopy,supply,goat,stop,check,move,build}=trail('camp',[
    [-4,16.89,0],[19.77,33.64,.52],[36.62,44.86,1.05],[47.8,61.61,.64],
    [64.49,72.8,1.34],[75.75,89,.96],[91.94,103,.47]])
 prop('tent',1.22);prop('tent',13.44);prop('palm',22.82);prop('arbor',29.8)
 prop('tent',42);prop('tent',51);prop('palm',59);prop('tent',72.1);prop('hut',86.63)
 prop('tent',100.73)
 stop('store',6,'chest','Stow the Four Kinds',{kinds:1},{after:'The wind took the cloth! Find three pieces.',icon:'kinds'})
 ledge(12,2.43,3.88);arc(7,.87,15.12,.87,1.27)
 canopy(23.74);ledge(19.18,2.94);ledge(29.06,5.16,4.4);fruit(33.31,6.36)
 move('car',36.71,3.57,6.6,.38,3.38,5.21)
 basket(49.06);ledge(53.19,4.64,4.32);ledge(58.02,6.78);fruit(58.61,8.11)
 supply('cloth',[11.98,3.57],[29.53,6.19],[53.51,5.78])
 stop('sew',68.62,'bench','Sew a pack',{store:1,cloth:3},{icon:'pack',after:'Pack ready! Look for the blue cart.'})
 goat(78.06,86.64);ledge(83.32,3.44);fruit(84.1,4.59)
 stop('load',97.73,'cart','Load the cart',{sew:1},{icon:'cart',finish:true,height:3.07})
 check(20.74,38.53,55.6,70.37,93.75)
 c.hint='Three pieces of cloth blew away. Look high above the awning and the bouncing basket.'
 return build()
}
function wheat(){
 const {c,arc,ledge,fruit,prop,basket,wind,move,supply,thorn,stop,check,build}=trail('wheat',[
   [-4,14.23,.1],[17.31,26.03,.66],[28.82,40.8,.27],[50.95,63.03,1.3],
   [66.3,76.47,.9],[86.79,98.94,1.55],[102,114.43,.68]])
 prop('grain',3);prop('grain',10);prop('grain',20);prop('citrus',26);prop('grain',34.5)
 prop('grain',55);prop('tree',61);prop('grain',70);prop('grain',89);prop('grain',96)
 prop('hut',110.95)
 arc(1.6,1.04,10.09,1.04,1.16)
 ledge(17.93,3.23);fruit(18.52,4.46)
 thorn(32.54);ledge(32.75,2.76,3.67)
 // The paddles on a working water wheel stay horizontal as they turn.
 move('wheel',45.93,1.51,3.26,3.26,2.87,8.18)
 move('wheel',81.59,1.65,3.32,3.32,2.82,7.3,.23)
 arc(42.11,2.51,49.68,2.57,2.16,8);arc(77.93,2.89,85.02,2.85,2.16,7)
 fruit(45.91,6.63);fruit(81.55,6.93)
 basket(52.8);ledge(57.07,5.37,4.16)
 wind(69.08,.9,4.25);ledge(72.71,4.83)
 supply('wheat',7.46,23.54,[32.99,3.8],[57.43,6.47],68.74,88.61)
 stop('mill',90.86,'mill','Turn the millstone',{wheat:6},{icon:'wheat',after:'Fresh flour! Find the sack on the far bank.'})
 stop('sack',107.85,'sack','Bag the flour',{mill:1,pack:1},{icon:'flour',finish:true})
 check(22,39.3,51.67,72.12,88,104)
 c.hint='Ride the spinning mill paddles. Stay on one until it carries you up, then jump to the far side.'
 return build()
}
function bread(){
 const {c,arc,ledge,fruit,prop,goat,basket,canopy,wind,move,supply,stop,check,build}=trail('bread',[
    [-4,13.35,.31],[16.35,28.85,.84],[31.92,40.04,1.21],[43.2,56.5,.53],
    [59.8,68.88,1.26],[72,82.33,1.61],[85.61,101.43,1.27]])
 prop('hut',.29);prop('arbor',10);prop('tree',19.82);prop('arbor',25.31)
 prop('tree',36.11);prop('house',51.03);prop('tree',63.63);prop('arbor',75.35)
 prop('house',89.26);prop('palm',99.48)
 stop('water',5.42,'well','Fetch water',{flour:1},{duration:1.14,pose:'fill',height:2.85,icon:'water',after:'Now find three little honey pots!'})
 arc(7.92,1.22,13.01,1.27,1.53)
 wind(17.76,.84,4.42);ledge(21.45,4.92);ledge(25.91,6.84);fruit(26.45,8.06)
 move('car',32.47,3.64,6.55,.39,3.12,4.46)
 canopy(48.54);ledge(43.96,3);ledge(53.69,5.45,4.55);fruit(53.41,6.64)
 basket(61.14);ledge(65.45,5.63,3.91)
 supply('honey',[21.51,6.01],[36.44,2.24],[65.69,6.72])
 stop('mix',74.58,'dough','Mix the dough',{flour:1,water:1,honey:3},{icon:'flour',after:'Dough mixed · Into the oven!'})
 goat(77.1,81.47);ledge(81.2,4.14);fruit(81.41,5.74)
 stop('bake',89.65,'oven','Bake the bread',{mix:1},{height:3,duration:1.6,icon:'bread',after:'Look at those little loaves!'})
 stop('bread',96.78,'baker','Pack the loaves',{bake:1},{finish:true,pose:'wave',icon:'bread'})
 check(18.38,38.03,54.71,73.44,87.77)
 c.hint='The first pot is up in the breeze. Look for the next one below the moving planks, and use the hay for the last.'
 return build()
}
function oil(){
 const {c,arc,ledge,fruit,prop,thorn,basket,goat,move,supply,stop,check,build}=trail('oil',[
    [-4,13.94,0],[16.73,26.47,.83],[29.79,39.24,1.38],[42.45,52.16,1.82],
    [55.49,63.62,1.29],[66.83,80.58,.87],[83.86,96.45,1.38],[99.73,112.54,2.1]])
 for(const x of [-.41,8.78,19.95,34.04,44.28,59.31,68.84,77,93.24,108.8])prop('olive',x)
 prop('tower',49.14,1.82,-4.31,.74);prop('hut',89.93)
 ledge(8.56,2.47);ledge(12.77,4.63);fruit(13.24,5.83)
 arc(1,1,7.73,1,1.68)
 thorn(21.82);ledge(21.91,3.39)
 basket(31.81);ledge(36,5.65,3.93)
 move('car',40.39,5.26,6.95,.41,2.99,4.77);fruit(43.52,7.76)
 thorn(47.92);arc(45,2.67,50.82,2.67,2.44)
 move('lift',56.89,1.29,0,3.77,2.44,4.47);ledge(61.35,5.58)
 goat(68.57,77.66);ledge(72.24,3.47);ledge(76.92,5.49);fruit(76.93,6.71)
 supply('olives',[8.79,3.57],[21.49,4.44],[36,6.72],50.7,[61.37,6.64],78.33)
 stop('crush',86.52,'mill','Crush the olives',{olives:6},{icon:'olives',after:'Olives crushed. Press out the oil.'})
 stop('press',93.44,'press','Turn the press',{crush:1},{icon:'press',after:'The oil is dripping into a bowl.'})
 stop('oil',106.35,'pot','Bottle the oil',{press:1,pack:1},{icon:'oil',pose:'fill',finish:true})
 check(18.67,30.81,44.27,62.36,79.18,101.64)
 c.hint='Each olive tree has a clue. Use the basket and the spring to get onto the higher terraces.'
 return build()
}

function lamp(){
 const {c,arc,ledge,fruit,prop,wind,basket,move,thorn,supply,stop,check,build}=trail('lamp',[
   [-4,12.32,1],[15.52,23.94,.42],[27.21,34.03,.17],[42.51,54.92,1.23],
   [58.2,64.8,.32],[68.29,80.43,.8],[83.64,96.35,1.61],[99.75,110,1.49]])
 prop('palm',-1);prop('tent',7.42);prop('reed',16.5);prop('willow',22)
 prop('reed',31.4);prop('olive',47.4);prop('tent',54.3);prop('reed',61.1)
 prop('tree',74.46);prop('hut',90.39);prop('tower',106.9,1.49,-4.21,.76)
 arc(1.46,2,10.26,2,1.98);ledge(10.03,3.5);fruit(10.4,4.64)
 wind(18.7,.42,4.91);ledge(22.1,4.95,3.64)
 move('boat',35.88,-.31,4.8,.15,3.2,5.12)
 arc(35,.96,41.92,.96,.94)
 basket(44.27);ledge(48.27,5.59,3.96)
 ledge(52.86,7.24);fruit(53.05,8.67)
 stop('shape',62.24,'pot','Shape the clay',{clay:3},{icon:'clay',after:'A little lamp! Find a wick to fit it.'})
 supply('clay',[22.24,6.01],29.14,[48.43,6.69])
 thorn(72.91);ledge(72.96,3.4);supply('wick',[73.72,4.48])
 move('car',76.85,5.24,6.42,.18,3,4.89);fruit(82.72,6.55)
 stop('wicked',88.57,'bench','Fit the wick',{shape:1,wick:1},{icon:'wick',after:'Fill the lamp with your olive oil.'})
 stop('glow',104.55,'torch','Light the lamp',{wicked:1,oil:1},{icon:'lamp',finish:true})
 check(16.66,28.69,46.88,60.22,70.23,85.23,101.86)
 c.hint='Fireflies gather above the breeze and the little ferry. Follow them to find the clay and wick.'
 return build()
}
function ridge(){
 const {c,arc,ledge,fruit,prop,wind,move,thorn,goat,basket,stop,check,build}=trail('ridge',[
   [-4,14.8,.29],[17.96,27.43,1.17],[30.92,39.05,.54],[49.84,59.67,1.27],
   [63.02,75.33,1.73],[78.83,88.7,.93],[92.23,100.7,1.71],[104,116,2.16]])
 prop('tent',-.23);prop('tree',12.3);prop('tower',22.97,1.17,-4.73,.643)
 prop('reed',32.23);prop('tree',54.3);prop('palm',68.4);prop('tent',73.4)
 prop('olive',84.2);prop('tower',97.43,1.71,-3.8,.72);prop('tent',112.93)
 arc(1.64,1.27,9,1.27,1.72)
 stop('first',10.31,'torch','Light the way',{lamp:1},{icon:'lamp',after:'One flame! Two more to go.'})
 thorn(21.77);ledge(21.98,3.73);fruit(22.06,5.15)
 move('wheel',44.39,1.73,3.48,3.48,2.93,8.61)
 arc(40.52,3.14,48.49,3.21,2.12,8);fruit(44.23,6.55)
 basket(51.7);ledge(55.74,5.57,4.05)
 stop('second',55.89,'torch','Light the beacon',{first:1},{icon:'lamp',y:5.57,z:-.65,after:'Two flames. Can you see the last one?'})
 goat(64.76,72.95);wind(81.42,.93,4.79);ledge(85.15,5.22,3.72)
 move('car',89.23,5.82,4.51,.21,3.22,4.2)
 fruit(92.31,7.8)
 stop('third',85.61,'torch','Light the last lamp',{second:1},{icon:'lamp',y:5.22,z:-.641,after:'There they are! Bring them bread.'})
 thorn(96.68);arc(93.84,2.51,99.71,2.51,2.47)
 stop('picnic',109.78,'family','Share the bread',{third:1,bread:1},{icon:'bread',finish:true,pose:'wave'})
 check(18.99,36.6,50.84,64,79.66,94.27,106.8)
 c.hint='Find three lamps on the ridge. The last two are up high. Jump onto the wheel and let it do the climbing.'
 return build()
}
export const road={camp,wheat,bread,oil,lamp,ridge}
