// 🎒 Test Prep (§27) — Grade 7 History: Daily Life in Early Canada, 1713–1800
// (Ontario, "New France and British North America"), from the two worksheet
// pages Ben brought home, 2026-12-15 (Complete Canadian Curriculum, pp. 234–235):
// the seigneurial system (king, seigneurs, habitants and their duties) and the
// chart comparing the habitants with the Haudenosaunee.
//
// Written by hand. The walk follows the sheet: first who got land from whom and
// what each one owed, then the five rows of the chart (gender roles, shelter,
// food, education, beliefs) one at a time, then how to WRITE a similarity and a
// difference, which is what page 235 asks. Every photo is a Wikimedia Commons
// file, shrunk to ≤600 px webp in `public/lessons/nf/` and credited under itself.
//
// The Haudenosaunee are a people who are still here (Six Nations of the Grand
// River is in Ontario): no costume clichés, no crewmate playing one of them —
// in the quiz the Straw Hats visit and watch, the way he would.
//
// Quiz rules (§14b's school brief): a scene in his world, it asks him to USE the
// idea, three options, and the right answer (`options[0]`, shuffled by the
// screen) is never the longest. No arrows in spoken text: speak.ts reads "→" as
// "becomes".
import type { TpPack, TpPhoto } from './types'

const P = (file: string, caption: string, credit: string, whole = false): TpPhoto => ({
  src: `/lessons/nf/${file}.webp`,
  caption,
  credit,
  ...(whole ? { whole } : {}),
})

const HAB = 'Habitants'
const HAU = 'Haudenosaunee'

