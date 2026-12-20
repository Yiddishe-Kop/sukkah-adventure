import {trail} from './trail.js'

function gate(){
 const {c,arc,ledge,fruit,prop,move,check,canopy,goat,supply,stop,build}=trail('gate',[
    [-4,14.61,.37],[17.84,28.78,.96],[32,43.24,1.83],[46.56,58.69,1.1],
    [69.15,78.29,1.48],[81.63,93,.99],[96.36,110,1.47]])
 prop('cart',-.56);prop('palm',9.18);prop('tower',22.94);prop('olive',35)
 prop('tower',54.43);prop('tower',74.48);prop('palm',90.53);prop('house',98.7)
 arc(1.54,1.41,9.42,1.41,1.07)
 canopy(11.4);ledge(6.91,2.93);ledge(17.12,5.42,4.61);fruit(13.11,8.71)
 goat(19.55,26.78);ledge(23.5,3.52);ledge(28.14,5.57);fruit(28.31,7.52)
 stop('lock',36.7,'wheel','Raise the bridge',{key:1,caravan:1},{icon:'bridge',after:'The bridge is up. Follow the keys!'})
 move('car',40.41,4.31,7.75,.18,3.43,5.96)
 move('draw',64,1.3,0,0,10.61,1,0,'lock')
 arc(58.63,2.2,68.8,2.2,1.23,10)
 move('lift',72.09,1.52,0,3.76,2.27,4.72)
 ledge(76.96,5.55,3.55);ledge(81.4,7.29,2.68);fruit(81.52,8.59)
 supply('key',[17.76,6.47],54.26,[76.79,7.07])
 prop('stall',85.39)
 stop('turn',90.35,'wheel','Turn all three keys',{key:3,lock:1},{icon:'key',after:'The doors are opening!'})
 stop('gate',104.6,'gateway','Enter Jerusalem',{turn:1},{icon:'tower',height:3.68,finish:true,pose:'wave'})
 check(19.07,33.94,49.4,70.13,84.2,98.55)
 c.hint='Jump onto the little ledge on the left of the first awning. Bounce right to the first key. The last key glints above a spring.'
 return build()
}
function bazaar(){
 const {c,arc,ledge,fruit,prop,move,canopy,basket,goat,supply,stop,check,build}=trail('bazaar',[
   [-4,15.26,.48],[15.26,19.26,.48,'bridge'],[19.26,32,.48],[35.43,44.85,1.3],
   [48,63.54,.83],[66.72,76.28,1.54],[79.33,92.47,.78],[95.48,111.14,1.3]])
 prop('gateway',-.21,.48,-4.29,.91);prop('house',13.74)
 prop('cart',21.71);prop('house',28.95);prop('olive',38.3)
 prop('hut',50.61);prop('house',72.2);prop('palm',85.32);prop('palm',98.16);prop('tent',108.75)
 arc(1.21,1.49,10.66,1.49,.67,9)
 canopy(8.4);ledge(4.1,2.95);ledge(14.04,5.19,4.4)
 arc(6.11,7.52,11.1,7.65,1.44,6);fruit(8.89,9.21)
 arc(16,1.32,22.67,1.32,.45,7);canopy(26.41);ledge(21.75,2.98);ledge(32.18,5.47,4.6)
 fruit(33.52,7.42)
 move('car',37.16,5.06,6.8,.42,3.51,4.64)
 basket(50.1);ledge(54.19,5.25,4.26);ledge(58.76,7.27,3.43);fruit(58.84,8.42)
 // These are errands for the fruit seller. Together with the first sale
 // they always cover the price, even for someone who arrives penniless.
 supply('crate',18.21,39.93,60.83)
 stop('sale',69.53,'stall','Deliver the fruit',{crate:3,pass:1},{icon:'fruit',height:3.6,coins:18,after:'18 coins! Find the shepherd.'})
 goat(80.96,88.94);ledge(85.81,3.25)
 arc(91.93,1.73,100.25,2.08,1.76,8)
 stop('buy',100.14,'shepherd','Buy a lamb · 18 coins',{sale:1,coin:18},{icon:'lamb',pose:'wave',after:'Your lamb is ready at the pen.'})
 stop('lamb',106.87,'lamb','Meet your lamb',{buy:1},{icon:'lamb',pose:'wave',finish:true})
 check(20.58,36.31,55.86,74.46,90.58,99.02)
 c.hint='Return three fruit baskets to the seller for 18 coins. The highest rooftops hold extra treasure.'
 return build()
}
function steps(){
 const {c,arc,ledge,fruit,prop,move,basket,wind,check,stop,build}=trail('steps',[
   [-4,10.79,.2],[10.79,14.26,.71],[14.26,18.81,1.21],[21.82,28.67,1.78],
   [31.96,38.43,2.21],[38.43,42,2.72],[42,50.16,3.23],[53.48,61.39,2.15],
   [64.31,70.67,2.68],[73.92,81.6,3.16],[81.6,86,3.69],[86,89,4.21],
   [89,93,4.72],[93,107.32,5.21]])
 prop('house',-.84);prop('palm',8.47);prop('tower',24.43);prop('palm',34.6)
 prop('house',46.2);prop('palm',56.45);prop('tower',68.72);prop('palm',76.92)
 prop('gateway',100.04,5.21,-4.45,1.22)
 stop('follow',5.83,'lamb','Call your lamb',{korban:1},{icon:'lamb',after:'She’s following you!',pose:'wave'})
 arc(8.4,1.22,18.42,2.31,1.96,9)
 ledge(16.17,3.75);ledge(20.86,5.68);fruit(20.86,7.05)
 basket(24.44);ledge(28.84,6.03,4.13)
 move('car',33.39,6.72,8.13,.67,3.01,5.44);fruit(40.51,8.71)
 stop('drink',46.16,'pot','Give her water',{follow:1},{icon:'water',pose:'water',after:'Ready for the last climb!'})
 wind(55.64,2.15,4.99);ledge(59.21,6.86)
 ledge(63.87,8.59);fruit(63.98,9.79)
 arc(74.66,4.1,80.82,4.1,1.12)
 arc(81.92,4.71,93.42,6.3,1.84,10)
 stop('family',98.14,'family','Meet your family',{drink:1},{icon:'kinds',finish:true,pose:'wave'})
 check(12.62,26.98,36.81,48.4,66.31,76.4,91.1)
 c.hint='The lamb is safe when you jump. Give her a drink under the trees, then climb up to your family.'
 return build()
}
// The last walk is a quiet reward. No danger, spending, locked doors or
// platforming inside a sacred building. The family stays in the outer court.
function temple(){
 const {c,arc,ledge,fruit,prop,check,stop,build}=trail('temple',[
    [-4,12,.25],[12,15,.56],[15,18,.87],[18,33,1.18],[33,36,1.5],
    [36,39,1.82],[39,61.3,2.14]])
 prop('gateway',-.49,.25,-4.76,1.32)
 prop('palm',10);prop('portico',22.41);prop('palm',30.14);prop('portico',36)
 prop('temple',53.2,2.14,-10.53)
 stop('gather',5.64,'family','Walk together',{family:1},{icon:'kinds',pose:'wave',after:'Everyone is here. Follow the doves.'})
 stop('welcome',25.45,'dove','Greet the dove',{gather:1},{icon:'dove',pose:'wave',after:'Your little friend from Feather Bay!'})
 fruit(13.62,3.83);fruit(31.25,4.43);fruit(40.56,5.4)
 stop('kohen',52.79,'kohen','Meet the Kohen',{welcome:1,korban:1},{height:3.12,radius:2.12,z:-1.07,icon:'temple',pose:'wave',duration:1.57,finish:true})
 c.hint='Walk beside your family and greet a familiar little friend on the way to the Kohen.'
 return build()
}
export const city={gate,bazaar,steps,temple}
