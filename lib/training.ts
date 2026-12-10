export type Point = { x: number; y: number };
export type TrainingConfig = { category: string; mode: string; duration: number; difficulty: number };
export function accuracy(hits: number, shots: number) { return shots > 0 ? Math.round(hits / shots * 100) : 0; }
export function schulteSize(mode: string) { return mode === 'schulte5' ? 5 : mode === 'schulte4' ? 4 : 3; }
export function shuffledNumbers(size: number, random = Math.random) {
  const values = Array.from({length: size * size}, (_, i) => i + 1);
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
export function targetRadius(config: TrainingConfig) {
  return (config.category === 'track' ? [28, 23, 18] : config.mode === 'precision' ? [13, 10, 7] : [24, 19, 14])[config.difficulty];
}
export function newTarget(others: Point[], width: number, height: number, radius: number, random = Math.random): Point {
  const marginX = (radius + 15) / width, marginY = (radius + 15) / height;
  let candidate = {x: .5, y: .5};
  for (let attempt = 0; attempt < 200; attempt++) {
    candidate = { x: marginX + random() * (1 - 2 * marginX), y: marginY + random() * (1 - 2 * marginY) };
    if (others.every(p => Math.hypot((p.x - candidate.x)*width, (p.y-candidate.y)*height) > radius * 2 + 18)) return candidate;
  }
  return candidate;
}
export function trackingPosition(mode: string, elapsed: number, difficulty: number): Point {
  const t = elapsed * [.7, 1, 1.45][difficulty];
  if (mode === 'horizontal') return {x: .5 + .34 * Math.sin(t * 1.65), y: .5};
  if (mode === 'orbit') return {x: .5 + .30 * Math.cos(t * 1.35), y: .5 + .28 * Math.sin(t * 1.35)};
  return {x: .5 + .30 * Math.sin(t * 1.8 + .8 * Math.sin(t * .85)), y: .5 + .27 * Math.sin(t * 1.1 + .65 * Math.sin(t * 1.9))};
}
export function isInside(pointer: Point | null, target: Point, width: number, height: number, radius: number) {
  return pointer !== null && Math.hypot(pointer.x - target.x * width, pointer.y - target.y * height) <= radius;
}
export function createSession(config: TrainingConfig, width: number, height: number) {
  const targets: Point[] = [];
  for (let i = 0; i < (config.mode === 'six' ? 6 : 1); i++) targets.push(newTarget(targets, width, height, targetRadius(config)));
  return { elapsed: 0, hits: 0, shots: 0, onTarget: 0, nextNumber: 1, numbers: shuffledNumbers(schulteSize(config.mode)), targets };
}
export type Session = ReturnType<typeof createSession>;
export function advanceSession(session: Session, config: TrainingConfig, delta: number, pointer: Point | null, width: number, height: number) {
  const actualDelta = config.category === 'focus' ? Math.max(0, delta) : Math.max(0, Math.min(delta, config.duration - session.elapsed));
  if (config.category === 'track') {
    const steps = Math.max(1, Math.ceil(actualDelta * 120));
    for (let i = 0; i < steps; i++) {
      const target = trackingPosition(config.mode, session.elapsed + actualDelta * (i + .5) / steps, config.difficulty);
      if (isInside(pointer, target, width, height, targetRadius(config))) session.onTarget += actualDelta / steps;
    }
  }
  session.elapsed += actualDelta;
  return config.category !== 'focus' && session.elapsed >= config.duration;
}
export function clickNumber(session: Session, number: number) {
  if (number < session.nextNumber) return false;
  session.shots++;
  if (number !== session.nextNumber) return false;
  session.hits++;
  session.nextNumber++;
  return true;
}
