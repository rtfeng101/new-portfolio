import { useEffect, useRef } from "react";
import * as THREE from "three";

const FOV = 75;
const BASE_PITCH = Math.atan2(-1, 10); // the menu's slight downward tilt

export default function Panorama({ interactive = false }) {
  const mountRef = useRef(null);
  const look = useRef({ yaw: 0, pitch: BASE_PITCH, pointer: null, free: false });

  useEffect(() => {
    const container = mountRef.current;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      FOV,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    camera.position.set(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(1);

    container.appendChild(renderer.domElement);

    const loader = new THREE.CubeTextureLoader();

    const skybox = loader.load([
      "/panorama/panorama_1.png", // +X east
      "/panorama/panorama_3.png", // -X west
      "/panorama/panorama_4.png", // +Y up
      "/panorama/panorama_5.png", // -Y down
      "/panorama/panorama_0.png", // +Z south
      "/panorama/panorama_2.png", // -Z north
    ]);

    scene.background = skybox;

    const clock = new THREE.Clock();
    let frameId;
    let last = 0;
    const fps = 60;
    const interval = 1000/fps;

    const animate = (time) => {
      frameId = requestAnimationFrame(animate);
        
        if(time - last < interval) return;
        last = time;
        const dt = clock.getDelta();
        const v = look.current;

        /* Speed adjustment */
        if (v.pointer === null) v.yaw += dt * 0.125; // held still while dragged
        if (!v.free) v.pitch += (BASE_PITCH - v.pitch) * 0.05; // ease back to the menu angle

        const c = Math.cos(v.pitch);
        camera.lookAt(Math.sin(v.yaw) * c, Math.sin(v.pitch), Math.cos(v.yaw) * c);

        renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();

      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);

      cancelAnimationFrame(frameId);

      scene.clear();
      renderer.dispose();

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Drag listens on window: the page above covers this canvas, so it never gets the pointer itself.
  useEffect(() => {
    const v = look.current;
    v.free = interactive;
    if (!interactive) return;

    let x, y;
    const down = (e) => {
      if (v.pointer !== null || e.target.closest("button")) return;
      v.pointer = e.pointerId;
      x = e.clientX;
      y = e.clientY;
    };
    const move = (e) => {
      if (e.pointerId !== v.pointer) return;
      const k = (FOV * Math.PI) / 180 / window.innerHeight; // the sky follows the pointer ~1:1
      v.yaw += (e.clientX - x) * k;
      v.pitch = Math.max(-1.5, Math.min(1.5, v.pitch + (e.clientY - y) * k));
      x = e.clientX;
      y = e.clientY;
    };
    const up = (e) => {
      if (!e || e.pointerId === v.pointer) v.pointer = null;
    };

    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      up();
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [interactive]);

  return <div className={`panorama-three${interactive ? " interactive" : ""}`} ref={mountRef} />;
}