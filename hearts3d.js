/* hearts3d.js — 3D-сцена на Three.js: глянцеві об'ємні сердечка, кільця й перлини навколо сторінки.
   Підключати так:  <script type="module" src="hearts3d.js"></script>  */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => reduce.matches || document.body.classList.contains('calm-album');
const mobile = innerWidth < 680;

// --- сцена, камера, рендер ---
const canvas = document.createElement('canvas');
canvas.className = 'fx-3d'; canvas.setAttribute('aria-hidden', 'true');
document.body.prepend(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
camera.position.z = 14;
// студійне освітлення → гарні відблиски на глянці
const pmrem = new THREE.PMREMGenerator(renderer);
// маленька «студія» зі світлових панелей — з неї беруться відблиски
const studio = new THREE.Scene();
studio.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#3a2328', side: THREE.BackSide })));
for (const [x, y, z, w, h, c] of [[0, 8, 4, 12, 4, '#fff4ec'], [-9, 2, 2, 3, 8, '#ffd0d8'], [9, 0, 3, 3, 8, '#ffe2c8'], [0, -6, 6, 10, 2, '#ffb3c1']]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
}
scene.environment = pmrem.fromScene(studio, .04).texture;
const key = new THREE.DirectionalLight('#ffe6dc', 1.6); key.position.set(4, 6, 8); scene.add(key);
scene.add(new THREE.AmbientLight('#ffd9d9', .4));

// --- форма серця, витиснута в 3D з фаскою ---
const s = new THREE.Shape();
s.moveTo(0, -1.1);
s.bezierCurveTo(-.4, -.7, -1.4, -.2, -1.4, .45);
s.bezierCurveTo(-1.4, 1.1, -.85, 1.35, -.5, 1.35);
s.bezierCurveTo(-.2, 1.35, 0, 1.1, 0, .85);
s.bezierCurveTo(0, 1.1, .2, 1.35, .5, 1.35);
s.bezierCurveTo(.85, 1.35, 1.4, 1.1, 1.4, .45);
s.bezierCurveTo(1.4, -.2, .4, -.7, 0, -1.1);
const heartGeo = new THREE.ExtrudeGeometry(s, { depth: .45, bevelEnabled: true, bevelThickness: .32, bevelSize: .3, bevelSegments: mobile ? 6 : 10, curveSegments: mobile ? 18 : 32 });
heartGeo.center();

// --- матеріали: лак, скло, перламутр, золото ---
const mats = {
  wine:  new THREE.MeshPhysicalMaterial({ color: '#9e1f3f', roughness: .18, clearcoat: 1, clearcoatRoughness: .08, sheen: .4, sheenColor: '#ff9db0' }),
  rose:  new THREE.MeshPhysicalMaterial({ color: '#e98aa0', roughness: .25, clearcoat: 1, clearcoatRoughness: .1, iridescence: .35 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#ffc9d3', roughness: .05, transmission: .9, thickness: 1.2, ior: 1.45, clearcoat: 1, attenuationColor: '#ff6f8f', attenuationDistance: 2.5 }),
  pearl: new THREE.MeshPhysicalMaterial({ color: '#fff3ec', roughness: .22, clearcoat: 1, iridescence: .8, iridescenceIOR: 1.6, sheen: 1, sheenColor: '#ffd6e0' }),
  gold:  new THREE.MeshPhysicalMaterial({ color: '#e2b46b', metalness: 1, roughness: .22 })
};

// --- об'єкти ---
const objs = [];
function add(mesh, x, y, z, scale, depth) {
  mesh.position.set(x, y, z); mesh.scale.setScalar(scale);
  mesh.rotation.set(Math.random() * .6 - .3, Math.random() * 6.28, Math.random() * .6 - .3);
  mesh.userData = { base: new THREE.Vector3(x, y, z), spin: (Math.random() * .4 + .2) * (Math.random() < .5 ? -1 : 1),
                    bob: Math.random() * 6.28, depth, pop: 0 };
  scene.add(mesh); objs.push(mesh); return mesh;
}
const layout = mobile
  ? [[-2.3, 3.9, 1, .4, 'wine'], [2.4, 1.4, 0, .34, 'glass'], [-2.55, -1.6, -1, .34, 'rose'], [2.3, -3.9, 1, .38, 'wine'], [2.2, 5.8, -4, .3, 'pearl'], [-2.4, -6, -3, .3, 'glass']]
  : [[-8.7, 3.4, 0, .75, 'wine'], [8.9, 2.4, -1, .62, 'glass'], [-10.6, -3.6, -2, .6, 'rose'], [8.5, -3.9, 1, .68, 'wine'],
     [-5, 7.3, -6, .5, 'pearl'], [5.5, -7.6, -5, .45, 'glass'], [12.8, 6.3, -8, .6, 'rose'], [-13.2, .5, -7, .55, 'glass']];
for (const [x, y, z, sc, m] of layout) add(new THREE.Mesh(heartGeo, mats[m]), x, y, z, sc, 1 + (-z) * .15);

// золоті кільця (як обручки) і перлинки
const ring = new THREE.TorusGeometry(.7, .14, 24, 64);
add(new THREE.Mesh(ring, mats.gold), mobile ? 1.6 : 5, mobile ? 4.9 : 5.4, -3, mobile ? .32 : .8, 1.4);
const ring2 = add(new THREE.Mesh(ring, mats.gold), mobile ? 1.95 : 5.5, mobile ? 4.6 : 4.9, -3.2, mobile ? .32 : .8, 1.4);
ring2.rotation.x = 1.2;
const pearlGeo = new THREE.SphereGeometry(.3, 32, 32);
for (let i = 0; i < (mobile ? 4 : 12); i++)
  add(new THREE.Mesh(pearlGeo, mats.pearl), (Math.random() < .5 ? -1 : 1) * (mobile ? 2.25 + Math.random() * .4 : 8.5 + Math.random() * 4.5), (Math.random() - .5) * 15, -2 - Math.random() * 6, (mobile ? .25 : .4) + Math.random() * .5, 1.5);

// --- керування: курсор/палець, нахил телефона, прокрутка ---
const look = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { look.tx = e.clientX / innerWidth - .5; look.ty = e.clientY / innerHeight - .5; }, { passive: true });
addEventListener('deviceorientation', e => {
  if (e.gamma == null) return;
  look.tx = Math.max(-.5, Math.min(.5, e.gamma / 60)); look.ty = Math.max(-.5, Math.min(.5, (e.beta - 45) / 60));
});
// натиснув на сердечко — воно підстрибує і крутиться
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
addEventListener('pointerdown', e => {
  v2.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(v2, camera);
  const hit = ray.intersectObjects(objs)[0];
  if (hit) { hit.object.userData.pop = 1; window.albumBurst?.(e.clientX, e.clientY, 18); }
});

// --- «вибух» сердечок, коли відкривається альбом або отримано листівку ---
let excite = 0;
window.albums3dExcite = () => (excite = 1);
const album = document.querySelector('#albumContent'), popup = document.querySelector('#popup');
new MutationObserver(() => { if (!album.hidden) excite = 1; }).observe(album, { attributes: true, attributeFilter: ['hidden'] });
new MutationObserver(() => { if (popup.open) excite = 1; }).observe(popup, { attributes: true, attributeFilter: ['open'] });

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  if (document.hidden) return;
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  const still = calm();
  canvas.style.opacity = still ? .55 : 1;
  look.x += (look.tx - look.x) * .05; look.y += (look.ty - look.y) * .05;
  camera.position.x = look.x * 1.4; camera.position.y = -look.y * 1;
  camera.lookAt(0, 0, 0);
  const scroll = scrollY / innerHeight;
  excite *= .965;
  for (const o of objs) {
    const u = o.userData;
    if (!still) {
      o.rotation.y += dt * u.spin * (1 + excite * 6 + u.pop * 10);
      o.rotation.x = Math.sin(t * .5 + u.bob) * .25;
    }
    u.pop *= .94;
    const swell = 1 + excite * .25 + u.pop * .35;
    o.position.x = u.base.x * (1 + excite * .15);
    const span = mobile ? 15 : 18;               // при прокрутці об'єкти «пролітають» і повертаються знизу
    let y = u.base.y + scroll * 2.2 * u.depth;
    y = ((y + span / 2) % span + span) % span - span / 2;
    o.position.y = y + (still ? 0 : Math.sin(t * .8 + u.bob) * .35) + u.pop * .8;
    o.position.z = u.base.z + excite;
    o.scale.setScalar((o.userData.s0 ??= o.scale.x) * swell);
  }
  renderer.render(scene, camera);
});
