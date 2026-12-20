import {trail} from './trail.js'

// The ferry waits at the near bank until the player mends its sail. The
// second channel has a shorter, independent boat and a high jumping line.
function ferry(){
 const {c,arc,ledge,fruit,basket,check,move,supply,prop,stop,build}=trail('ferry',[
    [-4,12,0],[14.6,23.7,.55],[26.7,35.8,.15],[51,63.9,.55],[66.9,73.6,.95],
    [85.3,92.1,.55],[94.8,108,.9]])
 prop('willow',-1.2);prop('house',4.7,0,-3.8,.82);prop('reed',10.7)
 prop('willow',16.2);prop('reed',22.8);prop('reed',28.3);prop('boat',1,-1.12,-7.2,.8)
 supply('reed',8.8,[19.1,3.8],28.8)
 ledge(19,2.79,4.1);ledge(23.6,4.67,2.6);fruit(23.8,5.87)
 arc(2,1,7.6,1,.68)
 stop('sail',33,'rig','Mend the sail',{reed:3,rope:1},{icon:'boat',after:'Sail mended · Hop on board!',tip:'Jump up for the reeds on the dock.'})
 move('boat',38.15,-.41,10.51,.13,3.91,8.3,0,'sail')
 arc(36.7,.91,50,.91,.39,12)
 prop('reed',51.7);prop('willow',54);basket(55.6)
 ledge(59.4,4.62,4.12);ledge(64.2,6.53,2.87);fruit(64.45,7.67)
 stop('chick',59.4,'dove','Rescue the dove',{sail:1},{y:4.62,icon:'dove',z:-.44,pose:'wave',after:'She’s safe! Find her nest.',tip:'Bounce on the hay to reach her.'})
 prop('willow',60.2,.55,-4.12,1.21)
 prop('reed',62.75);prop('tower',69.21,.95,-4.4,.53)
 move('boat',75.85,-.31,7.2,.12,3.54,6.89,.41)
 arc(74.3,1,84.9,1,.48,9)
 ledge(80.44,2.28,3.4);fruit(80.5,3.35)
 prop('reed',85.9);prop('willow',90.33);prop('reed',95.4)
 prop('willow',103.92);arc(96.8,1.9,101.6,1.9,1.13)
 stop('nest',102.1,'nest','Return the dove',{chick:1},{icon:'dove',pose:'wave',finish:true})
 check(15.65,30.84,52.9,70.8,87.55)
 c.hint='A taller dock hides a pomegranate. Jump onto the sailboat and let it carry you across the channel.'
 return build()
}
function brook(){
 const {c,arc,ledge,fruit,goat,check,move,supply,prop,stop,build}=trail('brook',[
   [-4,16,0],[18.7,27.4,.37],[33.9,42.67,3.68],[45.9,59.82,2.84],
   [62.9,68.94,1.38],[71.7,82,.24],[89.1,97.5,3.85],[100.5,113,2]])
 prop('boat',3,-.66,-6);prop('willow',-.15);prop('reed',6)
 arc(1.6,.84,9.1,.84,1.75);ledge(12,2.52);fruit(12.15,4.42)
 prop('willow',13.5);prop('reed',19.1)
 stop('sluice',24.83,'wheel','Open the sluice',{boat:1},{icon:'fountain',after:'The spring is running!'})
 move('lift',30.54,.18,0,3.44,2.26,5.3,0,'sluice')
 for(const y of [1,2,3,4,5])arc(30.2,y,30.94,y,0,1)
 prop('willow',37.32);prop('reed',41.53);supply('willow',37.44,[95.12,4.91])
 goat(48.4,56.2);ledge(51.77,5.46,3.86);ledge(56.4,7.08,2.6);fruit(56.36,8.2)
 prop('willow',47.9);prop('reed',58.7);prop('reed',64.33)
 prop('willow',74.3);prop('reed',81.5)
 stop('sluice2',79.15,'wheel','Turn the wheel',{sluice:1},{icon:'fountain',after:'Another spring!'})
 move('lift',85.52,.1,0,3.54,2.41,4.35,.28,'sluice2')
 ledge(89.07,6.19,2.76);fruit(88.95,7.42)
 arc(82,.84,85.27,1,.74);prop('willow',94.8)
 prop('hut',108.76);prop('reed',102)
 stop('wrap',106.56,'pot','Wrap the aravos',{willow:2,sluice2:1},{icon:'willow',finish:true})
 check(21.2,35.7,58.51,73.51,91.5)
 c.hint='Blue stones ride on water. Turn the wheels and wait for the stone to rise before jumping across.'
 return build()
}
function vine(){
 const {c,arc,ledge,fruit,goat,basket,canopy,supply,prop,stop,check,build}=trail('vine',[
  [-4,16.3,0],[19.1,31.2,.3],[34.4,45,.74],[48.3,56.2,1.52],[59.2,73.52,1.34],
  [76.54,82.55,.8],[85.59,98.42,1.2],[101.3,111,.55]])
 prop('arbor',.77);prop('house',12.8);prop('arbor',22.3)
 canopy(6.7);ledge(11.55,2.54,3.83);arc(2.8,.93,9.56,.93,1.26)
 fruit(5.83,8.47);arc(4.06,7.13,8.08,7.21,1.14)
 prop('arbor',39);prop('arbor',50.97);prop('tower',63.4,1.34,-4.17,.77)
 goat(22.71,29.44);ledge(26,2.97)
 basket(36.1);ledge(40.7,4.88,4.22);ledge(45.23,6.81);fruit(45.83,8.03)
 prop('arbor',70.27);canopy(65.42)
 ledge(60.92,3.78);ledge(71.57,5.86,4.14)
 supply('grape',[11.64,3.63],20.42,[40.82,5.94],54.12,[71.8,6.93])
 prop('arbor',79.2);prop('tree',96)
 goat(87.3,94.23);ledge(92.02,3.75);fruit(93.08,5.06)
 prop('arbor',106.78)
 stop('treat',79.55,'basket','Pack the grapes',{grape:5},{icon:'grape',after:'A snack for the little kid!'})
 stop('bell',105.3,'kid','Trade for the bell',{treat:1},{icon:'goat',finish:true,pose:'wave'})
 check(14.41,35.49,52.913,77.93,102.55)
 c.hint='Hop up onto the wooden ledges, then jump onto the striped awnings for a much higher bounce.'
 return build()
}
function myrtle(){
 const {c,arc,ledge,fruit,basket,goat,thorn,supply,prop,stop,check,build}=trail('myrtle',[
   [-4,10.9,.38],[13.7,21.6,.89],[24.51,37.84,1.16],[40.9,49,.83],
   [52.3,59.9,.35],[62.65,71.72,.67],[74.7,87.35,1.23],[90.32,103,.82]])
 prop('house',-.39);prop('tree',8.12);prop('myrtle',16.54);prop('tree',32.85)
 arc(1.6,1.33,9.54,1.33,2.4)
 ledge(14.85,3.37,3.61);fruit(16,4.46)
 goat(26.7,34.85);ledge(30.7,3.79)
 prop('myrtle',44.43);prop('myrtle',53.1);prop('tree',57);prop('tree',70.33)
 stop('call',43.4,'kid','Ring the bell',{bell:1},{icon:'bell',pose:'wave',after:'He’s following! Jump and he’ll jump too.'})
 thorn(56);arc(53.31,1.2,58.95,1.2,2.46)
 basket(64.33);ledge(68.29,4.94,4);ledge(73.16,6.86,2.84);fruit(73.8,8.22)
 prop('myrtle',79.79);prop('tree',86.2);prop('myrtle',91.6)
 thorn(81.94);ledge(81.83,3.82);fruit(82.16,5.22)
 prop('hut',98.6)
 stop('flock',95.32,'shepherd','Reunite the kids',{call:1},{icon:'goat',pose:'wave',after:'Back together! Pack the myrtle.'})
 supply('myrtle',16.34,[30.64,4.84],79.33)
 stop('sprigs',99.14,'basket','Bundle hadassim',{myrtle:3,flock:1},{icon:'myrtle',finish:true})
 check(18.35,41.94,64.86,76.1,91.62)
 c.hint='Follow the hoofprints and ring the bell by the lost kid. He’ll copy your jumps. He can’t lose a heart.'
 return build()
}