export const NEW_FRANCE: TpPack = {
  id: 'nf',
  tab: 'history',
  title: 'Daily Life in Early Canada',
  subject: 'History · Grade 7',
  emoji: '⚜️',
  blurb: 'New France, 1713–1800: the seigneurial system, then habitants and Haudenosaunee side by side. Your two worksheet pages, one stop at a time.',
  stops: [
    // --- The seigneurial system ------------------------------------------------
    {
      id: 'newfrance',
      part: 'The seigneurial system',
      emoji: '⚜️',
      title: 'New France, 1713–1800',
      photos: [
        P('nf-river', "The St. Lawrence River from the air. New France's farms lined both of its banks.", 'abdallahh · CC BY 2.0'),
        P('nf-globe', 'New France at its biggest, just before 1713 (in green).', 'Martin23230 · CC BY-SA 3.0', true),
      ],
      lines: [
        'New France was the French colony in North America. Its heart was the St. Lawrence River, with Québec City and Montréal.',
        'By 1713, the French had been here for over a hundred years.',
        'This land was not empty. It was the territory of Indigenous Peoples, like the Haudenosaunee, the Wendat and the Abenaki.',
        'European settlers slowly took over these lands, and set up their own system to own them and share them out.',
        'Most settlers in New France were farmers.',
      ],
      video: {
        youtube: 'bayt1cpFUcI',
        title: 'New France Song',
        by: 'Super Simple Sheets',
        seconds: 167,
        watchFor: 'Champlain founding Québec in 1608, and the seigneurial system.',
      },
      remember: 'New France: French settlers, mostly farmers, along the St. Lawrence River, on the lands of Indigenous Peoples.',
    },
    {
      id: 'system',
      part: 'The seigneurial system',
      emoji: '👑',
      title: 'The seigneurial system',
      photos: [
        P('nf-king', 'Louis XV, King of France from 1715 to 1774. In New France, all the land was his.', 'Workshop of Louis-Michel van Loo, 1763 · public domain', true),
        P('nf-plan', "One seigneury: the seigneur's land, the mill, the church, and the long strips by the river.", 'Cleduc · CC BY-SA 3.0', true),
      ],
      lines: [
        'The seigneurial system was the way land was shared out in New France.',
        'The King of France owned ALL the land.',
        'He gave big pieces of it, called seigneuries, to seigneurs.',
        'Each seigneur divided his land into strips and rented them to tenant farmers, called habitants.',
        'A tenant farms land that belongs to someone else, and pays for it.',
      ],
      diagrams: ['pyramid'],
      video: {
        youtube: 'lKpgvT7gves',
        title: 'The Seigneurial System Explained: Life in New France',
        by: 'Super Simple Sheets',
        seconds: 275,
        watchFor: 'why every farm needed the river, and what seigneurs and habitants each had to do.',
      },
      remember: 'The king owned all the land. Seigneurs got big pieces. Habitants farmed strips. King, then seigneurs, then habitants.',
    },
    {
      id: 'strips',
      part: 'The seigneurial system',
      emoji: '📏',
      title: 'Long, thin strips by the river',
      photos: [
        P('nf-map1709', 'A real map from 1709: farms across the river from Québec City. See the thin strips running back from the water?', 'Gédéon de Catalogne, 1709 · public domain'),
        P('nf-orleans', "Farmland on Île d'Orléans, near Québec City, where habitants farmed from the 1600s.", 'P199 · CC BY-SA 3.0'),
      ],
      lines: [
        "Each habitant's farm was a long, thin strip of land.",
        'Every strip had a piece of riverfront, so every farmer had water.',
        'The river was also the road. People travelled by canoe and boat, and in winter, over the ice.',
        'The strips ran back from the river to uncleared forest. Habitants cut the trees down to make new fields.',
        'With narrow farms side by side, neighbours lived close together along the river.',
      ],
      diagrams: ['strips'],
      remember: 'The strips were long and thin so EVERY farm touched the river, for water and travel. They ran back to uncleared forest.',
    },
    {
      id: 'seigneur',
      part: 'The seigneurial system',
      emoji: '🎩',
      title: "The seigneur's jobs",
      photos: [
        P('nf-manor', "Manoir Mauvide-Genest on Île d'Orléans, a seigneur's manor house from the 1730s.", 'Marc-Lautenbacher · CC BY-SA 4.0'),
        P('nf-mill', 'The windmill at Pointe-Claire, near Montréal, from about 1710. A mill turned grain into flour.', 'indiewench · CC BY 2.0'),
      ],
      lines: [
        'A seigneur got a big piece of land from the king. With it came jobs.',
        'Build a flour mill, where the habitants could grind their grain into flour.',
        'Build a church for the people living on the seigneury.',
        'Settle disputes: when habitants argued, the seigneur decided who was right.',
        'The seigneur usually lived in the biggest house, called the manor.',
      ],
      remember: "The seigneur's jobs: build a CHURCH, build a flour MILL to grind GRAIN, and settle DISPUTES.",
    },
    {
      id: 'habitant',
      part: 'The seigneurial system',
      emoji: '🧑‍🌾',
      title: "The habitants' duties",
      photos: [
        P('nf-farm', 'The Habitant Farm, painted by Cornelius Krieghoff in 1856.', 'Cornelius Krieghoff · public domain'),
        P('nf-habitant', 'A habitant with his tuque and pipe, painted by Krieghoff in the 1850s.', 'Cornelius Krieghoff · public domain', true),
      ],
      lines: [
        "Habitants were the tenant farmers. Each one farmed a strip of the seigneur's land.",
        'In return, they had three duties to their seigneur.',
        'One: pay taxes, a rent for the land, every year.',
        'Two: do unpaid labour for the seigneur a few days a year, like building roads or working his fields.',
        'Three: give the seigneur a portion of their harvest every year.',
      ],
      diagrams: ['deal'],
      remember: "The habitants' duties: pay TAXES, do unpaid LABOUR a few days a year, and give part of their HARVEST.",
    },
    {
      id: 'duties',
      part: 'The seigneurial system',
      emoji: '🔀',
      title: 'Who does what?',
      photos: [P('nf-mill2', 'The Vincelotte windmill at Cap-Saint-Ignace, Québec, built in 1690.', 'Bernard Gagnon · CC BY-SA 3.0', true)],
      lines: [
        'Your worksheet asks which jobs belong to the seigneur, and which belong to the habitants.',
        'Guess each card first, then tap it to check.',
        'A trick to remember: the seigneur BUILDS and JUDGES. The habitant PAYS and WORKS.',
      ],
      diagrams: ['duties'],
      remember: 'Seigneur: church, mill, disputes. Habitant: taxes, labour, harvest.',
    },

    // --- Habitants and Haudenosaunee ---------------------------------------------
    {
      id: 'meet',
      part: 'Habitants and Haudenosaunee',
      emoji: '🤝',
      title: 'Two ways of life',
      photos: [
        P('h-belt', 'The Hiawatha Belt, symbol of the Haudenosaunee Confederacy. The tree in the middle stands for the Onondaga; the squares for the Mohawk, Oneida, Cayuga and Seneca.', 'SargassoShearwater · CC0'),
      ],
      lines: [
        'Your second page compares two groups living at the same time.',
        'The habitants: European settlers, the French farmers of the seigneuries.',
        'The Haudenosaunee: a First Peoples group. The name means "People of the Longhouse".',
        'They were a confederacy, a union of nations: Mohawk, Oneida, Onondaga, Cayuga and Seneca. In 1722 the Tuscarora joined, making six.',
        'The Haudenosaunee are still here today. Six Nations of the Grand River, in Ontario, is the biggest First Nation in Canada.',
      ],
      video: {
        youtube: 'bkcvjvmpdY0',
        title: 'Who are the Haudenosaunee and the Six Nations?',
        by: 'Fenimore Art Museum',
        seconds: 88,
        watchFor: 'what "Haudenosaunee" means, and the story of the arrows tied together.',
      },
      remember: 'Haudenosaunee means "People of the Longhouse". The chart compares them with the habitants in 5 ways: roles, shelter, food, education, beliefs.',
    },
    {
      id: 'roles',
      part: 'Habitants and Haudenosaunee',
      emoji: '👫',
      title: 'Gender roles: who did what?',
      photos: [P('nf-family', 'A habitant family at home, painted by Krieghoff in 1852.', 'Cornelius Krieghoff · public domain')],
      lines: [
        '"Gender roles" means the jobs that men and women did.',
        'Habitants: the whole family worked in the fields.',
        'Haudenosaunee: men and women shared taking care of the children.',
        'In both groups, the men cleared the land and hunted.',
      ],
      vs: {
        left: { name: HAB, items: ['The whole family worked in the fields', 'Men cleared land, built homes, hunted and fished', 'Women did the household chores'] },
        right: { name: HAU, items: ['Men and women shared caring for the children', 'Men cleared land, hunted and fought in battles', 'Women planted and harvested the crops, and made clothing'] },
      },
      remember: 'Haudenosaunee WOMEN planted and harvested the crops. Habitant women did the household chores, and the whole family worked the fields.',
    },
    {
      id: 'shelter',
      part: 'Habitants and Haudenosaunee',
      emoji: '🏠',
      title: 'Shelter: where they lived',
      photos: [
        P('h-longhouse', 'A rebuilt Seneca bark longhouse at Ganondagan, New York.', 'Dmadeo · CC BY-SA 4.0'),
        P('h-inside', 'Inside a rebuilt longhouse at Crawford Lake, Ontario. Families lived along both sides.', 'Alex Laney · CC BY-SA 4.0', true),
        P('nf-house', 'Maison Girardin near Québec City, from the 1760s. Many habitant houses were made of logs; this one is stone.', 'Marc Bélanger · CC BY-SA 3.0'),
      ],
      lines: [
        'Habitants lived in log houses, each family on its own strip of a seigneury.',
        'The Haudenosaunee lived in villages of longhouses.',
        'A longhouse was a long building of wooden poles covered with bark. Several related families lived in one, sharing fires down the middle.',
        'Both built their homes from the forest around them.',
      ],
      vs: {
        left: { name: HAB, items: ['Log houses', 'One family, on its own strip of a seigneury'] },
        right: { name: HAU, items: ['A village of longhouses', 'Many related families in each longhouse'] },
      },
      video: {
        youtube: 'bEum7kXZRqA',
        title: 'People of the Longhouse: Tour of the NYSM Longhouse',
        by: 'New York State Museum',
        seconds: 121,
        watchFor: 'which families lived together inside one longhouse.',
      },
      remember: 'Habitants: a log house on a seigneury. Haudenosaunee: a village of longhouses.',
    },
    {
      id: 'food',
      part: 'Habitants and Haudenosaunee',
      emoji: '🍞',
      title: 'Food',
      photos: [
        P('nf-oven', 'Bread baking in a wood-fired oven, like the ones habitants used.', 'Cardabelle · CC BY 2.5'),
        P('nf-wheat', 'Wheat. At the mill it became flour, and flour became bread.', 'kallerna · CC BY-SA 4.0'),
        P('h-sisters', 'The Three Sisters: corn, beans and squash, planted together.', 'Anna Juchnowicz · CC BY-SA 4.0', true),
      ],
      lines: [
        "Habitants: the main food was bread. That is why the seigneur's flour mill mattered so much!",
        'Wheat from the field was ground into flour at the mill, then baked into bread.',
        'Haudenosaunee: the main foods were corn, beans and squash, called the Three Sisters.',
        'The sisters help each other: the corn is a pole for the beans to climb, the beans feed the soil, and the big squash leaves keep the weeds down.',
        'Both grew their own food, and in both, the men also hunted.',
      ],
      vs: {
        left: { name: HAB, items: ['Main food: bread', 'Made from wheat, ground at the mill'] },
        right: { name: HAU, items: ['Main food: corn, beans and squash', 'The Three Sisters, grown by the women'] },
      },
      video: {
        youtube: 'FwaNH6khB0k',
        title: 'Three Sisters (Corn, Beans, and Squash)',
        by: 'Wisconsin DPI',
        seconds: 70,
        watchFor: 'the three plants that grow together.',
      },
      remember: 'Habitants: BREAD. Haudenosaunee: CORN, BEANS and SQUASH, the Three Sisters.',
    },
    {
      id: 'school',
      part: 'Habitants and Haudenosaunee',
      emoji: '📚',
      title: 'Education: who taught the children?',
      photos: [
        P('nf-ursulines', 'The Ursuline monastery in Québec City. Ursuline nuns began teaching girls in Québec in 1639.', 'Jeangagnon · CC BY-SA 3.0'),
        P('nf-seminary', 'The Petit Séminaire de Québec, a school run by priests since 1668 (photo from about 1900).', 'Studio Livernois · public domain'),
        P('h-wampum', 'A wampum belt of shell beads from the 1600s, made to remember a peace treaty. Belts like this helped carry history.', 'Daderot · CC0', true),
      ],
      lines: [
        'Habitant children were taught by priests and nuns, in schools run by the Church.',
        'Haudenosaunee children were taught by Elders, parents and grandparents.',
        'They learned their traditions and history by listening to stories, watching and doing. History was spoken and remembered, not written in books.',
        'Both taught their children their beliefs and how to live.',
      ],
      vs: {
        left: { name: HAB, items: ['Priests and nuns taught', 'In schools'] },
        right: { name: HAU, items: ['Elders, parents and grandparents taught', 'Their traditions and history, through stories'] },
      },
      remember: 'Habitants: priests and nuns, in schools. Haudenosaunee: Elders, parents and grandparents, teaching traditions and history.',
    },
    {
      id: 'beliefs',
      part: 'Habitants and Haudenosaunee',
      emoji: '🙏',
      title: 'Religion and beliefs',
      photos: [
        P('nf-church', 'Notre-Dame-des-Victoires in Québec City, a church begun in 1687.', 'Dpalma01 · CC BY-SA 4.0'),
        P('h-pine', 'White pines. For the Haudenosaunee, the white pine is the Tree of Peace.', 'US Fish and Wildlife Service · public domain', true),
        P('h-onondaga', 'The Onondaga longhouse at Six Nations of the Grand River, Ontario, in 1913: a place for ceremonies and giving thanks.', 'Arthur C. Parker · public domain'),
      ],
      lines: [
        'Most habitants were Roman Catholic. The Church played an important role in the colony.',
        'That is why every seigneury needed a church, and why priests and nuns ran the schools.',
        'The Haudenosaunee believed in the Great Spirit, the Creator of everything, including people, animals and plants.',
        'They gave thanks to all of nature: the people, the waters, the plants, the animals and the sky.',
      ],
      vs: {
        left: { name: HAB, items: ['Most were Roman Catholic', 'The Church was important in the colony'] },
        right: { name: HAU, items: ['Believed in the Great Spirit', 'The Creator of everything: people, animals and plants'] },
      },
      remember: 'Habitants: Roman Catholic, and the Church mattered a lot. Haudenosaunee: the Great Spirit, Creator of everything.',
    },
    {
      id: 'compare',
      part: 'Habitants and Haudenosaunee',
      emoji: '⚖️',
      title: 'Same and different',
      photos: [],
      lines: [
        'The test may ask you to write similarities and differences. Use these sentence starters.',
        'A similarity: "Both the habitants and the Haudenosaunee..."',
        'A difference: "The habitants..., but the Haudenosaunee..."',
        'Example of a similarity: Both had men who cleared land and hunted.',
        'Example of a difference: The habitants ate mostly bread, but the Haudenosaunee ate mostly corn, beans and squash.',
      ],
      diagrams: ['chart', 'venn'],
      remember: 'Have 2 of each ready. Similar: "Both...". Different: "The habitants..., but the Haudenosaunee...".',
    },
  ],

  quiz: [
    {
      id: 'nf-q1',
      stop: 'newfrance',
      who: 'nami',
      q: 'Nami is drawing a map of New France in 1720. Where should she draw most of the farms?',
      options: ['Along the St. Lawrence', 'High up in the cold far north', 'Far from any river or lake'],
      why: 'Most settlers were farmers, and their farms lined the St. Lawrence River: it gave them water and a road.',
    },
    {
      id: 'nf-q2',
      stop: 'system',
      who: 'usopp',
      q: 'Usopp says: "In New France, every habitant owned his own farm." Robin shakes her head. Under the seigneurial system, who owned all the land?',
      options: ['The King of France', 'Each habitant family', 'The priest of the parish'],
      why: 'The king owned all the land. He gave big pieces to seigneurs, who rented strips to the habitants.',
    },
    {
      id: 'nf-q3',
      stop: 'system',
      who: 'franky',
      q: 'Franky builds a ladder showing who got land from whom, from the top down. Which ladder is right?',
      options: ['King, then seigneur, then habitant', 'Habitant, then the seigneur, then king', 'Seigneur, then the king, then habitant'],
      why: 'The king gave land to the seigneurs, and the seigneurs divided it into strips for the habitants.',
    },
    {
      id: 'nf-q4',
      stop: 'strips',
      who: 'zoro',
      q: 'Zoro gets lost on a seigneury (again). Every farm he crosses is a long, thin strip. Why does each strip touch the river?',
      options: ['For water and to travel', 'So the strips looked neater', 'Rivers kept wolves out'],
      why: 'Every strip had riverfront so every family had water, and the river was the road: boats in summer, the ice in winter.',
    },
    {
      id: 'nf-q5',
      stop: 'strips',
      who: 'chopper',
      q: "Chopper walks from the river all the way to the back of a habitant's strip. What does he find at the far end?",
      options: ['Uncleared forest', "The king's palace", 'Another big river'],
      why: 'The strips ran from the river back to uncleared forest. Habitants cut the trees down to make new fields.',
    },
    {
      id: 'nf-q6',
      stop: 'seigneur',
      who: 'sanji',
      q: 'Sanji wants to bake bread, but all the habitant has is a cart full of wheat. Where does the wheat go first?',
      options: ["The seigneur's mill", "The king's palace in France", "The priest's school"],
      why: 'The seigneur had to build a flour mill, where the habitants could grind their grain into flour.',
    },
    {
      id: 'nf-q7',
      stop: 'seigneur',
      who: 'jinbe',
      q: 'Two habitants argue over a pig that wandered between their strips. Jinbe asks: who settles this dispute?',
      options: ['Their seigneur', 'The King of France', 'The oldest habitant'],
      why: "Settling disputes among the habitants was one of the seigneur's jobs.",
    },
    {
      id: 'nf-q8',
      stop: 'seigneur',
      who: 'robin',
      q: 'Robin reads a list of jobs. Which one belonged to the seigneur?',
      options: ['Building a church', 'Doing unpaid labour', 'Giving part of the harvest'],
      why: 'The seigneur built a church and a flour mill. Unpaid labour and part of the harvest were what the habitants owed.',
    },
    {
      id: 'nf-q9',
      stop: 'habitant',
      who: 'usopp',
      q: 'Usopp is a habitant. The harvest is in. What must he give his seigneur?',
      options: ['Part of his harvest', 'A new flour mill', 'A church for the village'],
      why: 'Every year, habitants gave their seigneur a portion of their harvest.',
    },
    {
      id: 'nf-q10',
      stop: 'habitant',
      who: 'brook',
      q: "Brook spends three days fixing the seigneur's road, and nobody pays him a single coin. Which habitant duty is this?",
      options: ['Unpaid labour', 'Settling disputes', 'Building the mill'],
      why: 'Habitants did unpaid labour for their seigneur a few days a year, like fixing roads.',
    },
    {
      id: 'nf-q11',
      stop: 'habitant',
      who: 'nami',
      q: 'Nami plays the seigneur. Every year, each habitant pays her money for the land. What is that money?',
      options: ['Taxes (rent)', 'A gift for the king', 'Money for the school'],
      why: 'Habitants paid taxes, a rent for their strip, to the seigneur.',
    },
    {
      id: 'nf-q12',
      stop: 'roles',
      who: 'chopper',
      q: 'Chopper visits a Haudenosaunee village at harvest time. According to the chart, who brings in the corn, beans and squash?',
      options: ['The women', 'Only the children', 'The French priests'],
      why: 'Haudenosaunee women took greater responsibility for planting and harvesting the crops.',
    },
    {
      id: 'nf-q13',
      stop: 'roles',
      who: 'franky',
      q: 'Franky watches a habitant family in the spring. Who works in the fields?',
      options: ['The whole family', 'Only the seigneur', 'Only the grandparents'],
      why: 'On a habitant farm, all members of the family worked in the fields.',
    },
    {
      id: 'nf-q14',
      stop: 'shelter',
      who: 'zoro',
      q: 'Zoro wanders into a long building of wooden poles and bark, where several related families share fires down the middle. Where is he?',
      options: ['A longhouse village', "A habitant's log house", "The seigneur's manor"],
      why: 'Haudenosaunee families lived together in longhouses, in villages. Habitants lived in log houses on a seigneury.',
    },
    {
      id: 'nf-q15',
      stop: 'food',
      who: 'luffy',
      q: 'Luffy, food expert, is invited to dinner in a habitant home in 1750. What is the main food on the table?',
      options: ['Bread', 'Corn, beans and squash', 'Rice and fish'],
      why: "The habitants' main food was bread, made from wheat ground at the seigneur's mill.",
    },
    {
      id: 'nf-q16',
      stop: 'food',
      who: 'sanji',
      q: 'Sanji learns to plant corn, beans and squash together in one mound, the Haudenosaunee way. What are these three crops called?',
      options: ['The Three Sisters', 'The Three Kings', 'The Three Harvests'],
      why: 'Corn, beans and squash are the Three Sisters: the main foods of the Haudenosaunee, grown together.',
    },
    {
      id: 'nf-q17',
      stop: 'school',
      who: 'brook',
      q: "Brook visits a Haudenosaunee village. An old woman tells the children their people's history while they listen closely. In the chart, who is teaching?",
      options: ['An Elder', 'A nun', 'A seigneur'],
      why: 'Haudenosaunee children learned their traditions and history from Elders, parents and grandparents.',
    },
    {
      id: 'nf-q18',
      stop: 'beliefs',
      who: 'jinbe',
      q: 'Jinbe hears a Haudenosaunee speaker give thanks to the Creator of everything: people, animals and plants. What does the chart call the Creator?',
      options: ['The Great Spirit', 'The King of France', 'The Roman Catholic Church'],
      why: 'The Haudenosaunee believed in the Great Spirit, the creator of everything. Most habitants were Roman Catholic.',
    },
    {
      id: 'nf-q19',
      stop: 'compare',
      who: 'nami',
      q: 'Nami must write ONE similarity on her test. Which sentence is a similarity?',
      options: ['In both, men cleared land and hunted.', 'Habitants ate bread; the Haudenosaunee ate corn.', 'Habitants lived in log houses, not longhouses.'],
      why: 'A similarity is true for BOTH groups. In both, men cleared land and hunted. The other two are differences.',
    },
    {
      id: 'nf-q20',
      stop: 'compare',
      who: 'usopp',
      q: 'Usopp needs ONE difference. Which sentence is a difference?',
      options: ['Priests taught habitants; Elders taught Haudenosaunee.', 'In both groups, the men hunted.', 'Both groups built their homes using wood from the forest.'],
      why: 'A difference is true for only ONE group. Priests and nuns taught habitant children; Elders, parents and grandparents taught Haudenosaunee children.',
    },
  ],
}
