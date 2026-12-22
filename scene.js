/* ken-os in 3D: a low-poly meadow behind the desktop, with the pixel icons as
   solid models. The real links and windows stay in the page on top; this file
   only draws. If it can't run, the flat wallpaper and icons are still there. */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile = window.matchMedia('(max-width: 719px)');

if (!navigator.connection?.saveData) {
  import('./vendor/three.min.js').then(start).catch((error) => {
    document.body.classList.remove('is-3d');
    console.info('ken-os: 3D is unavailable, using the flat desktop.', error);
  });
}

function start(THREE) {
  const {
    BoxGeometry, BufferAttribute, CanvasTexture, Color, ConeGeometry, DirectionalLight, Fog, Group,
    HemisphereLight, IcosahedronGeometry, InstancedMesh, Mesh, MeshLambertMaterial, Object3D,
    PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
  } = THREE;

  const canvas = document.createElement('canvas');
  canvas.className = 'scene';
  canvas.setAttribute('aria-hidden', 'true');

  // Software rendering would be slower than the flat page is plain, so skip it.
  const renderer = new WebGLRenderer({
    canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: true,
  });
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);

  // Same meadow on every visit.
  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const between = (a, b) => a + random() * (b - a);
  const dummy = new Object3D();
  const tint = new Color();

  function instances(geometry, material, items) {
    const mesh = new InstancedMesh(geometry, material, items.length);
    items.forEach((item, i) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(0, item.turn || 0, 0);
      dummy.scale.set(item.sx ?? 1, item.sy ?? 1, item.sz ?? 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, tint.set(item.color));
    });
    return mesh;
  }

  /* ---------- meadow ---------- */
  const world = new Scene();
  const camera = new PerspectiveCamera(38, 1, 1, 260);
  world.fog = new Fog('#a9cbe6', 45, 190);

  const sky = document.createElement('canvas');
  sky.width = 2;
  sky.height = 256;
  const paint = sky.getContext('2d');
  const gradient = paint.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#1f5fc4');
  gradient.addColorStop(0.35, '#3f86da');
  gradient.addColorStop(0.55, '#86b9ea');
  gradient.addColorStop(0.68, '#c9e0f3');
  paint.fillStyle = gradient;
  paint.fillRect(0, 0, 2, 256);
  world.background = new CanvasTexture(sky);
  world.background.colorSpace = SRGBColorSpace;

  world.add(new HemisphereLight('#e4f0ff', '#8fae62', 2.1));
  const sun = new DirectionalLight('#fff3d6', 2.3);
  sun.position.set(-40, 50, 25);
  sun.target.position.set(0, 0, -30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.002;
  Object.assign(sun.shadow.camera, { left: -65, right: 65, top: 55, bottom: -55, near: 1, far: 180 });
  world.add(sun, sun.target);
  // Nothing that casts a shadow moves, so the shadows are drawn once.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  function ground(x, z) {
    const far = Math.min(1, Math.max(0, -z / 110));
    return Math.sin(x * 0.075 + z * 0.06) * (1.1 + far * 2.4)
      + Math.sin(x * 0.043 - z * 0.105 + 1.7) * (0.9 + far * 2.6)
      + Math.sin(x * 0.19 + z * 0.13) * 0.28
      + far * far * 5;
  }

  let turf = new PlaneGeometry(260, 160, 104, 72);
  turf.rotateX(-Math.PI / 2);
  turf.translate(0, 0, -58);
  const points = turf.attributes.position;
  for (let i = 0; i < points.count; i += 1) {
    const x = points.getX(i) + between(-0.7, 0.7);
    const z = points.getZ(i) + between(-0.6, 0.6);
    points.setXYZ(i, x, ground(x, z), z);
  }
  turf = turf.toNonIndexed();
  const corners = turf.attributes.position;
  const shades = new Float32Array(corners.count * 3);
  const low = new Color('#6f9f35');
  const high = new Color('#b3d35c');
  for (let i = 0; i < corners.count; i += 3) {
    const y = (corners.getY(i) + corners.getY(i + 1) + corners.getY(i + 2)) / 3;
    tint.lerpColors(low, high, Math.min(1, Math.max(0, 0.5 + y * 0.09 + between(-0.09, 0.09))));
    for (let v = 0; v < 3; v += 1) tint.toArray(shades, (i + v) * 3);
  }
  turf.setAttribute('color', new BufferAttribute(shades, 3));
  turf.computeVertexNormals();
  const meadow = new Mesh(turf, new MeshLambertMaterial({ vertexColors: true }));
  meadow.receiveShadow = true;
  world.add(meadow);

  const matte = new MeshLambertMaterial({ flatShading: true });

  const leaves = [];
  for (let i = 0; i < 34; i += 1) {
    const z = between(-88, -6);
    const x = between(-1, 1) * (16 - z * 0.62);
    const size = between(0.6, 1.15);
    for (let j = 0; j < 4; j += 1) {
      const s = size * between(0.65, 1.15);
      const lx = x + (j - 1.5) * size * 0.95;
      const lz = z + between(-0.5, 0.5);
      leaves.push({
        x: lx, y: ground(lx, lz) + s * 0.5, z: lz, sx: s, sy: s * 0.9, sz: s, turn: between(0, 6),
        color: ['#3c6b25', '#47792c', '#558a34'][Math.floor(random() * 3)],
      });
    }
  }
  const bushes = instances(new IcosahedronGeometry(1, 1), matte, leaves);
  bushes.castShadow = true;
  world.add(bushes);

  const blades = [];
  const petals = [];
  for (let i = 0; i < (mobile.matches ? 160 : 420); i += 1) {
    const z = between(-34, 4);
    const x = between(-1, 1) * (15 - z * 0.62);
    const y = ground(x, z);
    const tall = between(0.35, 0.8);
    blades.push({ x, y: y + tall / 2, z, sx: 0.09, sy: tall, sz: 0.09, turn: between(0, 3), color: random() > 0.5 ? '#7da33c' : '#93b84a' });
    if (i % 6 === 0) petals.push({ x: x + 0.2, y: y + 0.42, z, color: ['#ffffff', '#f2c043', '#e97a6b'][(i / 6) % 3] });
  }
  world.add(instances(new ConeGeometry(1, 1, 4), matte, blades));
  world.add(instances(new BoxGeometry(0.2, 0.2, 0.2), matte, petals));

  /* ---------- clouds ---------- */
  const CELL = 1.25;
  const cloudShape = new BoxGeometry(CELL, CELL, CELL);
  const cloudPaint = new MeshLambertMaterial({ fog: false, emissive: '#a9c4ee', emissiveIntensity: 0.5 });
  function makeCloud(wide) {
    const blobs = [];
    const count = Math.round(wide / 3) + 2;
    for (let i = 0; i < count; i += 1) {
      const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      blobs.push({ x: t * wide * 0.72, y: 0, z: between(-1, 1), r: (1 - Math.abs(t) * 0.55) * between(0.8, 1.25) * wide * 0.6 });
    }
    const reach = Math.ceil(wide * 1.3);
    const filled = (x, y, z) => y >= 0 && blobs.some((b) => (
      (x - b.x) ** 2 + ((y - b.y) * 1.05) ** 2 + ((z - b.z) * 1.3) ** 2 < b.r * b.r));
    const cells = [];
    for (let x = -reach; x <= reach; x += 1) {
      for (let y = 0; y <= reach; y += 1) {
        for (let z = -reach; z <= reach; z += 1) {
          if (!filled(x, y, z)) continue;
          // Leave out cubes buried inside the cloud.
          if (filled(x + 1, y, z) && filled(x - 1, y, z) && filled(x, y + 1, z)
            && filled(x, y - 1, z) && filled(x, y, z + 1) && filled(x, y, z - 1)) continue;
          cells.push({ x: x * CELL, y: y * CELL, z: z * CELL, color: y === 0 ? '#cbcbf0' : '#f4f6fb' });
        }
      }
    }
    return instances(cloudShape, cloudPaint, cells);
  }

  const SKY_WIDTH = 190;
  const clouds = [
    [-52, 21, -92, 7], [-30, 37, -96, 5], [-8, 27, -110, 5], [14, 39, -92, 7], [38, 31, -96, 8],
    [58, 19, -100, 6], [-74, 35, -104, 7], [80, 37, -104, 6], [24, 20, -118, 4], [-22, 18, -118, 4],
  ].slice(0, mobile.matches ? 7 : 10).map(([x, y, z, wide]) => {
    const cloud = makeCloud(wide);
    cloud.frustumCulled = false;
    cloud.position.set(x, y, z);
    cloud.userData = { x, speed: 0.22 + wide * 0.035 };
    world.add(cloud);
    return cloud;
  });

  /* ---------- icons ---------- */
  // Drawn by a second camera set up so one unit is one CSS pixel, which keeps
  // each model exactly over its link however the page is laid out.
  const stage = new Scene();
  const lens = new PerspectiveCamera(30, 1, 10, 6000);
  stage.add(new HemisphereLight('#ffffff', '#b9c6da', 2.3));
  const lamp = new DirectionalLight('#fff6e0', 1.9);
  lamp.position.set(-0.6, 0.9, 1);
  stage.add(lamp);

  const pixelBox = new BoxGeometry(1, 1, 1);
  const models = [...document.querySelectorAll('.desk-icon')].map((link, index) => {
    const art = link.querySelector('.px-icon');
    // desktop.js has already drawn the icon as an SVG of 1x1 rects.
    const pixels = [...art.querySelectorAll('rect')].map((rect) => {
      const color = rect.getAttribute('fill');
      const outline = color === '#1b1b1f';
      return {
        x: Number(rect.getAttribute('x')) - 7.5,
        y: 7.5 - Number(rect.getAttribute('y')),
        z: 0,
        sz: outline ? 4 : 3.3,
        color: outline ? '#33333d' : color,
      };
    });
    const body = instances(pixelBox, matte, pixels);
    body.frustumCulled = false;
    const holder = new Group();
    holder.add(body);
    stage.add(holder);
    const model = { link, art, holder, index, lift: 0, turn: 0, hot: false };
    link.addEventListener('pointerenter', (e) => { model.hot = e.pointerType !== 'touch'; wake(); });
    link.addEventListener('pointerleave', () => { model.hot = false; wake(); });
    link.addEventListener('focus', () => { model.focused = link.matches(':focus-visible'); wake(); });
    link.addEventListener('blur', () => { model.focused = false; wake(); });
    return model;
  });

  // On phones the icons scroll with the page. Drawing them on a canvas inside
  // the scrolling area keeps them locked to their labels.
  const iconNav = document.querySelector('.desk-icons');
  const sheet = document.createElement('canvas');
  sheet.className = 'icon-sheet';
  sheet.setAttribute('aria-hidden', 'true');
  const sheetPaint = sheet.getContext('2d');

  /* ---------- size ---------- */
  let width = 0;
  let height = 0;
  let quality = 1;
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile.matches ? 1.5 : 2) * quality);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    lens.aspect = width / height;
    lens.position.z = height / 2 / Math.tan((lens.fov * Math.PI) / 360);
    lens.updateProjectionMatrix();
    if (mobile.matches) iconNav.append(sheet);
    else sheet.remove();
    wake();
  }

  /* ---------- motion ---------- */
  const pointer = { x: 0, y: 0 };
  const view = { x: 0, y: 0 };
  let lastActive = 0;
  let frame = 0;
  let lastTime = 0;
  let lastDrawn = 0;
  let clock = 0;
  let slowFrames = 0;
  let stopped = false;

  function wake() {
    lastActive = performance.now();
    if (!frame && !stopped && !document.hidden) frame = requestAnimationFrame(tick);
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'touch') {
      pointer.x = (event.clientX / width) * 2 - 1;
      pointer.y = (event.clientY / height) * 2 - 1;
    }
    wake();
  }, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', wake);
  reduced.addEventListener('change', wake);
  mobile.addEventListener('change', resize);

  function placeIcons(step, still) {
    const origin = mobile.matches ? iconNav.getBoundingClientRect() : { left: 0, top: 0 };
    const boxes = models.map((m) => m.art.getBoundingClientRect());
    models.forEach((model, i) => {
      const { holder, link } = model;
      const box = boxes[i];
      const active = model.hot || model.focused || link.classList.contains('is-dragging');
      model.lift += ((active ? 1 : 0) - model.lift) * (still ? 1 : 1 - Math.exp(-step * 10));
      const sway = still ? 0 : Math.sin(clock * 0.9 + model.index * 1.3);
      const bob = still ? 0 : Math.sin(clock * 1.3 + model.index * 1.9) * 2;
      const size = (box.width / 16) * (1 + model.lift * 0.16);
      holder.scale.setScalar(size);
      holder.position.set(
        box.left - origin.left + box.width / 2 - width / 2,
        height / 2 - (box.top - origin.top + box.height / 2) + bob + model.lift * 5,
        0,
      );
      holder.rotation.set(
        0.16 + view.y * 0.12 - model.lift * 0.05,
        -0.42 + sway * 0.13 + view.x * 0.22 + model.lift * 0.75,
        0,
      );
    });
  }

  // A dragged window leans into the direction it is moving, then settles flat
  // so its text is sharp again.
  const leaning = new Map();
  function leanWindows(step, still) {
    const held = document.querySelector('.win.is-dragging');
    if (held && !still && !leaning.has(held)) {
      leaning.set(held, { left: held.offsetLeft, top: held.offsetTop, x: 0, y: 0 });
    }
    leaning.forEach((lean, win) => {
      const left = win.offsetLeft;
      const top = win.offsetTop;
      const limit = (n) => Math.max(-9, Math.min(9, n));
      const speed = Math.max(step, 0.008) * 130;
      const ease = 1 - Math.exp(-step * 9);
      lean.y += ((win === held ? limit((left - lean.left) / speed) : 0) - lean.y) * ease;
      lean.x += ((win === held ? limit((lean.top - top) / speed) : 0) - lean.x) * ease;
      lean.left = left;
      lean.top = top;
      if (still || (win !== held && Math.hypot(lean.x, lean.y) < 0.05)) {
        win.style.transform = '';
        leaning.delete(win);
      } else {
        win.style.transform = `perspective(1100px) rotateX(${lean.x.toFixed(2)}deg) rotateY(${lean.y.toFixed(2)}deg)`;
      }
    });
  }

  function draw() {
    camera.position.set(view.x * 2.4, 8.5 - view.y * 0.9, 24);
    camera.rotation.set(0.085 - view.y * 0.012, -view.x * 0.03, 0);
    renderer.clear();
    if (mobile.matches) {
      renderer.render(stage, lens);
      const w = Math.round(iconNav.clientWidth);
      const h = Math.min(height, Math.round(iconNav.clientHeight));
      const ratio = renderer.getPixelRatio();
      if (sheet.width !== Math.round(w * ratio) || sheet.height !== Math.round(h * ratio)) {
        sheet.width = Math.round(w * ratio);
        sheet.height = Math.round(h * ratio);
        sheet.style.width = `${w}px`;
        sheet.style.height = `${h}px`;
      }
      sheetPaint.clearRect(0, 0, sheet.width, sheet.height);
      sheetPaint.drawImage(canvas, 0, 0);
      renderer.clear();
      renderer.render(world, camera);
    } else {
      renderer.render(world, camera);
      renderer.clearDepth();
      renderer.render(stage, lens);
    }
  }

  function tick(now) {
    frame = 0;
    if (stopped || document.hidden) {
      lastTime = 0;
      return;
    }
    const still = reduced.matches;
    const gap = lastTime ? now - lastTime : 16;
    lastTime = now;
    // With motion off, draw once per change instead of running a loop.
    if (!still) frame = requestAnimationFrame(tick);

    // If the device can't keep up, draw fewer pixels.
    if (!still && gap < 250) {
      slowFrames = Math.max(0, slowFrames + (gap > 30 ? 1 : -1));
      if (slowFrames > 45 && quality > 0.5) {
        quality -= 0.25;
        slowFrames = 0;
        resize();
      }
    }

    // Drifting clouds don't need 60 frames a second.
    const idle = now - lastActive > 1500;
    if (!still && idle && now - lastDrawn < 30) return;
    const step = Math.min(0.1, lastDrawn ? (now - lastDrawn) / 1000 : 0.016);
    lastDrawn = now;

    if (still) {
      view.x = 0;
      view.y = 0;
    } else {
      clock += step;
      const ease = 1 - Math.exp(-step * 4);
      view.x += (pointer.x - view.x) * ease;
      view.y += (pointer.y - view.y) * ease;
      clouds.forEach((cloud) => {
        const { x, speed } = cloud.userData;
        cloud.position.x = ((x + clock * speed + SKY_WIDTH / 2) % SKY_WIDTH) - SKY_WIDTH / 2;
      });
    }
    leanWindows(step, still);
    if (document.querySelector('.win.is-max:not([hidden])')) return;
    placeIcons(step, still);
    draw();
  }

  /* ---------- start ---------- */
  canvas.addEventListener('webglcontextlost', () => {
    stopped = true;
    document.body.classList.remove('is-3d');
    leaning.forEach((lean, win) => { win.style.transform = ''; });
  });

  document.body.prepend(canvas);
  resize();
  placeIcons(0.016, true);
  draw();
  document.body.classList.add('is-3d');
}
