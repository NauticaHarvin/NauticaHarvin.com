// The original demo had a Tweakpane debug panel (press D). The portfolio leaves it out, so this keeps the
// same calls as no-ops. To bring the panel back while you tune things, restore Codrops' Debug.js and add
// tweakpane to the import map in index.html.
class Debug {
  addBinding() {
    return null
  }

  setVisible() {}

  dispose() {}
}

export { Debug }
