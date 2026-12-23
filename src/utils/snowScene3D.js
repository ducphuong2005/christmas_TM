import * as THREE from "three";
import CameraControls from "camera-controls";
import { Text as TroikaText } from "troika-three-text";

CameraControls.install({ THREE });

function applyWindShader(geo, mat, windTimeUniform, smallFlakeLiftUniform, windAmp, isSmallLift) {
  const count = geo.getAttribute("position").count;
  const scales = new Float32Array(count);
  const winds = new Float32Array(3 * count);
  for (let i = 0; i < count; i++) {
    scales[i] = 0.46 + 0.96 * Math.pow(Math.random(), 3);
    winds[3 * i] = 2 * Math.random() * Math.PI;
    winds[3 * i + 1] = 0.55 + 0.35 * Math.random();
    winds[3 * i + 2] = Math.random() < 0.4 ? windAmp * (0.6 + 0.4 * Math.random()) : 0;
  }
  geo.setAttribute("flakeScale", new THREE.BufferAttribute(scales, 1));
  geo.setAttribute("flakeWind", new THREE.BufferAttribute(winds, 3));

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = windTimeUniform;
    shader.uniforms.smallFlakeLift = smallFlakeLiftUniform;
    shader.vertexShader =
      "attribute float flakeScale;\nattribute vec3 flakeWind;\nuniform float windTime;\nuniform float smallFlakeLift;\nvarying float vSnowLift;\n" +
      shader.vertexShader
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           transformed.x += flakeWind.z * sin(windTime * flakeWind.y + flakeWind.x);`
        )
        .replace(
          "gl_PointSize = size;",
          `gl_PointSize = size * flakeScale;
           vSnowLift = smallFlakeLift * (1.0 - smoothstep(0.5, 0.85, flakeScale));`
        );
    shader.fragmentShader =
      "varying float vSnowLift;\n" +
      shader.fragmentShader.replace(
        "#include <tonemapping_fragment>",
        `#include <tonemapping_fragment>
         gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), vSnowLift);`
      );
  };
}

function createFloatingContent(scene, { messages, images }, width, camera, whiteFlakeTex) {
  const group = new THREE.Group();
  scene.add(group);

  const planeGeo = new THREE.PlaneGeometry(1, 1);
  const textMat = new THREE.MeshBasicMaterial({
    color: "#e4f6ff",
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  const cleanMsgs = (messages || []).filter((m) => typeof m === "string" && m.trim());
  const cleanImgs = (images || []).filter((u) => typeof u === "string" && u.trim());
  const assetCache = new Map();
  const mobileEdgeFade = { value: 0 };

  const wishPool = [];
  const photoPool = [];
  const sideItems = [];
  const camWorld = camera.matrixWorld.clone();
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  let activeDensity;
  let elapsed = 0;
  let disposed = false;
  const projVec = new THREE.Vector3();
  let nextGlintTime = 0;

  const driftingFlakes = [
    { across: -0.79, depth: 36, phase: 0.13, size: 0.074, spin: 0.12 },
    { across: 0.81, depth: 57, nearDepth: 13, phase: 0.276, size: 0.043, spin: -0.16, edgeSpinLift: 0.84 },
    { across: -0.35, depth: 46, nearDepth: 9, phase: 0.59, size: 0.05, spin: 0.14, edgeSpinLift: 0.22 },
    { across: 0.52, depth: 41, phase: 0.82, size: 0.083, spin: -0.1 },
    { across: 0.12, depth: 52, nearDepth: 16, phase: 0.43, size: 0.038, spin: 0.18, edgeSpinLift: 0.49 },
  ].map((cfg) => {
    const glintUniform = { value: 0 };
    const mat = new THREE.MeshBasicMaterial({
      map: whiteFlakeTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.silverGlint = glintUniform;
      shader.fragmentShader = ("uniform float silverGlint;\n" + shader.fragmentShader).replace(
        "#include <map_fragment>",
        `#include <map_fragment>
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(max(diffuseColor.g, diffuseColor.b)), 0.6);
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.91, 0.96, 1.0), silverGlint);`
      );
    };
    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.rotation.z = 2 * cfg.phase * Math.PI;
    group.add(mesh);
    return {
      ...cfg,
      node: mesh,
      silverGlint: glintUniform,
      glintStart: -Infinity,
      nearCorner: false,
      edgeOffset: 0,
      nearEdge: false,
      spinLift: 0,
    };
  });

  function makeWishMesh(str) {
    const t = new TroikaText();
    t.font = "/assets/fonts/Mali-Regular.ttf";
    t.fontSize = 1.5;
    t.letterSpacing = -0.1;
    t.anchorX = "center";
    t.anchorY = "middle";
    t.textAlign = "center";
    t.material = textMat;
    t.strokeColor = "#c9f1ff";
    t.strokeWidth = "1.3%";
    t.outlineColor = "#87c5ff";
    t.outlineWidth = "6%";
    t.outlineBlur = "34%";
    t.text = str
      .trim()
      .split(/\s+/u)
      .join(" ")
      .replace(/((?:\S+ ){7}\S+) /gu, "$1\n");
    return t;
  }

  function disposeAsset(asset) {
    for (const m of [asset.photo, asset.glow]) {
      m.map?.dispose();
      m.dispose();
    }
  }

  function attachPhoto(slot, idx) {
    const src = cleanImgs[idx % cleanImgs.length];
    if (!assetCache.has(src)) {
      const entry = {};
      entry.ready = Promise.resolve()
        .then(() => {
          const url = new URL(src, document.baseURI);
          const img = new Image();
          if (url.origin !== window.location.origin) img.crossOrigin = "anonymous";
          img.src = url.href;
          return img.decode().then(() => {
            const nw = img.naturalWidth;
            const nh = img.naturalHeight;
            const cropH = Math.min(nh, (3 * nw) / 2);
            const scale = Math.min(1, 512 / Math.max(nw, cropH));
            const c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(nw * scale));
            c.height = Math.max(1, Math.round(cropH * scale));
            const cctx = c.getContext("2d");
            const { width: w, height: h } = c;
            cctx.drawImage(img, 0, (nh - cropH) * 0.25, nw, cropH, 0, 0, w, h);

            const feather = 0.032 * Math.min(w, h);
            cctx.globalCompositeOperation = "destination-in";
            for (const [gx, gy] of [
              [w, 0],
              [0, h],
            ]) {
              const g = cctx.createLinearGradient(0, 0, gx, gy);
              const r = feather / (gx || gy);
              g.addColorStop(0, "transparent");
              g.addColorStop(r, "#fff");
              g.addColorStop(1 - r, "#fff");
              g.addColorStop(1, "transparent");
              cctx.fillStyle = g;
              cctx.fillRect(0, 0, w, h);
            }

            const pad = Math.ceil(2 * Math.max(5, 0.1 * Math.min(w, h)));
            const hc = document.createElement("canvas");
            hc.width = w + 2 * pad;
            hc.height = h + 2 * pad;
            const hctx = hc.getContext("2d");
            hctx.strokeStyle = "#99ddff";
            const inset = Math.min(Math.ceil(feather), Math.floor((Math.min(w, h) - 1) / 2));
            for (let k = pad - 1; k >= -inset; k--) {
              hctx.globalAlpha = ((pad - k) / (pad + inset)) ** 2.4;
              const off = pad - k + 0.5;
              hctx.strokeRect(off, off, hc.width - 2 * off, hc.height - 2 * off);
            }

            const glowTex = new THREE.CanvasTexture(hc);
            glowTex.colorSpace = THREE.SRGBColorSpace;
            const photoTex = new THREE.CanvasTexture(c);
            photoTex.colorSpace = THREE.SRGBColorSpace;

            const photoMat = new THREE.MeshBasicMaterial({
              map: photoTex,
              transparent: true,
              side: THREE.DoubleSide,
              toneMapped: false,
              alphaTest: 0.01,
            });
            photoMat.onBeforeCompile = (shader) => {
              shader.uniforms.mobileEdgeFade = mobileEdgeFade;
              shader.uniforms.photoFeatherUV = { value: new THREE.Vector2(feather / w, feather / h) };
              shader.fragmentShader = `uniform float mobileEdgeFade;\nuniform vec2 photoFeatherUV;\n${shader.fragmentShader}`.replace(
                "#include <map_fragment>",
                `#include <map_fragment>
                 vec2 edgeDistance = min(vMapUv, 1.0 - vMapUv) / photoFeatherUV;
                 float edgeWeight = 1.0 - smoothstep(0.0, 1.0, min(edgeDistance.x, edgeDistance.y));
                 float proximity = smoothstep(1.0 / 30.0, 1.0 / 12.0, gl_FragCoord.w);
                 diffuseColor.a *= 1.0 - 0.4 * mobileEdgeFade * proximity * edgeWeight;`
              );
            };
            const glowMat = new THREE.MeshBasicMaterial({
              map: glowTex,
              opacity: 0.79,
              side: THREE.DoubleSide,
              transparent: true,
              depthWrite: false,
              toneMapped: false,
            });
            const unit = 13.5 / Math.max(w, h);
            return {
              photo: photoMat,
              glow: glowMat,
              width: w * unit,
              height: h * unit,
              haloWidth: hc.width * unit,
              haloHeight: hc.height * unit,
            };
          });
        })
        .then((asset) => {
          if (disposed) {
            disposeAsset(asset);
            return undefined;
          }
          entry.asset = asset;
          return asset;
        })
        .catch(() => undefined);
      assetCache.set(src, entry);
    }

    slot.index = idx;
    assetCache.get(src).ready.then((asset) => {
      if (!asset || disposed || slot.index !== idx) return;
      slot.node.clear();
      const glowMesh = new THREE.Mesh(planeGeo, asset.glow);
      glowMesh.scale.set(asset.haloWidth, asset.haloHeight, 1);
      const photoMesh = new THREE.Mesh(planeGeo, asset.photo);
      photoMesh.scale.set(asset.width, asset.height, 1);
      photoMesh.userData = { photoIndex: idx % cleanImgs.length, photoSrc: src };
      slot.frame = asset;
      slot.photoMesh = photoMesh;
      slot.node.add(glowMesh, photoMesh);
    });
  }

  function clearPools() {
    for (const { node } of [...wishPool, ...sideItems]) {
      group.remove(node);
      if (node instanceof TroikaText) node.dispose();
    }
    for (const slot of photoPool) {
      group.remove(slot.node);
      slot.index = -1;
    }
    photoPool.length = wishPool.length = sideItems.length = 0;
  }

  function rebuild(density) {
    const rows = Math.max(2, Math.round(density / 3));
    for (let i = 0; cleanImgs.length && i < 4 * rows; i++) {
      const node = new THREE.Group();
      const top = 50 + 20 * Math.random();
      const row = Math.floor(i / rows);
      const col = Math.floor(((i % rows) * 4) / rows + (row % 2) * (4 / rows - 1));
      node.position.set(-27 + 18 * col, top, -10 + 10 * row);
      const slot = { node, top, span: top + 40, speed: 4 + 5 * Math.random(), cycle: 0 };
      if (density < 12) slot.offset = ((0.618 * i + 0.24) % 1) * slot.span;
      group.add(node);
      photoPool.push(slot);
      attachPhoto(slot, i);
    }

    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const depth = [28, 40, 33][i];
        const across = side * [0.72, 0.81, 0.59][i];
        const top = depth * tanHalfFov + 6;
        const span = 2 * top;
        const speed = span / (15 + i);
        const phase = (i / 3 + (side < 0 ? 0.08 : 0.23)) % 1;
        if (cleanMsgs.length) {
          const text = makeWishMesh(cleanMsgs[(2 * i + +(side > 0)) % cleanMsgs.length]);
          group.add(text);
          sideItems.push({ node: text, depth, across, top, span, speed, offset: phase * span });
        }
        if (cleanImgs.length && i < 2) {
          const node = new THREE.Group();
          const offset = ((phase + 0.5) % 1) * span;
          const slot = { node, top, span, speed, offset, cycle: 0 };
          group.add(node);
          sideItems.push({ node, depth, across, photo: true });
          attachPhoto(slot, photoPool.length);
          photoPool.push(slot);
        }
      }
    }

    if (cleanMsgs.length) {
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < density; col++) {
          const msg = cleanMsgs[(row * density + col) % cleanMsgs.length];
          const spacing = msg.length > 20 ? 6 : 3;
          const text = makeWishMesh(msg);
          const top = -10 + 100 * Math.random();
          const colSpan = 12 / density;
          const x = (col * colSpan + (row % Math.ceil(colSpan)) - 5.5) * spacing;
          text.position.set(x, top, -10 + row * spacing * 1.5);
          group.add(text);
          wishPool.push({ node: text, top, span: top + 30, speed: 7 + 2 * Math.random(), delay: 2 * Math.random() });
        }
      }
    }
  }

  function resize(w) {
    const mobile = w <= 768 || matchMedia("(pointer: coarse)").matches;
    mobileEdgeFade.value = +!!mobile;
    for (const f of driftingFlakes) {
      const fg = f.nearDepth && mobile;
      const d = fg ? f.nearDepth : f.depth;
      const hh = d * tanHalfFov;
      f.halfHeight = hh;
      f.drift = fg ? hh * Math.min(camera.aspect, 1) * 0.24 : 0.42;
      f.windRate = fg ? 0.46 + 0.5 * f.phase : 0.75;
      f.foreground = !!fg;
      f.edgeOffset = 0;
      f.node.renderOrder = fg ? 1 : -1;
      f.node.position.set(f.across * hh * camera.aspect, 0, -d).applyMatrix4(camWorld);
      f.centerX = f.node.position.x;
      f.node.scale.setScalar(hh * f.size);
    }

    const density = mobile ? Math.round(12 * THREE.MathUtils.clamp(camera.aspect / 1.6, 0.33, 1)) : 12;
    if (activeDensity !== density) {
      clearPools();
      activeDensity = density;
      rebuild(density);
    }
    for (const item of sideItems) {
      const halfW = item.depth * tanHalfFov * camera.aspect;
      const curY = item.node.position.y;
      item.node.position.set(item.across * halfW, 0, -item.depth).applyMatrix4(camWorld);
      item.node.position.y = curY;
      if (item.photo) {
        item.node.scale.setScalar(Math.min(0.94, 0.045 * halfW));
      } else {
        item.node.maxWidth = 0.53 * halfW;
        item.node.fontSize = Math.min(1.5, 0.065 * halfW);
      }
    }
  }

  resize(width);

  const vRay = new THREE.Vector3();
  const vRel = new THREE.Vector3();
  const invQ = new THREE.Quaternion();

  function dodgeOffset(flake) {
    const wasCorner = flake.nearCorner;
    flake.nearCorner = false;
    flake.nearEdge = false;
    const pos = flake.node.position;
    let bestH = Infinity;
    let offset = 0;
    let hitSlot = null;
    let hitSide = 1;

    for (const slot of photoPool) {
      if (!slot.frame) continue;
      const sp = slot.node.position;
      invQ.copy(slot.node.quaternion).invert();
      vRay.subVectors(pos, camera.position).applyQuaternion(invQ);
      vRel.subVectors(camera.position, sp).applyQuaternion(invQ);
      if (Math.abs(vRay.z) < 0.001) continue;
      const h = -vRel.z / vRay.z;
      if (h <= 0) continue;
      const cx = vRel.x + vRay.x * h;
      const cy = vRel.y + vRay.y * h;
      const hw = slot.frame.width * slot.node.scale.x * 0.5;
      const hh = slot.frame.height * slot.node.scale.y * 0.5;
      const dx = Math.abs(cx + h * flake.edgeOffset);
      const cornerZone = Math.min(0.3 * Math.min(hw, hh), flake.node.scale.x * h);
      if (Math.hypot(dx - hw, Math.abs(cy) - hh) < cornerZone) flake.nearCorner = true;
      if (!flake.foreground || h < 1) continue;
      const edgeRatio = Math.max(dx / hw, Math.abs(cy) / hh);
      if (edgeRatio > 0.78 && edgeRatio < 1.1) flake.nearEdge = true;
      if (h >= bestH || Math.abs(cx) >= 0.88 * hw || Math.abs(cy) >= 1.3 * hh) continue;
      const s = slot === flake.lastPhoto && Math.abs(cx) < 0.25 * hw ? flake.lastSide : Math.sign(cx) || 1;
      offset = ((s * hw * 0.88 - cx) / h) * (1 - THREE.MathUtils.smoothstep(Math.abs(cy) / hh, 0.82, 1.3));
      bestH = h;
      hitSlot = slot;
      hitSide = s;
    }

    flake.lastPhoto = hitSlot;
    flake.lastSide = hitSide;
    if (flake.nearCorner && !wasCorner && elapsed >= nextGlintTime) {
      projVec.copy(pos);
      projVec.x += flake.edgeOffset;
      projVec.project(camera);
      if (Math.max(Math.abs(projVec.x), Math.abs(projVec.y), Math.abs(projVec.z)) <= 1) {
        flake.glintStart = elapsed;
        nextGlintTime = elapsed + 2.8;
      }
    }
    return offset;
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  return {
    resize,
    pickPhoto(clientX, clientY, domEl) {
      const rect = domEl.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const targets = photoPool.map((s) => s.photoMesh).filter(Boolean);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const { photoIndex, photoSrc } = hits[0].object.userData;
        return { index: photoIndex, src: photoSrc };
      }
      return null;
    },
    update(dt) {
      elapsed += dt;
      for (const w of wishPool) {
        w.node.position.y = w.top - (((elapsed + w.delay) * w.speed) % w.span);
      }
      for (const item of sideItems) {
        if (!item.photo) {
          item.node.position.y = item.top - ((elapsed * item.speed + item.offset) % item.span);
        }
      }
      for (const slot of photoPool) {
        const dist = elapsed * slot.speed + (slot.offset ?? 0);
        slot.node.position.y = slot.top - (dist % slot.span);
        const cyc = Math.floor(dist / slot.span);
        if (cleanImgs.length > photoPool.length && cyc !== slot.cycle) {
          attachPhoto(slot, slot.index + photoPool.length);
        }
        slot.cycle = cyc;
      }
      for (const flake of driftingFlakes) {
        const { node, phase, halfHeight, centerX } = flake;
        const ph = elapsed * flake.windRate + phase * Math.PI * 2;
        node.position.x = centerX + Math.sin(ph) * flake.drift;
        node.position.y = 1.14 * halfHeight * (1 - ((elapsed / (16 + 4 * phase) + phase) % 1) * 2);
        const targetOffset = flake.nearDepth ? dodgeOffset(flake) : 0;
        const gProg = Math.min(1, (elapsed - flake.glintStart) / 0.48);
        flake.silverGlint.value = 0.28 * Math.sin(Math.PI * gProg) ** 2;
        if (flake.foreground) {
          flake.edgeOffset = THREE.MathUtils.damp(flake.edgeOffset, targetOffset, 5, dt);
          node.position.x += flake.edgeOffset;
          const lift = flake.edgeSpinLift * (1 + 0.24 * Math.cos(ph));
          flake.spinLift = THREE.MathUtils.damp(flake.spinLift, flake.nearEdge ? lift : 0, 5, dt);
        }
        node.rotation.z += dt * flake.spin * (flake.foreground ? 1 + flake.spinLift : 1);
      }
    },
    dispose() {
      disposed = true;
      scene.remove(group);
      for (const { node } of driftingFlakes) node.material.dispose();
      clearPools();
      for (const { asset } of assetCache.values()) {
        if (asset) disposeAsset(asset);
      }
      planeGeo.dispose();
      textMat.dispose();
    },
  };
}

export function mountSnowScene(container, { messages, images }, onContextLost, onPhotoSelect) {
  let scene, camera, renderer, controls, groundGroup, contentCtrl;
  let rafId, lastTime;
  let starLayers = [];
  let windSnowLayers = [];
  let fineSnowLayers = [];

  const lowPerf =
    matchMedia("(pointer: coarse)").matches ||
    navigator.hardwareConcurrency <= 4 ||
    navigator.deviceMemory <= 4;
  const timeUniform = { value: 0 };
  const smallMobileQuery = matchMedia("(max-width: 768px), (pointer: coarse)");
  const smallLiftUniform = { value: 0.14 * +!!smallMobileQuery.matches };

  let disposed = false;
  let frameTimeAcc = 0;
  let frameCount = 0;
  let dprPenalty = 0;
  let minDpr = 0.75;

  function resizeRenderer() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const maxDpr = smallMobileQuery.matches ? Math.min(2, Math.sqrt(15e5 / (w * h))) : lowPerf ? 1 : 1.5;
    const targetDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    minDpr = Math.min(targetDpr, smallMobileQuery.matches ? 1.25 : 0.75);
    renderer.setDrawingBufferSize(w, h, Math.max(minDpr, targetDpr - dprPenalty));
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function handleVisibility() {
    cancelAnimationFrame(rafId);
    lastTime = undefined;
    if (!disposed && !document.hidden) rafId = requestAnimationFrame(animate);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", handleResize);
    document.removeEventListener("visibilitychange", handleVisibility);
    controls?.dispose();
    contentCtrl?.dispose();
    scene?.traverse((obj) => {
      obj.geometry?.dispose();
      obj.material?.map?.dispose();
      obj.material?.dispose();
    });
    renderer?.dispose();
    renderer?.domElement.remove();
  }

  function handleResize() {
    smallLiftUniform.value = 0.14 * +!!smallMobileQuery.matches;
    for (const { material } of groundGroup.children) {
      if (material.vertexColors !== smallMobileQuery.matches) {
        material.vertexColors = smallMobileQuery.matches;
        material.needsUpdate = true;
      }
    }
    resizeRenderer();
    contentCtrl.resize(container.clientWidth);
  }

  function animate(now) {
    const dtMs = lastTime === undefined ? 1000 / 60 : now - lastTime;
    lastTime = now;
    const clampedMs = Math.min(dtMs, 64);
    const step = 0.06 * clampedMs;
    timeUniform.value += clampedMs / 1000;

    frameTimeAcc += dtMs;
    frameCount++;
    if (frameTimeAcc >= 2000 && frameCount >= 12) {
      if (frameTimeAcc / frameCount > 32) {
        const cur = renderer.getPixelRatio();
        const next = Math.max(minDpr, cur - 0.25);
        if (next < cur) {
          dprPenalty += cur - next;
          renderer.setPixelRatio(next);
        }
      }
      frameCount = frameTimeAcc = 0;
    }

    if (groundGroup) groundGroup.rotation.y += 5e-4 * step;
    for (const layer of starLayers) {
      if (layer.userData?.rotationSpeed) layer.rotation.y += layer.userData.rotationSpeed * step;
    }
    for (const layer of fineSnowLayers) {
      layer.rotation.y += 5e-4 * step;
      const pos = layer.geometry.attributes.position;
      const vel = layer.userData.velocities;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        pos.setY(i, y + vel[i] * step);
        if (y < -25) pos.setY(i, -15 + 50 * Math.random());
      }
      pos.needsUpdate = true;
    }
    for (const layer of windSnowLayers) {
      const pos = layer.geometry.attributes.position;
      const vel = layer.userData.velocities;
      for (let i = 0; i < pos.count; i++) {
        pos.setX(i, pos.getX(i) + vel[3 * i] * step);
        pos.setY(i, pos.getY(i) + vel[3 * i + 1] * step);
        pos.setZ(i, pos.getZ(i) + vel[3 * i + 2] * step);
        if (pos.getY(i) < -40) {
          pos.setX(i, (Math.random() - 0.5) * 150);
          pos.setY(i, 55 + 30 * Math.random());
          pos.setZ(i, (Math.random() - 0.5) * 160 - 25);
          vel[3 * i] = (Math.random() - 0.5) * 0.04;
          vel[3 * i + 1] = -0.1 - 0.15 * Math.random();
          vel[3 * i + 2] = (Math.random() - 0.5) * 0.03;
        }
      }
      pos.needsUpdate = true;
    }

    controls.update(clampedMs / 1000);
    camera.updateMatrixWorld();
    contentCtrl.update(dtMs / 1000);
    renderer.render(scene, camera);
    if (!disposed) rafId = requestAnimationFrame(animate);
  }

  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0);
    scene.fog = new THREE.FogExp2(0, 0.001);

    camera = new THREE.PerspectiveCamera(100, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(-10, 0, 30);

    renderer = new THREE.WebGLRenderer({ antialias: !lowPerf, powerPreference: "high-performance" });
    resizeRenderer();
    renderer.toneMapping = THREE.ReinhardToneMapping;
    container.appendChild(renderer.domElement);
    renderer.domElement.addEventListener(
      "webglcontextlost",
      () => {
        dispose();
        onContextLost?.();
      },
      { once: true }
    );

    controls = new CameraControls(camera, renderer.domElement);
    controls.setLookAt(-10, 0, 30, 0, 0, 0, false);
    controls.minDistance = 10;
    controls.maxDistance = 50;
    controls.truckSpeed = 0;
    Object.assign(controls.mouseButtons, {
      left: CameraControls.ACTION.ROTATE,
      middle: CameraControls.ACTION.DOLLY,
      right: CameraControls.ACTION.NONE,
      wheel: CameraControls.ACTION.DOLLY,
    });
    Object.assign(controls.touches, {
      one: CameraControls.ACTION.TOUCH_ROTATE,
      two: CameraControls.ACTION.TOUCH_DOLLY,
      three: CameraControls.ACTION.NONE,
    });
    controls.update(0);

    const texLoader = new THREE.TextureLoader();
    const tinted = ["#e4ecf4", "#c2cbd4", "#ffffff"].map((color) => ({
      color,
      texture: new THREE.Texture(),
    }));
    const flake2 = texLoader.load("/assets/images/snowflakes/2.png", ({ image }) => {
      if (disposed || !image) return;
      for (const { color, texture } of tinted) {
        const c = document.createElement("canvas");
        c.width = image.width;
        c.height = image.height;
        const cctx = c.getContext("2d");
        cctx.drawImage(image, 0, 0);
        cctx.globalCompositeOperation = "source-in";
        cctx.fillStyle = color;
        cctx.fillRect(0, 0, c.width, c.height);
        texture.image = c;
        texture.needsUpdate = true;
      }
    });
    const flakeTextures = [texLoader.load("/assets/images/snowflakes/1.png"), flake2, tinted[0].texture, tinted[1].texture];

    // Deep space snowflakes
    const starTotal = lowPerf ? 200 : 800;
    for (let i = 0; i < flakeTextures.length; i++) {
      const perTex = Math.floor(starTotal / flakeTextures.length);
      const pos = [];
      for (let j = 0; j < perTex; j++) {
        pos.push((Math.random() - 0.5) * 2000, (Math.random() - 0.5) * 2000, (Math.random() - 0.5) * 2000);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 3,
          map: flakeTextures[i],
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0.8,
          sizeAttenuation: true,
        })
      );
      pts.userData = { rotationSpeed: 5e-4 + 0.001 * Math.random() };
      starLayers.push(pts);
      scene.add(pts);
    }

    // Ground circle snow
    const groundTotal = lowPerf || container.clientWidth < 768 ? 864 : 2332;
    const perGround = Math.floor(groundTotal / flakeTextures.length);
    const groundChildren = [];
    for (let i = 0; i < flakeTextures.length; i++) {
      const pos = [];
      const col = [];
      for (let j = 0; j < perGround; j++) {
        const rad = 80 * Math.sqrt(Math.random());
        const ang = Math.random() * Math.PI * 2;
        pos.push(Math.cos(ang) * rad, (Math.random() - 0.5) * 1.5, Math.sin(ang) * rad);
        const bright = Math.random() < 0.12 ? 1.4 + 0.2 * Math.random() : 0.76 + 0.18 * Math.random();
        col.push(bright, bright, bright);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({
        size: 1.7,
        vertexColors: smallMobileQuery.matches,
        map: flakeTextures[i],
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.41,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.glintTime = timeUniform;
        shader.vertexShader =
          "uniform float glintTime;\n" +
          shader.vertexShader.replace(
            "#include <color_vertex>",
            `#include <color_vertex>
             #ifdef USE_COLOR
               if (color.r > 1.0) {
                 float phase = dot(position.xz, vec2(1.73, 0.89));
                 float speed = mix(0.8, 1.5, fract(position.z * 0.37));
                 float wave = glintTime * speed + phase;
                 vColor.rgb *= 1.0 + 0.13 * sin(wave) + 0.05 * sin(0.61 * wave + phase);
               }
             #endif`
          );
      };
      const pts = new THREE.Points(geo, mat);
      pts.position.y = -15;
      groundChildren.push(pts);
    }
    groundGroup = new THREE.Group();
    groundChildren.forEach((p) => groundGroup.add(p));
    groundGroup.position.y = -15;
    scene.add(groundGroup);

    // Windblown snow
    const windCount = lowPerf ? 160 : 420;
    const wPos = [];
    const wVel = [];
    for (let i = 0; i < windCount; i++) {
      wPos.push((Math.random() - 0.5) * 150, -40 + 125 * Math.random(), (Math.random() - 0.5) * 160 - 25);
      wVel.push((Math.random() - 0.5) * 0.04, -0.1 - 0.15 * Math.random(), (Math.random() - 0.5) * 0.03);
    }
    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute("position", new THREE.Float32BufferAttribute(wPos, 3));
    const wMat = new THREE.PointsMaterial({
      size: 2.2,
      map: tinted[2].texture,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true,
      vertexColors: false,
    });
    applyWindShader(wGeo, wMat, timeUniform, smallLiftUniform, 2.4, true);
    const windPts = new THREE.Points(wGeo, wMat);
    windPts.userData = { velocities: wVel };
    windSnowLayers.push(windPts);
    scene.add(windPts);

    // Fine falling snow
    const finePerTex = Math.floor((lowPerf ? 188 : 1000) / flakeTextures.length);
    for (let i = 0; i < flakeTextures.length; i++) {
      const fPos = [];
      const fVel = [];
      for (let j = 0; j < finePerTex; j++) {
        const rad = 100 * Math.sqrt(Math.random());
        const ang = Math.random() * Math.PI * 2;
        fPos.push(Math.cos(ang) * rad, -15 + 50 * Math.random(), Math.sin(ang) * rad);
        fVel.push(-0.02 - 0.01 * Math.random());
      }
      const fGeo = new THREE.BufferGeometry();
      fGeo.setAttribute("position", new THREE.Float32BufferAttribute(fPos, 3));
      const fMat = new THREE.PointsMaterial({
        size: 1.65,
        map: flakeTextures[i],
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      applyWindShader(fGeo, fMat, timeUniform, smallLiftUniform, 0.65, false);
      const fPts = new THREE.Points(fGeo, fMat);
      fPts.position.y = -15;
      fPts.userData = { velocities: fVel };
      fineSnowLayers.push(fPts);
      scene.add(fPts);
    }

    camera.updateMatrixWorld();
    contentCtrl = createFloatingContent(scene, { messages, images }, container.clientWidth, camera, tinted[2].texture);

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    let downPos = null;
    function onPointerDown(e) {
      if (e.isPrimary && e.button === 0) downPos = { x: e.clientX, y: e.clientY };
    }
    function onPointerUp(e) {
      if (!downPos || !e.isPrimary) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist < 6 && onPhotoSelect) {
        const hit = contentCtrl.pickPhoto(e.clientX, e.clientY, renderer.domElement);
        if (hit) onPhotoSelect(hit.index, hit.src);
      }
    }
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    handleVisibility();
  } catch (err) {
    dispose();
    throw err;
  }

  return dispose;
}
