/* Scène 3D : pêcheur bozo dans sa pirogue au coucher du soleil.
   Qualité adaptative : appareil, taille d'écran et fluidité mesurée. */
(function () {
  'use strict';
  var hero = document.getElementById('hero'), cv = document.getElementById('gl');
  if (!hero || !cv || !window.THREE) { hero && hero.classList.add('nogl'); return; }

  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var coarse = matchMedia('(pointer:coarse)').matches;
  var low = coarse || Math.min(screen.width, screen.height) < 700 || (navigator.hardwareConcurrency || 4) <= 4;
  var pr = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);

  var R;
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: pr < 2, powerPreference: 'high-performance' }); }
  catch (e) { hero.classList.add('nogl'); return; }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); hero.classList.add('nogl'); });
  R.setPixelRatio(pr);
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.outputEncoding = THREE.sRGBEncoding;

  var S = new THREE.Scene(), C = new THREE.PerspectiveCamera(48, 1, .1, 800);
  S.fog = new THREE.Fog(0xe9a266, 60, 320);
  var sd = new THREE.Vector3(.32, .07, -1).normalize();

  var skyF = 'vec3 sky(float h,vec3 d,vec3 sd){vec3 hor=vec3(1.,.62,.32),mid=vec3(.55,.62,.72),top=vec3(.09,.25,.45);vec3 c=mix(hor,mid,smoothstep(0.,.12,h));c=mix(c,top,smoothstep(.1,.7,h));float s=max(dot(d,sd),0.);return c+vec3(1.,.8,.5)*pow(s,260.)*3.5+vec3(1.,.55,.25)*pow(s,8.)*.6;}';
  S.add(new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { sd: { value: sd } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 sd;' + skyF + 'void main(){gl_FragColor=vec4(sky(clamp(p.y,0.,1.),p,sd),1.);}'
  })));

  var wU = { t: { value: 0 }, sd: { value: sd } };
  var hf = 'uniform float t;float h(vec2 p){return .09*sin(p.x*.9+t*1.1)+.06*sin(p.y*1.3-t*.9+p.x*.4)+.03*sin((p.x+p.y)*1.9+t*1.5);}';
  var seg = low ? 100 : 240;
  var wg = new THREE.PlaneGeometry(640, 640, seg, seg); wg.rotateX(-Math.PI / 2);
  S.add(new THREE.Mesh(wg, new THREE.ShaderMaterial({
    uniforms: wU,
    vertexShader: hf + 'varying vec3 w;void main(){vec3 q=position;q.y=h(q.xz);w=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: 'precision highp float;' + hf + skyF + 'varying vec3 w;uniform vec3 sd;float H(vec2 p){return h(p)+.012*sin(p.x*6.+t*2.1)*sin(p.y*5.-t*1.7)+.008*sin((p.x-p.y)*9.+t*2.6);}void main(){vec2 p=w.xz;float e=.08;vec3 N=normalize(vec3(H(p-vec2(e,0.))-H(p+vec2(e,0.)),2.*e,H(p-vec2(0.,e))-H(p+vec2(0.,e))));vec3 V=normalize(cameraPosition-w);float fr=pow(1.-max(dot(N,V),0.),3.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=sky(clamp(R.y,0.,1.),R,sd);vec3 c=mix(vec3(.08,.15,.14),vec3(.2,.3,.25),.4+.3*N.x);c=mix(c,sk,.12+.88*fr);float d=length(cameraPosition.xz-w.xz);c=mix(c,vec3(.95,.6,.34),smoothstep(70.,320.,d));gl_FragColor=vec4(c,1.);}'
  })));

  var sun = new THREE.DirectionalLight(0xffb06e, 2.4); sun.position.copy(sd).multiplyScalar(60); S.add(sun);
  var fill = new THREE.DirectionalLight(0x7fa0c0, .55); fill.position.set(-3, 4, 12); S.add(fill);
  S.add(new THREE.HemisphereLight(0x8fb0d0, 0x2a2a1e, .55));

  function mt(c, r) { return new THREE.MeshStandardMaterial({ color: c, roughness: r }); }
  function V3(x, y, z) { return new THREE.Vector3(x, y, z); }
  function limb(a, b, r, m) {
    var d = b.clone().sub(a), l = d.length(), k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 10), m);
    k.position.copy(a).add(b).multiplyScalar(.5);
    k.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return k;
  }

  function boat() {
    var g = new THREE.Group(), L = 3.8, W = .55, D = .42, nu = low ? 48 : 70, nv = low ? 12 : 16, pos = [], idx = [], i, j;
    for (i = 0; i <= nu; i++) {
      var u = i / nu * 2 - 1, tp = Math.pow(1 - u * u, .4), rise = .55 * Math.pow(Math.abs(u), 3.2);
      for (j = 0; j <= nv; j++) { var v = j / nv * Math.PI; pos.push(u * L, -D * Math.sin(v) * tp + rise, W * Math.cos(v) * tp); }
    }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    var ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals();
    g.add(new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: 0x4a2f1b, roughness: .88, side: THREE.DoubleSide })));
    var f = new THREE.Group(), sk = mt(0x3a2214, .6), cl = mt(0x1f6fa8, .9), pn = mt(0xd8cdb4, .95), st = mt(0xc9a25c, .9);
    f.add(limb(V3(0, .05, .1), V3(0, .85, .1), .065, pn), limb(V3(0, .05, -.1), V3(0, .85, -.1), .065, pn));
    var tr = new THREE.Mesh(new THREE.CylinderGeometry(.17, .24, .78, 16), cl); tr.position.y = 1.15; f.add(tr);
    var hd = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), sk); hd.position.y = 1.66; f.add(hd);
    var hat = new THREE.Mesh(new THREE.ConeGeometry(.4, .3, 28), st); hat.position.y = 1.88; f.add(hat);
    f.add(limb(V3(0, 1.45, .19), V3(.43, 1.0, .36), .05, sk), limb(V3(0, 1.45, -.19), V3(.44, 1.45, .36), .05, sk));
    f.add(limb(V3(.55, -1.2, .36), V3(.33, 3.1, .36), .032, mt(0x6b4a2a, .8)));
    f.position.set(-1.6, -.3, 0); g.add(f);
    return g;
  }
  var b1 = boat(); b1.position.set(-1, .25, 0); S.add(b1);
  var b2 = boat(); b2.scale.setScalar(.45); b2.position.set(-26, .12, -48); b2.rotation.y = .12; S.add(b2);

  var shore = new THREE.Mesh(new THREE.BoxGeometry(700, 3, 10), mt(0x2a2a1c, 1)); shore.position.set(0, .6, -150); S.add(shore);
  var tk = mt(0x2a1d12, 1), cn = mt(0x33351f, 1), nt = low ? 12 : 22, sp = 420 / nt;
  for (var k = 0; k < nt; k++) {
    var x = -210 + k * sp + Math.sin(k * 7) * 6, hh = 5 + Math.abs(Math.sin(k * 3.1)) * 5;
    var t1 = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, hh, 6), tk); t1.position.set(x, hh / 2, -148);
    var cp = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), cn); cp.scale.set(5.5, 1.4, 3.4); cp.position.set(x, hh + .6, -148);
    S.add(t1, cp);
  }

  /* Cadrage selon l'écran : le bateau doit toujours tenir dans la largeur. */
  var mx = 0, my = 0, dist = 10, portrait = false, on = true, visible = true;
  function size() {
    var w = hero.clientWidth, h = hero.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false);
    var a = w / h; portrait = a < .85;
    C.aspect = a; C.fov = portrait ? 55 : 48; C.updateProjectionMatrix();
    var t = Math.tan(C.fov * Math.PI / 360);
    dist = Math.min(22, Math.max(10, 9.2 / (2 * t * a)));
  }
  size();
  if (window.ResizeObserver) new ResizeObserver(size).observe(hero); else addEventListener('resize', size);

  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { on = e[0].isIntersecting; }).observe(hero);
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; });

  /* Qualité adaptative : si l'appareil peine, on baisse la résolution. */
  var last = 0, acc = 0, n = 0;
  function adapt(dt) {
    acc += dt; n++;
    if (n < 90) return;
    if (acc / n > 32 && pr > .8) { pr = Math.max(.8, pr * .8); R.setPixelRatio(pr); size(); }
    acc = 0; n = 0;
  }

  function frame(ms) {
    requestAnimationFrame(frame);
    var dt = ms - last; last = ms;
    if (!on || !visible) return;
    if (dt < 250) adapt(dt);
    var t = ms / 1000 * (reduce ? .15 : 1);
    wU.t.value = t;
    b1.position.y = .25 + Math.sin(t * 1.1) * .035; b1.rotation.x = Math.sin(t * .8) * .018; b1.rotation.z = Math.sin(t * 1.1 + 1) * .012; b1.position.x = -1 + Math.sin(t * .12) * .6;
    b2.position.y = .12 + Math.sin(t * 1.3 + 2) * .02;
    var sy = Math.min(scrollY, innerHeight) / innerHeight;
    var drift = Math.sin(t * .15) * .7;
    C.position.set(mx * 1.6 + drift, 1.7 + sy * 1.4 - my * .3, dist - sy * 2);
    C.lookAt(0, (portrait ? -.9 : 2.3) + sy * .4, 0);
    R.render(S, C);
  }
  requestAnimationFrame(frame);
})();
