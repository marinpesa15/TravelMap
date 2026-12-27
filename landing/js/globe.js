// The globe from the launch film, reworked for any canvas size and for countries that light up.
import * as THREE from '../vendor/three.js?v=1';
import { clamp } from './motion.js?v=1';
const D = Math.PI / 180, FOV = 30;
const vec = (lng, lat, r = 1) => new THREE.Vector3(r * Math.cos(lat * D) * Math.sin(lng * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.cos(lng * D));

export function makeGlobe(canvas, world, lights, small) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setClearColor(0, 0);
  const W = Math.min(small ? 4096 : 6144, R.capabilities.maxTextureSize), H = W / 2, q = W / 8192;
  const paint = (w, bg) => { const c = document.createElement('canvas'); c.width = w; c.height = w / 2; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, w / 2); return g; };
  const trace = (g, f) => { const w = g.canvas.width; g.beginPath(); for (const r of f.g) { r.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x + 180) / 360 * w, (90 - y) / 360 * w)); g.closePath(); } };
  const tex = g => { const t = new THREE.CanvasTexture(g.canvas); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t; };
  const land = paint(W, '#0f1324'); land.fillStyle = '#1e2139'; land.strokeStyle = '#3d436b'; land.lineWidth = 2.4 * q; land.lineJoin = 'round';
  for (const f of world) { trace(land, f); land.fill('evenodd'); land.stroke(); }
  const glow = paint(W / 2, '#000'); glow.globalCompositeOperation = 'lighter';
  for (const [x, y, p] of lights) { const s = (1.3 + Math.log10(p / 20 + 1) * 2.2) * q / 2; glow.fillStyle = `rgba(255,205,120,${clamp(.22 + Math.log10(p / 30 + 1) * .3)})`; glow.beginPath(); glow.ellipse((x + 180) / 720 * W, (90 - y) / 360 * H, s / Math.max(.3, Math.cos(y * D)), s, 0, 0, 7); glow.fill(); }
  // Visited countries: red channel is done, green channel is the one lighting up right now
  const been = paint(2048, '#000'), beenTex = tex(been); let codes = [];
  const U = { map: { value: tex(land) }, li: { value: tex(glow) }, been: { value: beenTex }, k: { value: 1 } };

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, .01, 100);
  const vs = 'varying vec2 u_;varying vec3 n_;varying vec3 p_;void main(){u_=uv;n_=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);p_=p.xyz;gl_Position=projectionMatrix*p;}';
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, small ? 96 : 160, small ? 64 : 96), new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, transparent: true, fragmentShader: `
    uniform sampler2D map,li,been;uniform float k;varying vec2 u_;varying vec3 n_;varying vec3 p_;
    void main(){vec3 n=normalize(n_),v=normalize(-p_),l=normalize(vec3(-.55,.62,.62));vec3 b=texture2D(map,u_).rgb;float land=smoothstep(.1,.115,b.r);
      vec2 w=texture2D(been,u_).rg;float on=max(w.r,w.g*k);b=mix(b,vec3(.6,.44,.07),on*land*.8);
      float d=dot(n,l),f=pow(1.-max(dot(n,v),0.),3.);
      vec3 c=b*(.55+1.75*smoothstep(-.35,1.,d));c+=land*vec3(.05,.055,.12)*smoothstep(0.,1.,d);
      c+=(1.-land)*vec3(.25,.3,.6)*pow(max(dot(reflect(-l,n),v),0.),18.)*.25;
      c+=w.g*land*vec3(.9,.7,.2)*k*(1.-k)*2.4;
      c+=texture2D(li,u_).rgb*vec3(1.,.86,.62)*.85*(1.-on*.5);
      c+=mix(vec3(.39,.4,.95),vec3(.18,.72,.68),smoothstep(-.6,.7,-n.x+n.y*.2))*f*1.05;
      gl_FragColor=vec4(c,1.);}` }));
  ball.rotation.y = -Math.PI / 2; scene.add(ball);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.16, 96, 64), new THREE.ShaderMaterial({ vertexShader: vs, transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: `
    varying vec3 n_;varying vec3 p_;void main(){float c=max(dot(-normalize(n_),normalize(-p_)),0.);float a=pow(smoothstep(0.,.52,c),2.6);
      vec3 k=mix(vec3(.36,.38,.98),vec3(.16,.7,.7),smoothstep(-.5,.6,n_.x));gl_FragColor=vec4(k*a*.62,a);}` })));

  let w = 1, hh = 1, F = 1; const arcs = [];
  return {
    size(width, height) { w = width; hh = height; F = hh / 2 / Math.tan(FOV / 2 * D); R.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75)); R.setSize(w, hh, false); cam.aspect = w / hh; },
    /** Looks at lng/lat with the globe drawn as a circle of radius r around cx, cy. */
    view(lng, lat, r, cx, cy, tilt) {
      cam.position.copy(vec(lng, lat)).multiplyScalar(Math.hypot(1, F / r)); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); cam.rotateZ(tilt);
      cam.setViewOffset(w, hh, w / 2 - cx, hh / 2 - cy, w, hh); cam.updateMatrixWorld();
    },
    /** Screen position of a point, vis is 0 on the far side. */
    project(p) {
      const v = p.isVector3 ? p : vec(...p), s = v.clone().project(cam), n = v.clone().normalize();
      return { x: (s.x + 1) * w / 2, y: (1 - s.y) * hh / 2, vis: v.length() > 1.02 ? 1 : clamp((n.dot(cam.position.clone().sub(n).normalize()) - .02) * 12) };
    },
    /** A flight between two points. at(k) is the position on the way, k runs from 0 to 1. */
    arc(a, b) {
      const A = vec(...a), B = vec(...b), th = Math.max(.001, A.angleTo(B)), high = .5 * th / Math.PI + .012;
      const at = k => A.clone().multiplyScalar(Math.sin((1 - k) * th)).add(B.clone().multiplyScalar(Math.sin(k * th))).divideScalar(Math.sin(th) || 1).normalize().multiplyScalar(1.002 + high * 4 * k * (1 - k));
      const curve = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => at(i / 48))), u = { hd: { value: 0 }, op: { value: 1 } }, g = new THREE.Group();
      for (const [r, al] of [[.0042, 1], [.015, .16]]) g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, r, 6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: al < 1 ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { ...u, al: { value: al } },
        vertexShader: 'varying float k;void main(){k=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform float hd,op,al;varying float k;void main(){if(k>hd)discard;gl_FragColor=vec4(.98,.8,.08,mix(.28,1.,smoothstep(hd-.9,hd,k))*al*op);}' })));
      scene.add(g); const o = { at, u, drop() { scene.remove(g); g.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); arcs.splice(arcs.indexOf(o), 1); } }; arcs.push(o); return o;
    },
    arcs,
    /** Lights a country up, progress runs through U.k. Unknown codes (tiny states) are ignored. */
    fill(code) {
      const f = world.find(c => c.c === code); if (!f || codes.includes(code)) return;
      for (const [c, col] of [...codes.map(c => [c, '#f00']), [code, '#0f0']]) { trace(been, world.find(x => x.c === c)); been.fillStyle = col; been.fill('evenodd'); }
      codes.push(code); U.k.value = 0; beenTex.needsUpdate = true;
    },
    clear() { codes = []; been.fillStyle = '#000'; been.fillRect(0, 0, 2048, 1024); beenTex.needsUpdate = true; },
    U, render: () => R.render(scene, cam)
  };
}
