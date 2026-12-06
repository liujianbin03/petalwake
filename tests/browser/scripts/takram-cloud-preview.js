(async () => {
  const pw = window.PW;
  if (!pw?.ready) throw new Error('Petalwake is not ready');
  const { pipeline, renderer, camera, takram } = pw;
  const params = new URLSearchParams(location.search);
  const mode = params.get('clouds');
  if (mode === 'off' || mode === 'legacy') {
    if (takram || pipeline.clouds !== pw.clouds || pw.clouds.on !== (mode === 'legacy')) throw new Error('Wrong fallback mode');
    return { mode, renderer: 'legacy', quality: pw.clouds.quality };
  }
  if (!takram?.texture || pipeline.clouds !== takram) throw new Error('Takram clouds are not active');
  const quality = takram.quality;
  const layers = [...takram.effect.cloudLayers].filter(layer => layer.height > 0);
  if (layers.map(layer => layer.channel).join('') !== 'rgb') throw new Error('Missing weather layers');
  const invalid = renderer.info.programs.filter(p => !renderer.getContext().getProgramParameter(p.program, renderer.getContext().LINK_STATUS));
  if (invalid.length) throw new Error(invalid.map(p => p.name).join(', '));

  const THREE = await import('/vendor/three/build/three.module.js');
  const gl = renderer.getContext();
  const [w, h] = params.has('portrait') ? [420, 740] : [960, 540];
  const sw = Math.floor(w * 0.64), sh = Math.floor(h * 0.40);
  const a = new Uint8Array(sw * sh * 4), b = new Uint8Array(a.length);
  const render = () => pw.renderOnce();
  const read = p => gl.readPixels((w - sw) >> 1, Math.floor(h * 0.55), sw, sh, gl.RGBA, gl.UNSIGNED_BYTE, p);
  const draw = on => { takram.on = on; for (let i = 0; i < 5; i++) render(); };
  const difference = () => {
    let hits = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 9) hits++;
    }
    return Number((100 * hits / (sw * sh)).toFixed(1));
  };
  const capture = async (name) => {
    const file = `takram_island_${w}_${name}.jpg`;
    const blob = await new Promise(resolve => renderer.domElement.toBlob(resolve, 'image/jpeg', 0.93));
    const response = await fetch(`/__save/${file}`, { method: 'POST', body: blob });
    if (!response.ok) throw new Error(`Screenshot ${name}: HTTP ${response.status}`);
    return file;
  };
  const views = [
    ['north', [0, 76, -2400, 180, 8]], ['south', [0, 76, 2500, 0, 8]],
    ['west', [-2450, 76, 10, 90, 8]], ['east', [2450, 76, 10, 270, 8]],
    ['above', [-1800, 920, 2150, 38, -3]],
  ];
  const prevScale = pipeline.scale, prevPaused = pw.paused;
  const prevView = [pw.camera.position.x, pw.camera.position.y, pw.camera.position.z, pw.camera.quaternion.clone(), pw.freeCam];
  pw.capturing = true;
  pw.paused = true;
  pipeline.scale = 1;
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    pipeline.setSize(w, h, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const shots = [], coverage = {};
    for (const [name, view] of views) {
      pw.view(...view);
      draw(true); read(a);
      shots.push(await capture(name));
      draw(false); read(b);
      coverage[name] = difference();
    }
    const [coast, view] = views.slice(0, 4).sort(([a], [b]) => coverage[b] - coverage[a])[0];
    pw.view(...view);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0x647383 }));
    plane.position.copy(camera.position).addScaledVector(camera.getWorldDirection(new THREE.Vector3()), 12);
    plane.quaternion.copy(camera.quaternion);
    pw.world.add(plane);
    let occluded;
    try { draw(true); read(a); draw(false); read(b); occluded = difference(); }
    finally { plane.removeFromParent(); plane.geometry.dispose(); plane.material.dispose(); }

    const bench = on => {
      draw(on);
      const samples = [], px = new Uint8Array(4);
      for (let i = 0; i < 16; i++) {
        const t = performance.now();
        render();
        gl.readPixels(w >> 1, h >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        samples.push(performance.now() - t);
      }
      return Number(samples.sort((a, b) => a - b)[8].toFixed(1));
    };
    const renderMs = { off: bench(false), takram: bench(true) };
    takram.setQuality('low'); draw(true);
    const lowSize = takram.size.toArray();
    takram.setQuality('high'); draw(true);
    const highSize = takram.size.toArray();
    pw.fly(1200, 1900, 250, 180);
    const flight = pw.sim(5, { boost: true });
    render();
    const glError = gl.getError();
    const details = { viewport: [w, h], reversed: pipeline.reversed, quality, coverage, coast, occluded, renderMs, lowSize, highSize, flight, glError, shots };
    if (glError || views.slice(0, 4).filter(([name]) => coverage[name] > 2).length < 3 || coverage.above < 2 || occluded > 1 || lowSize[0] >= highSize[0] || flight.pos[2] <= 1990) {
      throw new Error(`Island cloud check failed: ${JSON.stringify(details)}`);
    }
    return details;
  } finally {
    takram.setQuality(quality);
    takram.on = true;
    pipeline.scale = prevScale;
    pw.override = null;
    pw.paused = prevPaused;
    camera.position.set(...prevView.slice(0, 3));
    camera.quaternion.copy(prevView[3]);
    pw.freeCam = prevView[4];
    pw.resize();
    pw.capturing = false;
  }
})()
