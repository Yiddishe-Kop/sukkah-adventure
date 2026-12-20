// The order below is the path on the map. Gifts can come from any previous
// stop, independently of the single gate that unlocks each new level.
export const regions=['The Four Kinds','The Pilgrims’ Road','Jerusalem']
function stop(id,title,region,x,y,sky,icon,gifts,reward,story,ending){
 return {id,title,region,x,y,sky,icon,gifts,reward,story,ending}
}
export const journey=[
 stop('village','Our Sukkah',0,10,51,'hills','sukkah',[],'Rope',
    'Sukkos is coming! Help your family finish the Sukkah. Save a little rope for the road.',
    'The roof is up! Take your spare rope to Feather Bay. A tiny dove needs your help.'),
 stop('ferry','Feather Bay',0,32,19,'valley','dove',['village'],'Sailboat',
    'A baby dove is stranded on the island. Gather reeds, mend a sail with your rope and go to the rescue.',
    'The little dove has found its nest. Now the boat can reach Willow Run.'),
 stop('brook','Willow Run',0,62,19,'valley','willow',['ferry'],'Two aravos',
    'Two willows grow beyond the old sluices. Open the channels and ride the springs to their branches.',
    'Two fresh aravos! Keep their stems in water for the journey.'),
 stop('vine','The Grape Escape',0,57,49,'vineyard','vine',['village'],'Little bell',
    'A hungry little kid has run off with the shepherd’s bell. Pick some grapes to coax her back.',
    'She dropped the bell! Its soft jingle will help you find her brother in the hills.'),
 stop('myrtle','Hide & Bleat',0,30,49,'hills','goat',['vine'],'Three hadassim',
    'Follow the tiny hoofprints. Ring your bell, bring the lost kid home and pick three myrtle sprigs.',
    'Two kids together again. The shepherd has wrapped your three hadassim in a damp cloth.'),
 stop('oasis','The Silent Spring',0,32,81,'desert','well',['village'],'Spring water',
    'The well has gone dry. Find its bronze pegs, fix the wheel and bring water back to the oasis.',
    'The spring is bubbling again. You have enough water for the palms.'),
 stop('palms','Date Palm Dash',0,64,81,'desert','palm',['oasis'],'Lulav',
    'Water the trees and follow the trail of dates. The tallest palm holds a beautiful green lulav.',
    'One straight lulav, safe in its woven sleeve.'),
 stop('citron','The Golden Grove',0,87,48,'hills','esrogCharm',['brook','myrtle','palms'],'Four Kinds',
    'One last fruit! Line a little box with wool, find a golden esrog and tie the three kinds of branches together.',
    'A lulav, three hadassim, two aravos and one esrog. The Four Kinds are ready!'),
 stop('camp','Caravan Camp',1,11,51,'vineyard','chest',['citron'],'Travel pack',
    'The caravan leaves at sundown. Find the scattered cloth, make a pack for the Four Kinds and help load the cart.',
    'The pilgrims need bread for the road and lamps for the night. First, visit the mill.'),
 stop('wheat','Millstone Meadow',1,34,20,'hills','wheat',['camp'],'Flour',
    'The miller needs a hand. Run through the wheat, cross the spinning paddles and turn grain into flour.',
    'Warm flour straight from the stones. The baker is waiting on the next hill.'),
 stop('bread','Honeycakes',1,62,22,'vineyard','bread',['wheat'],'Bread',
    'Fill a jug and gather honey for the baker. Mix your flour, then watch the little loaves puff up.',
    'Bread for the whole caravan, with two little honeycakes to share.'),
 stop('oil','Olive Press',1,36,79,'vineyard','olives',['camp'],'Olive oil',
    'Gather ripe olives from the high terraces. Turn the great stone and catch the oil in a little clay jar.',
    'A jar of bright olive oil. Keep it upright on the way to the potter.'),
 stop('lamp','Firefly Hollow',1,65,79,'evening','lamp',['oil'],'Oil lamp',
    'Chase fireflies through the blue dusk. Bring the potter clay and a wick for a little oil lamp.',
    'The flame is steady. You can guide the caravan through the hills.'),
 stop('ridge','A Trail of Lights',1,89,51,'evening','tower',['bread','lamp'],'Caravan',
    'A family has fallen behind in the dark. Leave a trail of lights and share your bread when you find them.',
    'Look! Jerusalem is shining on the hill. Everyone made it to the ridge.'),
 stop('gate','The City Gates',2,13,74,'city','tower',['ridge'],'Market pass',
    'The city is waking up. Help the gatekeeper find his three keys and open the way into Jerusalem.',
    'Through the gates! You can hear the merchants setting out their wares.'),
 stop('bazaar','The Lamb Market',2,34,35,'city','market',['gate'],'Family korban',
    'Your family sent you to meet the shepherd. Earn coins on the market rooftops and buy a lamb for the family’s korban.',
    'The lamb is ready. Keep her close as you climb the steps together.'),
 stop('steps','The Southern Steps',2,63,59,'city','lamb',['bazaar'],'Family together',
    'The lamb follows your footsteps. Lead her up the broad stone steps and meet your family at the top.',
    'The whole family is here, with the Four Kinds and the lamb. One last walk together.'),
 stop('temple','Beis Hamikdash',2,86,23,'summit','temple',['steps'],'בית המקדש',
    'Walk with your family through the outer court of the Beis Hamikdash. Bring the family’s korban to the Kohen.',
    'From your little Sukkah all the way to the Beis Hamikdash. Your family has arrived in Jerusalem. Chag Sameach!')
]
export const chapters=Object.fromEntries(journey.map((node,index)=>[node.id,{...node,index,previous:journey[index-1]?.id}]))
export const chapter=id=>Object.hasOwn(chapters,id)?chapters[id]:null
export const ready=(book,id)=>!!chapter(id)&&journey.slice(0,chapter(id).index).every(n=>book.done[n.id])
export const pending=book=>journey.filter(n=>!book.done[n.id]&&ready(book,n.id))
export function nextStop(book,from){
 const options=pending(book)
 return options[0]?.id||from
}
