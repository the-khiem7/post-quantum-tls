// Scene world "Lockbox" for slides 31 and 32 (round 3: copy of world/lockbox.mjs with the box as a parameter; lives in slide 31 so no shared file changes). Same slabs and bridge as the shared
// Link world (world.mjs, LINK), fitted to this slide's plate, plus the positions of the lockbox, the private key and the
// secret, so slide 32 starts at the framing where slide 31 ends.
// A KEM in TLS 1.3: the client makes the key pair (its public key is the open lockbox), the server encapsulates.
import { K, PAL, LINK, setLook, fitRect } from "../world.mjs";


const Z = 16;                                  // top of a slab
// Client and server stand on one screen row (x + y equal at their centres); the deck between them runs on the diagonal.
const CL = { x: 0, y: 0, w: 260, d: 260, h: 16 }, SV = { x: 500, y: -500, w: 260, d: 260, h: 16 };
export const P = {
  laptop: [70, 60, Z],
  box: [150, 185, Z],                          // lockbox on the client slab
  key: [40, 205, Z],                           // private key, rests on the client slab
  keyAt: [100, 195, Z],                        // where the key goes to open the box
  bridgeA: [230, 30, 48], bridgeB: [530, -270, 48],
  server: [650, -430, Z],
  drop: [640, -290, Z],                        // where the box rests on the server slab
  serverSecret: [700, -300, 100],              // the server keeps its copy of the secret
  clientSecret: [150, 185, 150],
};
export const CAM_SCALE = 1.32;

/** Deck of width 44 on the diagonal between two ground points (a prism over an oriented rectangle). */
function deck(id, a, b, z, h, hw = 22) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
  // winding x+ then y+: basis (u, n) with u x n > 0 (u = (1,-1)/sqrt2 needs n = (1,1)/sqrt2)
  const nn = u[0] * n[1] - u[1] * n[0] > 0 ? n : [-n[0], -n[1]];
  const pt = (p, s) => [p[0] + nn[0] * hw * s, p[1] + nn[1] * hw * s];
  return K.prism([pt(a, -1), pt(b, -1), pt(b, 1), pt(a, 1)], { id, z, h, edge: PAL.ink, top: PAL.classicalSoft, sw: 2.5 });
}

export function lockboxWorld(p, BOX, pad = { l: 40, r: 40, t: 150, b: 50 }, camFocus = [BOX.w / 2, BOX.h * 0.5], camScale = CAM_SCALE) {
  setLook();
  const corners = [[CL.x, CL.y, 0], [CL.x + CL.w, CL.y + CL.d, 0], [CL.x, CL.y + CL.d, 0], [SV.x + SV.w, SV.y, 0], [SV.x, SV.y + SV.d, 0], [SV.x + SV.w, SV.y + SV.d, 0], [SV.x + SV.w, SV.y, 170], [CL.x, CL.y, 170]];
  const view = fitRect(corners, BOX, pad);
  const g = {
    client: K.slab({ id: `${p}-client`, ...CL, edge: PAL.ink, top: PAL.slab }),
    clientBb: K.billboard({ id: `${p}-client-bb`, x: P.laptop[0], y: P.laptop[1], z: Z, icon: "laptop", size: LINK.size }),
    clientT: K.label({ id: `${p}-client-t`, x: P.laptop[0], y: P.laptop[1], z: Z, dy: -LINK.size - 28, text: "client", anchor: "middle" }),
    server: K.slab({ id: `${p}-server`, ...SV, edge: PAL.ink, top: PAL.slab }),
    serverBb: K.billboard({ id: `${p}-server-bb`, x: P.server[0], y: P.server[1], z: Z, icon: "server", size: LINK.size }),
    serverT: K.label({ id: `${p}-server-t`, x: P.server[0], y: P.server[1], z: Z, dy: -LINK.size - 28, text: "server", anchor: "middle" }),
    bridge: deck(`${p}-bridge`, [230, 30], [530, -270], Z, 10),
  };
  const cam = K.camTo([P.box[0], P.box[1], 50], camFocus, camScale);
  return { view, g, cam, P, BOX };
}export { K, PAL };
export const secretDefs = (p) => `<defs><radialGradient id="${p}-orb" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${PAL.pqSoft}"/><stop offset="0.4" stop-color="${K.mix(PAL.pq, PAL.bg, 0.25)}"/><stop offset="1" stop-color="${PAL.pq}"/></radialGradient></defs>`;
/** The shared secret: a teal sphere at a world point (move it with GSAP x and y). */
export const secret = (id, [x, y, z], r = 20) => { const [sx, sy] = K.iso(x, y, z); return `<g id="${id}"><circle cx="${sx}" cy="${sy}" r="${r}" fill="url(#${id.split("-")[0]}-orb)" stroke="${PAL.ink}" stroke-width="3"/></g>`; };
