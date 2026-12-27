import {
  advanceDirection,
  advanceRoute,
  clamp,
  coordinates,
  nearestPath,
  nodePosition,
  planRoute,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type Vector,
  type VillagePosition,
  type WalkStep,
} from '../../model/village-path';
import type { VillageDestination } from '../../model/village-destinations';
import { drawRabbit } from './village-rabbit';

const KEYS: Record<string, Vector> = {
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
};
interface ControllerOptions {
  viewport: HTMLElement;
  scene: HTMLElement;
  player: HTMLElement;
  canvas: HTMLCanvasElement;
  marker: HTMLElement;
  destinations: VillageDestination[];
  onStart: () => void;
  onArrival: (href: string) => void;
  canUseKeyboard: () => boolean;
}

export function createVillageWalkController({
  viewport,
  scene,
  player,
  canvas,
  marker,
  destinations,
  onStart,
  onArrival,
  canUseKeyboard,
}: ControllerOptions) {
  let current = nodePosition('spawn');
  let steps: WalkStep[] = [];
  let arrival: string | undefined;
  const held = new Set<string>();
  let animation = 0,
    lastTime = 0,
    walkTime = 0,
    cameraX = 0;
  let facing: 'left' | 'right' | 'up' | 'down' = 'down';
  let lastPose = '';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const landmarks = new Map(
    Array.from(scene.querySelectorAll<HTMLElement>('[data-destination]')).map(element => [
      element.dataset.destination,
      element,
    ])
  );
  let lastNearby: string | undefined;
  let lastEnterable: string | undefined;
  const stopRoute = () => {
    steps = [];
    arrival = undefined;
    marker.hidden = true;
  };
  const nearby = (radius = 27) => {
    const [x, y] = coordinates(current);
    return destinations.find(destination => {
      const [dx, dy] = coordinates(nodePosition(destination.node));
      return Math.hypot(x - dx, y - dy) < radius;
    });
  };
  function updateLandmarks() {
    const close = nearby(112)?.id;
    const enterable = !steps.length && !held.size ? nearby()?.id : undefined;
    if (close !== lastNearby) {
      if (lastNearby) landmarks.get(lastNearby)?.removeAttribute('data-nearby');
      if (close) landmarks.get(close)?.setAttribute('data-nearby', 'true');
      lastNearby = close;
    }
    if (enterable !== lastEnterable) {
      if (lastEnterable) landmarks.get(lastEnterable)?.removeAttribute('data-enterable');
      if (enterable) landmarks.get(enterable)?.setAttribute('data-enterable', 'true');
      lastEnterable = enterable;
    }
  }
  function paint(dt: number, dx = 0, dy = 0, immediate = false) {
    const [x, y] = coordinates(current);
    const moving = Math.hypot(dx, dy) > 0.02;
    if (moving) {
      facing = Math.abs(dx) > Math.abs(dy) * 0.85 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      walkTime += dt;
    } else walkTime = 0;
    const step = moving && !motion.matches ? (Math.floor(walkTime * 10) % 2) + 1 : 0;
    const pose = facing + step;
    if (pose !== lastPose) {
      drawRabbit(canvas, facing, step);
      lastPose = pose;
    }
    player.style.left = `${(x / WORLD_WIDTH) * 100}%`;
    player.style.top = `${(y / WORLD_HEIGHT) * 100}%`;
    player.style.setProperty(
      '--hop',
      moving && !motion.matches ? `${-Math.abs(Math.sin(walkTime * 20)) * 3}px` : '0px'
    );
    const width = scene.offsetWidth,
      height = scene.offsetHeight,
      scale = width / WORLD_WIDTH;
    const follow = viewport.clientWidth < 1000 && width > viewport.clientWidth + 10;
    const targetX = follow
      ? clamp(viewport.clientWidth / 2 - x * scale, viewport.clientWidth - width, 0)
      : (viewport.clientWidth - width) / 2;
    cameraX = immediate || motion.matches ? targetX : cameraX + (targetX - cameraX) * Math.min(1, dt * 12);
    scene.style.transform = `translate(${cameraX.toFixed(2)}px, ${(viewport.clientHeight - height) / 2}px)`;
    updateLandmarks();
    return Math.abs(targetX - cameraX) > 0.3;
  }
  function schedule() {
    if (!animation) {
      lastTime = 0;
      animation = requestAnimationFrame(frame);
    }
  }
  function frame(now: number) {
    animation = 0;
    const dt = lastTime ? Math.min(0.045, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    const [oldX, oldY] = coordinates(current);
    let x = 0,
      y = 0;
    for (const key of held) {
      const vector = KEYS[key];
      x += vector[0];
      y += vector[1];
    }
    if (x || y) {
      const length = Math.hypot(x, y);
      current = advanceDirection(current, [x / length, y / length], 205 * dt);
    } else if (steps.length) {
      const result = advanceRoute(current, steps, 285 * dt);
      current = result.position;
      steps = result.steps;
      if (!steps.length) {
        const href = arrival;
        stopRoute();
        if (href) onArrival(href);
      }
    }
    const [nx, ny] = coordinates(current);
    const cameraMoving = paint(dt, nx - oldX, ny - oldY);
    if (held.size || steps.length || cameraMoving) animation = requestAnimationFrame(frame);
    else paint(0, 0, 0);
  }
  function navigate(target: VillagePosition, href?: string) {
    held.clear();
    stopRoute();
    onStart();
    viewport.focus({ preventScroll: true });
    if (motion.matches) {
      current = target;
      paint(0, 0, 0, true);
      if (href) onArrival(href);
      return;
    }
    steps = planRoute(current, target);
    arrival = href;
    if (!steps.length) {
      current = target;
      stopRoute();
      if (href) onArrival(href);
      paint(0);
      return;
    }
    const [x, y] = coordinates(target);
    marker.style.left = `${(x / WORLD_WIDTH) * 100}%`;
    marker.style.top = `${(y / WORLD_HEIGHT) * 100}%`;
    marker.hidden = false;
    schedule();
  }
  function visit(destination: VillageDestination) {
    navigate(nodePosition(destination.node), destination.href);
  }
  function click(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest('a,button')) return;
    const rect = scene.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * WORLD_WIDTH,
      y = ((event.clientY - rect.top) / rect.height) * WORLD_HEIGHT;
    const destination = destinations.find(
      ({ area: [left, top, right, bottom] }) => x >= left && x <= right && y >= top && y <= bottom
    );
    if (destination) {
      visit(destination);
      return;
    }
    const target = nearestPath(x, y);
    if (target && target.distance < 42) navigate(target);
  }
  function keydown(event: KeyboardEvent) {
    if (document.querySelector('[role="dialog"]') || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
      return;
    if (
      event.target instanceof Element &&
      event.target.closest('input,textarea,select,button,a,[contenteditable="true"]')
    )
      return;
    if (!canUseKeyboard()) return;
    if (event.key === 'Enter' && !event.repeat && !steps.length) {
      const destination = nearby();
      if (destination) {
        event.preventDefault();
        held.clear();
        onArrival(destination.href);
      }
      return;
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (!KEYS[key]) return;
    event.preventDefault();
    if (!held.size) {
      stopRoute();
      onStart();
      viewport.focus({ preventScroll: true });
    }
    held.add(key);
    schedule();
  }
  function keyup(event: KeyboardEvent) {
    held.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
  }
  function blur() {
    held.clear();
  }
  function resize() {
    paint(0, 0, 0, true);
  }
  function cancel() {
    held.clear();
    stopRoute();
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    paint(0, 0, 0, true);
  }
  scene.addEventListener('click', click);
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', blur);
  window.addEventListener('resize', resize);
  resize();
  return {
    visit,
    cancel,
    destroy() {
      cancel();
      scene.removeEventListener('click', click);
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
      window.removeEventListener('resize', resize);
    },
  };
}
