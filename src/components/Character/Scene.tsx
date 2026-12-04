import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations, { characterControls } from "./utils/animationUtils";
import { setCharTimeline, setAllTimeline } from "../utils/GsapScroll";
import { setProgress } from "../Loading";
import { robotBox, robotHand } from "../../inference/store";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const { setLoading } = useLoading();

  const [, setChar] = useState<THREE.Object3D | null>(null);
  useEffect(() => {
    if (canvasDiv.current) {
      const canvasElement = canvasDiv.current;
      const rect = canvasElement.getBoundingClientRect();
      const container = { width: rect.width, height: rect.height };
      const aspect = container.width / container.height;
      const scene = sceneRef.current;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.devicePixelRatio < 2,
        powerPreference: "high-performance",
      });
      renderer.setSize(container.width, container.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      canvasElement.appendChild(renderer.domElement);

      // The robot is 4.6 units tall with its feet on the origin. This fov and
      // zoom show ~0.231 units of height per unit of distance, so z=25 frames
      // it at about 80% of the viewport; y sits at its vertical centre.
      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.set(0, 2.3, 25);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      let headBone: THREE.Object3D | null = null;
      let fingerBone: THREE.Object3D | null = null;
      const bones: THREE.Object3D[] = [];
      let mixer: THREE.AnimationMixer;
      let poseTick: (() => void) | null = null;
      let removeHoverListener: (() => void) | undefined;
      let removeChatReactionListener: (() => void) | undefined;

      const clock = new THREE.Clock();

      // The model loads asynchronously while sceneRef persists across mounts,
      // so under StrictMode's double-invoke the first load resolves after the
      // cleanup and adds a second character to the same scene. Harmless while
      // both sit at the origin, but visible the moment one of them moves.
      let cancelled = false;

      const light = setLighting(scene, renderer);
      const progress = setProgress((value) => setLoading(value));
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      loadCharacter().then((gltf) => {
        if (gltf && !cancelled) {
          const animations = setAnimations(gltf);
          if (hoverDivRef.current) {
            removeHoverListener = animations.hover(gltf, hoverDivRef.current);
          }
          mixer = animations.mixer;
          poseTick = animations.tick;
          const loadedCharacter = gltf.scene;
          setChar(loadedCharacter);
          scene.add(loadedCharacter);
          // The rig has a bone named "Head" and a skinned mesh, also named
          // "Head", parented to it. getObjectByName returns the bone today
          // only because the mesh sits below it in the tree — ask for the
          // bone explicitly so a re-export cannot silently flip this.
          loadedCharacter.traverse((obj: THREE.Object3D) => {
            if (!headBone && (obj as THREE.Bone).isBone && obj.name === "Head") {
              headBone = obj;
            }
            if ((obj as THREE.Bone).isBone) bones.push(obj);
            // The pointing hand's fingertip: where the footer plotter's beam
            // starts. Index3R is the last joint; fall back along the finger.
            if ((obj as THREE.Bone).isBone && /^Index[32]R$/.test(obj.name)) {
              if (!fingerBone || obj.name === "Index3R") fingerBone = obj;
            }
          });
          setCharTimeline(loadedCharacter, camera);
          setAllTimeline();
          progress.loaded().then(() => {
            setTimeout(() => {
              light.turnOnLights();
              animations.startIntro();
            }, 700);
          });
          const onResize = () =>
            handleResize(renderer, camera, canvasDiv, loadedCharacter);
          window.addEventListener("resize", onResize);

          const onChatReaction = (event: Event) => {
            const reaction = (event as CustomEvent<{ reaction?: string }>).detail
              ?.reaction;
            if (reaction === "open" || reaction === "answer") {
              animations.reactToChat(reaction);
            }
          };
          window.addEventListener("portfolio:chat-reaction", onChatReaction);
          // The contact plotter finished writing the links: he nods.
          const onPlotDone = () => characterControls?.nod();
          window.addEventListener("portfolio:plot-done", onPlotDone);
          removeChatReactionListener = () => {
            window.removeEventListener("resize", onResize);
            window.removeEventListener("portfolio:chat-reaction", onChatReaction);
            window.removeEventListener("portfolio:plot-done", onPlotDone);
          };
        }
      });

      let mouse = { x: 0, y: 0 },
        interpolation = { x: 0.1, y: 0.2 };

      const onMouseMove = (event: MouseEvent) => {
        handleMouseMove(event, (x, y) => (mouse = { x, y }));
      };
      let debounce: ReturnType<typeof setTimeout> | undefined;
      const onTouchStart = (event: TouchEvent) => {
        const element = event.target as HTMLElement;
        debounce = setTimeout(() => {
          element?.addEventListener("touchmove", (e: TouchEvent) =>
            handleTouchMove(e, (x, y) => (mouse = { x, y }))
          );
        }, 200);
      };

      const onTouchEnd = () => {
        handleTouchEnd((x, y, interpolationX, interpolationY) => {
          mouse = { x, y };
          interpolation = { x: interpolationX, y: interpolationY };
        });
      };

      document.addEventListener("mousemove", onMouseMove);
      const landingDiv = document.getElementById("landingDiv");
      if (landingDiv) {
        landingDiv.addEventListener("touchstart", onTouchStart);
        landingDiv.addEventListener("touchend", onTouchEnd);
      }
      // Screen-space box around the robot, from its skeleton: bones move with
      // every animation, so the box follows the pose rather than a static
      // bind-pose bound. Read by inference/RobotDetection.tsx.
      const bonePos = new THREE.Vector3();
      const measureRobot = () => {
        if (!bones.length) return;
        const rect = renderer.domElement.getBoundingClientRect();
        if (!rect.width || !rect.height) {
          robotBox.visible = false;
          return;
        }
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const bone of bones) {
          bone.getWorldPosition(bonePos).project(camera);
          const x = rect.left + ((bonePos.x + 1) / 2) * rect.width;
          const y = rect.top + ((1 - bonePos.y) / 2) * rect.height;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        const w = maxX - minX;
        const h = maxY - minY;
        // Bones stop at the joints: pad for the oversized head shell above
        // the head bone (about half the skeleton's height again) and the
        // hands and feet past their last joints.
        const box = {
          x: minX - w * 0.1,
          y: minY - h * 0.55,
          w: w * 1.2,
          h: h * 1.61,
        };
        Object.assign(robotBox, box);
        if (fingerBone) {
          (fingerBone as THREE.Object3D).getWorldPosition(bonePos).project(camera);
          robotHand.x = rect.left + ((bonePos.x + 1) / 2) * rect.width;
          robotHand.y = rect.top + ((1 - bonePos.y) / 2) * rect.height;
          robotHand.visible =
            robotHand.x > 0 &&
            robotHand.y > 0 &&
            robotHand.x < window.innerWidth &&
            robotHand.y < window.innerHeight;
        }
        robotBox.visible =
          box.x + box.w > 0 &&
          box.y + box.h > 0 &&
          box.x < window.innerWidth &&
          box.y < window.innerHeight;
      };

      const animate = () => {
        requestAnimationFrame(animate);
        if (headBone) {
          handleHeadRotation(
            headBone,
            mouse.x,
            mouse.y,
            interpolation.x,
            interpolation.y,
            THREE.MathUtils.lerp
          );
        }
        const delta = clock.getDelta();
        if (mixer) {
          mixer.update(delta);
        }
        // After the mixer, never before: it restores bone state on update.
        poseTick?.();
        renderer.render(scene, camera);
        measureRobot();
      };
      animate();
      return () => {
        cancelled = true;
        robotBox.visible = false;
        robotHand.visible = false;
        // Stop this instance's progress counter. StrictMode runs this effect
        // twice, and without it the discarded run's interval keeps ticking for
        // the life of the page, overwriting the live loader's percentage.
        progress.stop();
        clearTimeout(debounce);
        removeHoverListener?.();
        removeChatReactionListener?.();
        scene.clear();
        renderer.dispose();
        if (canvasElement.contains(renderer.domElement)) {
          canvasElement.removeChild(renderer.domElement);
        }
        document.removeEventListener("mousemove", onMouseMove);
        if (landingDiv) {
          landingDiv.removeEventListener("touchstart", onTouchStart);
          landingDiv.removeEventListener("touchend", onTouchEnd);
        }
      };
    }
  }, [setLoading]);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
