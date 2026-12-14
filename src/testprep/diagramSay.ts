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
}
