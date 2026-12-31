(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  // Card tilt (uses the `rotate` property so GSAP transforms stay intact)
  if (fine && !still) document.querySelectorAll('.work_card, .pricing_card').forEach(el => {
    el.parentElement.style.perspective = '1100px';
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 10}deg`;
    });
    el.addEventListener('pointerleave', () => el.style.rotate = '');
  });

  if (!window.THREE) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: fine }); } catch (e) { return; }
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.prepend(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 100);
  camera.position.z = 12;
  const U = { t: { value: 0 }, m: { value: 0 }, ptr: { value: new THREE.Vector2() }, dpr: { value: renderer.getPixelRatio() } };
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U };

  // Particle sculpture: one shape per home section, morphed on the GPU
  const N = fine ? 14000 : 4000, TAU = Math.PI * 2;
  const shape = f => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(f(i / N, Math.random(), Math.random()), i * 3); return new THREE.BufferAttribute(a, 3); };
  const shapes = [
    shape((k, r) => { const y = 1 - 2 * k, q = Math.sqrt(1 - y * y), h = k * N * 2.39996; return [5 * q * Math.cos(h), 5 * y, 5 * q * Math.sin(h)]; }), // sphere
    shape((k, r, s) => { const u = r * TAU, v = s * TAU, w = 4.2 + 1.4 * Math.cos(v); return [w * Math.cos(u), w * Math.sin(u), 1.4 * Math.sin(v)]; }),     // torus
    shape((k, r, s) => { const u = k * TAU * 4 + (r > .5 ? Math.PI : 0); return [3 * Math.cos(u) + s * .3, (k - .5) * 13, 3 * Math.sin(u)]; }),               // helix
    shape((k, r, s) => { const v = [r * 7 - 3.5, s * 7 - 3.5, 3.5], j = Math.floor(k * 6); if (j % 2) v[2] = -3.5; return [v[j % 3], v[(j + 1) % 3], v[(j + 2) % 3]]; }), // cube
    shape((k, r, s) => [(r - .5) * 18, Math.sin(r * 12) * Math.cos(s * 9), (s - .5) * 10]),                                                                  // wave
    shape((k, r, s) => { const d = 1 + r * 6, u = d * 1.3 + Math.floor(k * 3) * TAU / 3 + s * .5; return [d * Math.cos(u), (s - .5) * .8, d * Math.sin(u)]; })   // galaxy
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', shapes[0].clone());
  geo.setAttribute('next', shapes[0].clone());
  const cloud = new THREE.Points(geo, new THREE.ShaderMaterial({ ...add,
    vertexShader: `attribute vec3 next; uniform float t, m, dpr; uniform vec2 ptr; varying float g;
      void main(){ float e = smoothstep(0.,1.,m); vec3 p = mix(position, next, e);
        p += sin(p.yzx * 1.7 + t) * (.08 + sin(e * 3.14159) * .9);
        vec4 v = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * v;
        float d = distance(gl_Position.xy / gl_Position.w, ptr); float push = smoothstep(.35, 0., d);
        v.xy += normalize(gl_Position.xy / gl_Position.w - ptr + .001) * push; gl_Position = projectionMatrix * v;
        g = push + e * (1. - e); gl_PointSize = dpr * (26. + push * 30.) / -v.z; }`,
    fragmentShader: `varying float g; void main(){ float a = smoothstep(.5, 0., length(gl_PointCoord - .5));
        gl_FragColor = vec4(mix(vec3(.22,.74,.97), vec3(.65,.45,1.), g * 2.), a * .75); }` }));
  cloud.frustumCulled = false;
  scene.add(cloud);

  // Liquid core with a glowing rim
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, fine ? 32 : 12), new THREE.ShaderMaterial({ ...add,
    vertexShader: `uniform float t; varying float f, w;
      void main(){ vec3 n = normalize(position);
        w = sin(n.x*4. + t) * sin(n.y*5. - t*.8) * sin(n.z*3. + t*1.3);
        vec4 v = modelViewMatrix * vec4(position + n * w * .7, 1.);
        f = pow(1. - abs(dot(normalize(normalMatrix * n), normalize(-v.xyz))), 2.5);
        gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying float f, w; void main(){ gl_FragColor = vec4(mix(vec3(.15,.39,.92), vec3(.4,.9,1.), w + .5), f * .7); }` }));
  scene.add(core);

  const ids = ['hero_opening', 'live-systems', 'capabilities', 'packages', 'about', 'consultation'];
  let want = 0, from = 0, to = 0, mx = 0, my = 0, p = 0, raf = 0, last = 0, spin = 0, turn = 0, py = 0;
  const current = () => ids.reduce((best, id, i) => {
    const el = document.getElementById(id);
    return el && el.offsetParent && el.getBoundingClientRect().top < innerHeight * .5 ? i : best;
  }, 0);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; U.ptr.value.set(mx * 2, -my * 2); }, { passive: true });
  U.ptr.value.set(9, 9);
  function draw(t = 0) {
    const dt = Math.min(t - last, 50) / 1000; last = t;
    want = current();
    U.m.value = Math.min(1, U.m.value + dt * .9);
    if (want !== to && U.m.value === 1) {
      from = to; to = want;
      geo.getAttribute('position').copyArray(shapes[from].array).needsUpdate = true;
      geo.getAttribute('next').copyArray(shapes[to].array).needsUpdate = true;
      U.m.value = 0;
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    p += ((max > 0 ? scrollY / max : 0) - p) * .06;
    U.t.value = t * .001;
    const side = innerWidth > 1000 ? Math.cos(p * Math.PI * 5) * 3.5 : 0;
    cloud.position.x += (side - cloud.position.x) * .03;
    core.position.x = cloud.position.x;
    spin += (Math.min(Math.abs(scrollY - py), 80) * .004 - spin) * .08; py = scrollY; turn += spin * .25;
    cloud.rotation.set(.25, t * .0001 + p * 4 + turn, 0);
    camera.position.x += (mx * 3 - camera.position.x) * .04;
    camera.position.y += (-my * 2 - camera.position.y) * .04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function loop(t) { draw(t); raf = requestAnimationFrame(loop); }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    if (still) draw();
  }
  addEventListener('resize', resize); resize();
  if (!still) {
    loop(0);
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    });
  }
})();
