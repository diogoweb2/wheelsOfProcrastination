// 🎒 Test Prep (§27) — what each drawing says out loud. Its own file so the
// drawings file exports components only (fast refresh), and so the reader can
// queue a drawing's sentence without importing the drawing.
import type { TpDiagramId } from './types'

export const DIAGRAM_SAY: Record<TpDiagramId, string> = {
  parts:
    'Biotic means living: trees, frogs, deer, mushrooms and bacteria. Abiotic means non-living: sunlight, water, air, temperature and rocks. In an ecosystem, they interact.',
  chain:
    'The sun gives energy to a producer, like a maple tree. A deer eats the maple. A wolf eats the deer. When they die, decomposers like fungi put the nutrients back in the soil.',
  sort: 'Tap each card, but guess first: is it biotic or abiotic?',
  layers:
    'The rainforest has four layers. Emergent: the tallest trees, where eagles live. Canopy: a thick roof of leaves, where most animals live. Understory: shady and damp, with frogs and jaguars. Forest floor: dark, with ants and decomposers.',
  zones:
    'From the bottom of a mountain: forest, then the tree line, then alpine tundra with grass, moss and flowers, then bare rock, and snow at the top. The higher you go, the colder it gets.',
  compare:
    'Rainforest: hot and very wet. Temperate forest: four seasons, medium rain. Grassland: hot summers, cold winters, medium-low rain. Desert: hot or cold, very dry. Tundra: freezing and very dry. River: cool, moving fresh water. Coral reef: warm, clear salt water. Mountain: colder as you go up.',
  capacity:
    'The blue population grows, then levels off at the carrying capacity. The red one, like the reindeer, shoots past it, runs out of food, and crashes.',
  cycle:
    'Producers are eaten by consumers. When living things die, decomposers break them down into nutrients in the soil, and producers use those nutrients to grow again. Round and round.',
  water:
    'The sun heats water and it evaporates. Up high it cools into clouds: that is condensation. It falls as rain or snow: precipitation. Then it flows back to lakes and oceans: collection. And it starts again.',
  pyramid:
    'At the top, the King of France owns all the land. He gives big pieces, called seigneuries, to the seigneurs. The seigneurs divide them into strips for the habitants, who farm them.',
  strips:
    "Seen from above, a seigneury is a row of long, thin strips. Every strip touches the river at the front, for water and travel, and runs back to the uncleared forest. The houses sit near the river, with the seigneur's manor, the mill and the church.",
  deal: 'The seigneur gives the habitants a strip of land, a flour mill for their grain and a church, and he settles their disputes. The habitants owe him taxes, unpaid labour a few days a year, and part of their harvest.',
  duties: "Tap each card, but guess first: is it the seigneur's job, or the habitants'?",
  chart:
    'The chart, row by row. Gender roles: habitant families all worked the fields; Haudenosaunee women grew the crops. Shelter: log houses, or a village of longhouses. Food: bread, or corn, beans and squash. Education: priests and nuns, or Elders, parents and grandparents. Beliefs: Roman Catholic, or the Great Spirit. Tap a row to hear it again.',
  problems:
    'The 8 problems on your worksheet. A: air pollution and acid rain. B: mud in the streams. C: groundwater used up. D: fertilizer in the lakes. E: dams that flood the land. F: invasive species. G: industrial waste. H: food that travels far. Tap one to go to it.',
  acidrain:
    'Factories and cars burn fuel. The smoke goes up into the air, mixes with water in the clouds, and falls as acid rain, which harms trees, plants and lakes. The fix, number 7: walk, bike or take the bus.',
  sediment:
    'Logging and building remove the plants. The bare soil has no roots to hold it, so rain washes it into the stream as mud. The fish suffocate, and their eggs are buried. The fix, number 1: protect the plants on the stream banks.',
  pumping:
    'Wells pump up groundwater. If they pump faster than rain refills it, the water table drops, and it can take hundreds of years to come back. Wells, streams and wetlands dry up. The fix, number 6: use less water.',
  bloom:
    'Fertilizer is spread on farm fields. Rain washes it into the lake, where it feeds the algae, and they grow out of control. When the algae die, decomposers use up the oxygen, and the fish suffocate. The fix, number 2: organic farming.',
  flood:
    'A dam blocks the river. The water backs up into a reservoir and floods the land, forests and homes. The animals that lived there must leave or die. The fix, number 5: study the impact before deciding how to make power.',
  invader:
    'People bring a species from far away. Here it has no predators or diseases, so it spreads fast and takes the food, space and light. The native species cannot compete. The fix, number 8: do not bring plants or animals home from a trip.',
  waste:
    'Factories make our goods. The leftover chemicals, scraps and sludge are hard to get rid of, and some are poisonous, so they can pollute the soil and the water. The fix, number 4: reduce, reuse and recycle.',
  miles:
    'Food grown far away rides trucks, ships and planes for hundreds of kilometres, burning fuel and polluting the air, before it reaches your plate. The fix, number 3: buy local food.',
  aquifer:
    'The ground, cut open. Rain soaks down slowly through the soil. Below the water table, every gap between the sand and rock is full of water: that is the groundwater. A well is a pipe that pumps it up.',
  fixes: 'Tap each solution, but guess first: which problem, from A to H, does it solve?',
  venn: 'Only the habitants: bread, log houses, priests and nuns, the Catholic Church, and women doing the household chores. Only the Haudenosaunee: corn, beans and squash, longhouses, Elders teaching, the Great Spirit, and women growing the crops. Both: they farmed, the men hunted and cleared land, they built wooden homes, taught their children, and had strong beliefs.',
}
