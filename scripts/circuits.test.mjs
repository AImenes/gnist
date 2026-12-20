import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

// Load the same TypeScript modules as the browser without a separate test build.
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const { Simulator } = await vite.ssrLoadModule('/src/sim/engine.ts')
const { EXAMPLES } = await vite.ssrLoadModule('/src/sim/examples.ts')

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `expected ${expected}, got ${actual}`)
}

for (const [name, example] of Object.entries(EXAMPLES)) {
  test(`${name} has a connected reference and the correct current signs`, () => {
    const elems = example()
    const ground = elems.find(e => e.type === 'ground')
    const source = elems.find(e => e.type === 'dc' || e.type === 'ac')
    assert.ok(elems.some(e => e !== ground && (
      (e.x1 === ground.x1 && e.y1 === ground.y1) || (e.x2 === ground.x1 && e.y2 === ground.y1)
    )))

    const sim = new Simulator({ elems })
    if (name === 'rc') {
      sim.step(10)
      near(sim.read().amps.get(source.id), 0)
      elems.find(e => e.type === 'switch').closed = true
    }
    sim.step(10)
    const { error, volts, amps } = sim.read()
    assert.equal(error, null)
    // The source supplies power at startup. Its internal current goes from − to +.
    const [v1, v2] = volts.get(source.id)
    assert.ok(v1 > v2 && amps.get(source.id) < 0)
    for (const r of elems.filter(e => e.type === 'resistor')) {
      const [a, b] = volts.get(r.id)
      near(amps.get(r.id), (a - b) / r.value)
      assert.ok(Math.abs(amps.get(r.id)) > 1e-10)
      if (name === 'parallel') near(amps.get(r.id), 12 / r.value)
    }
    if (name === 'divider') near(amps.get(source.id), -0.004)
    if (name === 'parallel') near(amps.get(source.id), -(12 / 100 + 12 / 220 + 12 / 470))
  })
}
