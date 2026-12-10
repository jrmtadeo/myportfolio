import React from "react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vPositionView;

  void main() {
    vUv = uv;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vPositionView = viewPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vPositionView;

  void main() {
    float flowA = sin(vUv.y * 42.0 - uTime * 1.8 + sin(vUv.x * 17.0 + uTime * 0.6));
    float flowB = sin(vUv.x * 31.0 + vUv.y * 19.0 - uTime * 0.8);
    float bands = smoothstep(-0.15, 0.8, flowA * 0.55 + flowB * 0.25);
    vec3 deep = vec3(0.005, 0.075, 0.28);
    vec3 bright = vec3(0.015, 0.72, 1.0);
    vec3 color = mix(deep, bright, bands * 0.72);
    vec3 viewDirection = normalize(-vPositionView);
    float fresnel = pow(1.0 - max(dot(normalize(vNormalView), viewDirection), 0.0), 2.2);
    color += vec3(0.05, 0.46, 1.0) * fresnel * 1.35;
    float glow = 0.82 + 0.18 * sin(uTime * 1.7);
    gl_FragColor = vec4(color * glow, 1.0);
  }
`;

function makeMaterial(color, metalness = 0.75, roughness = 0.28) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
  });
}

function addReactor(scene) {
  const reactor = new THREE.Group();
  scene.add(reactor);

  const assembly = new THREE.Group();
  reactor.add(assembly);

  const titanium = makeMaterial("#263e55", 0.68, 0.3);
  const blueMetal = makeMaterial("#2b7199", 0.7, 0.24);
  const darkMetal = makeMaterial("#13273a", 0.58, 0.38);
  const cyan = new THREE.MeshStandardMaterial({
    color: "#25dfff",
    emissive: "#00bffb",
    emissiveIntensity: 2.8,
    metalness: 0.3,
    roughness: 0.2,
  });
  const softCyan = new THREE.MeshBasicMaterial({
    color: "#5deaff",
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#368dcc",
    metalness: 0.22,
    roughness: 0.08,
    transmission: 0.72,
    transparent: true,
    opacity: 0.32,
    thickness: 0.35,
    ior: 1.25,
    emissive: "#062544",
    emissiveIntensity: 0.55,
    depthWrite: false,
  });

  const coreShell = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 48, 36),
    new THREE.MeshPhysicalMaterial({
      color: "#04152a",
      metalness: 0.58,
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.11,
      emissive: "#062b5c",
      emissiveIntensity: 0.68,
    }),
  );
  assembly.add(coreShell);

  const energyCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.77, 48, 36),
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader,
      fragmentShader,
    }),
  );
  assembly.add(energyCore);

  const innerHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.88, 32, 24),
    new THREE.MeshBasicMaterial({
      color: "#078aff",
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  assembly.add(innerHalo);

  const light = new THREE.PointLight("#09aaff", 25, 8, 1.7);
  light.position.set(0, 0, 0.25);
  assembly.add(light);
  const rimLight = new THREE.PointLight("#00eaff", 9, 6, 2);
  rimLight.position.set(-2.2, 1.6, 1.5);
  reactor.add(rimLight);

  function makeRing(radius, tube, material, rotation, group = assembly, arc = Math.PI * 2) {
    const pivot = new THREE.Group();
    pivot.rotation.set(rotation.x, rotation.y, rotation.z);
    group.add(pivot);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, tube, 10, Math.max(72, Math.ceil(radius * 40)), arc),
      material,
    );
    pivot.add(ring);
    return pivot;
  }

  const ringA = makeRing(1.35, 0.045, blueMetal, { x: 0.18, y: 0.34, z: 0.15 });
  makeRing(1.44, 0.012, cyan, { x: 0.18, y: 0.34, z: 0.15 });
  const ringB = makeRing(1.86, 0.065, titanium, { x: 0.82, y: 0.18, z: -0.22 });
  makeRing(1.86, 0.018, cyan, { x: 0.82, y: 0.18, z: -0.22 });
  const ringC = makeRing(2.42, 0.075, blueMetal, { x: 1.23, y: 0.4, z: 0.28 });
  const hologram = makeRing(2.76, 0.012, softCyan, { x: 0.66, y: -0.62, z: 0.42 }, assembly, Math.PI * 1.76);
  const hologramB = makeRing(2.91, 0.008, glass, { x: 0.62, y: -0.58, z: 0.4 }, assembly, Math.PI * 1.48);
  const ringD = makeRing(2.05, 0.014, softCyan, { x: 0.22, y: 1.13, z: -0.28 }, assembly, Math.PI * 1.45);

  const panelRing = new THREE.Group();
  panelRing.rotation.set(1.23, 0.4, 0.28);
  assembly.add(panelRing);
  const panelCount = 18;
  for (let index = 0; index < panelCount; index += 1) {
    const angle = (index / panelCount) * Math.PI * 2;
    const panel = new THREE.Group();
    panel.position.set(Math.cos(angle) * 2.42, Math.sin(angle) * 2.42, 0);
    panel.rotation.z = angle + Math.PI / 2;
    panelRing.add(panel);

    const casing = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.22, 0.25), darkMetal);
    casing.position.z = 0.035;
    panel.add(casing);

    const face = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.045, 0.265), index % 3 === 0 ? blueMetal : titanium);
    face.position.set(0, 0.012, 0.17);
    panel.add(face);

    if (index % 2 === 0) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.026, 0.018), cyan);
      strip.position.set(0.04, 0.01, 0.309);
      panel.add(strip);
    }

    const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), blueMetal);
    bolt.position.set(-0.25, 0, 0.165);
    panel.add(bolt);
  }

  const struts = new THREE.Group();
  struts.rotation.set(1.23, 0.4, 0.28);
  assembly.add(struts);
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const strut = new THREE.Group();
    strut.position.set(Math.cos(angle) * 1.78, Math.sin(angle) * 1.78, 0);
    strut.rotation.z = angle - Math.PI / 2;
    struts.add(strut);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.82, 0.13), titanium);
    strut.add(arm);
    const inset = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.62, 0.14), cyan);
    inset.position.set(0, 0, 0.075);
    strut.add(inset);
  }

  const floatingParts = new THREE.Group();
  assembly.add(floatingParts);
  const satelliteMeshes = [];
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const satellite = new THREE.Group();
    const radius = index % 2 === 0 ? 3.05 : 2.96;
    satellite.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle * 2) * 0.23);
    satellite.rotation.z = angle;
    floatingParts.add(satellite);

    const block = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.22), index % 3 === 0 ? blueMetal : titanium);
    satellite.add(block);
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.235), cyan);
    lightBar.position.set(0, 0, 0.02);
    satellite.add(lightBar);
    satelliteMeshes.push(satellite);
  }

  const coreRings = [];
  for (let index = 0; index < 3; index += 1) {
    const halo = makeRing(1.16 + index * 0.08, 0.012, index === 1 ? cyan : softCyan, {
      x: 0.08 + index * 0.72,
      y: 0.28 + index * 0.35,
      z: index * 0.52,
    });
    coreRings.push(halo);
  }

  const starPositions = new Float32Array(360 * 3);
  for (let index = 0; index < 360; index += 1) {
    const radius = 3.4 + Math.random() * 2.5;
    const angle = Math.random() * Math.PI * 2;
    starPositions[index * 3] = Math.cos(angle) * radius;
    starPositions[index * 3 + 1] = Math.sin(angle) * radius;
    starPositions[index * 3 + 2] = (Math.random() - 0.5) * 4.2;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: "#7bcaff",
      size: 0.018,
      transparent: true,
      opacity: 0.66,
      sizeAttenuation: true,
      depthWrite: false,
    }),
  );
  reactor.add(stars);

  const clock = new THREE.Clock();
  const update = (elapsed, delta) => {
    const time = elapsed;
    energyCore.material.uniforms.uTime.value = time;
    const pulse = 1 + Math.sin(time * 1.45) * 0.025;
    energyCore.scale.setScalar(pulse);
    innerHalo.scale.setScalar(1 + Math.sin(time * 1.45 - 0.8) * 0.04);
    ringA.rotation.z += delta * 0.13;
    ringB.rotation.z -= delta * 0.075;
    ringC.rotation.z += delta * 0.045;
    hologram.rotation.z -= delta * 0.06;
    hologramB.rotation.z += delta * 0.035;
    ringD.rotation.z -= delta * 0.11;
    panelRing.rotation.z += delta * 0.025;
    floatingParts.rotation.z -= delta * 0.035;
    coreRings.forEach((ring, index) => {
      ring.rotation.z += delta * (index % 2 === 0 ? 0.12 : -0.16);
    });
    satelliteMeshes.forEach((satellite, index) => {
      satellite.rotation.x = Math.sin(time * 0.7 + index) * 0.1;
    });
    light.intensity = 22 + Math.sin(time * 2.1) * 2.5;
    return clock.getElapsedTime();
  };

  return {
    reactor,
    update,
    dispose() {
      scene.remove(reactor);
      reactor.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
    },
  };
}

function ReactorScene() {
  const containerRef = useRef(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.warn("WebGL is unavailable; showing the reactor fallback.", error);
      setAvailable(false);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.2 : 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 10.8);
    scene.add(new THREE.AmbientLight("#426786", 1.45));

    const keyLight = new THREE.DirectionalLight("#9bdcff", 3.2);
    keyLight.position.set(-4, 5, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#1765b4", 2.3);
    fillLight.position.set(4, -2, 3);
    scene.add(fillLight);
    const rimLight = new THREE.PointLight("#00c8ff", 15, 10, 2);
    rimLight.position.set(2, 2.5, -2);
    scene.add(rimLight);

    const model = addReactor(scene);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0 };
    const targetPointer = { x: 0, y: 0 };
    const rotation = { x: 0, y: 0 };
    const targetRotation = { x: 0, y: 0 };
    const rotationVelocity = { x: 0, y: 0 };
    const lastPointer = { x: 0, y: 0, time: 0 };
    let frameId = 0;
    let previousTime = 0;
    let isVisible = true;
    let isDragging = false;

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 480 ? 12.2 : width < 800 ? 11.5 : 10.8;
      camera.updateProjectionMatrix();
    };

    const onPointerMove = (event) => {
      if (isDragging) {
        const deltaX = event.clientX - lastPointer.x;
        const deltaY = event.clientY - lastPointer.y;
        const deltaTime = Math.max((event.timeStamp - lastPointer.time) / 1000, 0.001);
        const rotationX = deltaY * 0.012;
        const rotationY = deltaX * 0.012;
        targetRotation.x += rotationX;
        targetRotation.y += rotationY;
        rotationVelocity.x = THREE.MathUtils.clamp(rotationX / deltaTime, -8, 8);
        rotationVelocity.y = THREE.MathUtils.clamp(rotationY / deltaTime, -8, 8);
        lastPointer.x = event.clientX;
        lastPointer.y = event.clientY;
        lastPointer.time = event.timeStamp;
        return;
      }

      const rect = container.getBoundingClientRect();
      targetPointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      isDragging = true;
      lastPointer.x = event.clientX;
      lastPointer.y = event.clientY;
      lastPointer.time = event.timeStamp;
      rotationVelocity.x = 0;
      rotationVelocity.y = 0;
      targetPointer.x = 0;
      targetPointer.y = 0;
      container.classList.add("is-dragging");
      container.setPointerCapture(event.pointerId);
      event.preventDefault();
    };
    const onPointerUp = (event) => {
      if (!isDragging) return;
      isDragging = false;
      container.classList.remove("is-dragging");
      if (container.hasPointerCapture(event.pointerId)) {
        container.releasePointerCapture(event.pointerId);
      }
    };
    const onKeyDown = (event) => {
      const step = 0.2;
      switch (event.key) {
        case "ArrowUp":
          targetRotation.x -= step;
          break;
        case "ArrowDown":
          targetRotation.x += step;
          break;
        case "ArrowLeft":
          targetRotation.y -= step;
          break;
        case "ArrowRight":
          targetRotation.y += step;
          break;
        default:
          return;
      }
      event.preventDefault();
    };
    const resetPointer = () => {
      if (isDragging) return;
      targetPointer.x = 0;
      targetPointer.y = 0;
    };
    const onVisibilityChange = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible && !frameId) frameId = requestAnimationFrame(render);
    };
    const onContextLost = (event) => {
      event.preventDefault();
      console.warn("WebGL context was lost; showing the reactor fallback.");
      cancelAnimationFrame(frameId);
      frameId = 0;
      setAvailable(false);
    };

    function render(now) {
      frameId = 0;
      if (!isVisible) return;
      const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
      previousTime = now;
      const motionScale = reducedMotion.matches ? 0.15 : 1;
      const elapsed = model.update((now / 1000) * motionScale, delta * motionScale);
      pointer.x += (targetPointer.x - pointer.x) * 0.035;
      pointer.y += (targetPointer.y - pointer.y) * 0.035;
      if (!isDragging) {
        targetRotation.x += rotationVelocity.x * delta * motionScale;
        targetRotation.y += rotationVelocity.y * delta * motionScale;
        const damping = Math.exp(-4.5 * delta);
        rotationVelocity.x *= damping;
        rotationVelocity.y *= damping;
      }
      const rotationEase = 1 - Math.exp(-12 * delta);
      rotation.x += (targetRotation.x - rotation.x) * rotationEase;
      rotation.y += (targetRotation.y - rotation.y) * rotationEase;
      model.reactor.rotation.y = rotation.y + pointer.x * 0.05 * motionScale;
      model.reactor.rotation.x = rotation.x + Math.sin(elapsed * 0.42) * 0.035 * motionScale - pointer.y * 0.03 * motionScale;
      model.reactor.position.y = Math.sin(elapsed * 0.72) * 0.075 * motionScale;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(render);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);
    container.addEventListener("lostpointercapture", onPointerUp);
    container.addEventListener("pointerleave", resetPointer);
    container.addEventListener("keydown", onKeyDown);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    document.addEventListener("visibilitychange", onVisibilityChange);
    resize();
    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      container.removeEventListener("lostpointercapture", onPointerUp);
      container.removeEventListener("pointerleave", resetPointer);
      container.removeEventListener("keydown", onKeyDown);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      model.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className="reactor-canvas"
      ref={containerRef}
      role="group"
      tabIndex={0}
      aria-label="Interactive 3D reactor. Drag to rotate, or focus and use the arrow keys."
    >
      {!available && (
        <div className="reactor-fallback" role="img" aria-label="Stylized blue energy reactor">
          <span className="fallback-ring fallback-ring-outer" />
          <span className="fallback-ring fallback-ring-middle" />
          <span className="fallback-ring fallback-ring-inner" />
          <span className="fallback-core" />
        </div>
      )}
    </div>
  );
}

export default ReactorScene;