function oasis(){
 const {c,arc,ledge,fruit,thorn,goat,wind,move,prop,stop,supply,check,build}=trail('oasis',[
   [-4,13,0],[15.86,24,.46],[26.75,34.9,1.25],[38.14,50.94,.84],
   [54.01,64.56,.32],[67.55,72.3,1.09],[75.35,84.3,1.38],[86.94,99,.74]])
 prop('tent',-.58);prop('palm',10);prop('palm',16);prop('palm',33.9)
 prop('tent',40);prop('palm',49.7);prop('palm',57)
 arc(2.42,1,10.31,1,1.45)
 ledge(11.17,2.48);ledge(15.62,4.54);fruit(16.1,5.85)
 thorn(21);goat(40.25,48.9);ledge(46.9,3.38)
 wind(29.18,1.25);ledge(32.57,5.41)
 wind(57.21,.32,5);ledge(61.55,4.8,4.19);fruit(60.97,6.57)
 prop('rock',70.25);prop('palm',82.6);prop('palm',87.7)
 move('car',76.94,3.44,5.2,.112,3.12,4.63);fruit(82.47,5.725)
 supply('pin',8.15,[32.47,6.48],[47.22,4.44],70.42)
 prop('tent',97.1);prop('palm',96.33,.74,-4.6,1.26)
 stop('fix',90.14,'wheel','Repair the wheel',{pin:4,rope:1},{icon:'pin',after:'The well is filling!'})
 stop('draw',94.14,'well','Fill your jug',{fix:1},{icon:'water',pose:'fill',duration:1.32,height:2.85,finish:true})
 check(17.19,33.74,55.33,78.15)
 c.hint='Look for spiralling leaves in the air. Jump into the warm wind and hold Jump to float up.'
 return build()
}
function palms(){
 const {c,arc,ledge,fruit,wind,thorn,basket,prop,stop,supply,move,check,build}=trail('palms',[
   [-4,13.68,.31],[16.31,22.38,.67],[25.32,37,.34],[40.41,50.9,.51],
   [54,61.8,1.35],[65.22,79,1.85],[82,90.45,.89],[93.29,108,.2]])
 prop('palm',-1.03);prop('palm',10.95);prop('reed',13.2);prop('palm',21.1);prop('tent',34)
 prop('rock',43);prop('palm',48.84);prop('palm',57.7)
 prop('palm',68);prop('palm',77);prop('tent',87.4)
 prop('palm',96.83);prop('palm',101.43,.2,-3.17,1.61)
 stop('watered',6.4,'sapling','Water the palms',{water:1},{icon:'water',pose:'water',after:'The wind is picking up. Follow the dates!'})
 arc(7.97,1.19,12.32,1.26,.64)
 wind(18.8,.67,4.82);ledge(22.36,4.94,3.57);ledge(26.8,6.84);fruit(27.25,8.1)
 thorn(32.19);arc(29.45,1.34,35.5,1.34,2.45)
 basket(42.41);ledge(47.3,4.9,4.21);fruit(49,6.91)
 wind(56.42,1.35)
 move('car',59.83,5.31,6.68,.13,3.5,5.71)
 ledge(69.83,5.92);fruit(69.8,7.22)
 thorn(73.21);arc(70.53,2.77,76,2.77,2.19)
 supply('date',[22.72,6.12],[47.2,5.97],58.92,76.17)
 stop('dates',85.26,'basket','Share the dates',{date:4,watered:1},{icon:'date',after:'One last jump to the tall palm!'})
 wind(96.4,.2,5.1);ledge(100.42,4.71,4.3)
 stop('lulav',100.51,'lulav','Take the lulav',{dates:1},{y:4.71,z:-.67,icon:'lulav',finish:true})
 check(17,27.92,45,66.7,84.74,94.73)
 c.hint='Hold Jump in the breeze to ride the spiralling leaves. The high palm is easier to reach from its left.'
 return build()
}
function citron(){
 const {c,arc,ledge,fruit,basket,thorn,goat,canopy,prop,stop,supply,move,check,build}=trail('citron',[
   [-4,14,0],[16.75,28.18,.7],[31.13,40.28,1.4],[43.16,51.04,1],[54,67.93,.72],
   [71.03,80.08,1.3],[83.21,92,.37],[94.87,106.32,.81],[109.14,119,1.32]])
 prop('citrus',.12);prop('hut',9.81);prop('citrus',19.63);prop('citrus',26.23)
 prop('tree',34.42);prop('citrus',50.11);prop('citrus',57.24)
 prop('citrus',65.56);prop('citrus',74.93,1.3,-3,1.43);prop('hut',88.2)
 prop('citrus',98.73);prop('citrus',105.07);prop('citrus',115.13)
 arc(1.63,.84,9,.84,2.43);ledge(7.7,2.41)
 goat(18.62,26.28);ledge(23,3.17);fruit(24.1,4.89)
 basket(33);ledge(37,5.61,4.17)
 supply('wool',[7.73,3.46],17.68,[37.1,6.68])
 stop('box',46.7,'chest','Line the box',{wool:3},{icon:'chest',after:'The box is soft. Now find an esrog!'})
 canopy(62.3);ledge(57.61,3.19);arc(59.3,7.35,65.6,7.53,1.57);fruit(62.48,9.19)
 move('lift',71.92,1.36,0,2.96,2.53,4.42);ledge(76.56,5.31,3.97)
 stop('citron',76.76,'esrog','Pick the esrog',{box:1},{y:5.31,z:-.63,icon:'esrogCharm',after:'Safe in the box!'})
 thorn(85.97);goat(96.5,104.3);ledge(101,3.36);ledge(105.55,5.31);fruit(105.5,6.62)
 stop('tie',87.77,'bench','Tie the branches',{aravos:1,hadassim:1,lulav:1},{icon:'lulav',after:'Branches tied · Take the esrog along.'})
 stop('kinds',113.9,'basket','Pack the Four Kinds',{tie:1,citron:1},{icon:'kinds',finish:true})
 check(17.69,34.83,49.48,65.8,78.66,91,111.23)
 c.hint='Line the box with wool. Use the spring lift to get up to the high branch, then wrap your esrog.'
 return build()
}
export const kinds={ferry,brook,vine,myrtle,oasis,palms,citron}
