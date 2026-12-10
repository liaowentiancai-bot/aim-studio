'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Crosshair, Maximize2, Minimize2, MousePointer2, Pause, Play, RotateCcw, Timer, ArrowLeft, Trophy } from 'lucide-react';
import { accuracy, advanceSession, clickNumber, createSession, isInside, newTarget, schulteSize, targetRadius, trackingPosition, type TrainingConfig, type Session } from '@/lib/training';

type Phase = 'idle' | 'countdown' | 'running' | 'paused' | 'done';
type Props = TrainingConfig & { name: string; en: string; onBusy: (busy: boolean) => void };
const emptyView = {elapsed: 0, hits: 0, shots: 0, onTarget: 0, nextNumber: 1};
export default function TrainingArena(props: Props) {
  const { category, mode, duration, difficulty, name, en, onBusy } = props;
  const config = useRef<TrainingConfig>({category, mode, duration, difficulty});
  config.current = {category, mode, duration, difficulty};
  const panel = useRef<HTMLElement>(null);
  const arena = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<Phase>('idle');
  const resumePhase = useRef<Phase>('running');
  const session = useRef<Session | null>(null);
  const dimensions = useRef({width: 600, height: 330});
  const pointer = useRef<{x: number; y: number} | null>(null);
  const countdownLeft = useRef(3);
  const lastTime = useRef(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [view, setView] = useState(emptyView);
  const [countdown, setCountdown] = useState(3);
  const [full, setFull] = useState(false);
  const [notice, setNotice] = useState('');
  const [wrong, setWrong] = useState<number | null>(null);
  const changePhase = useCallback((next: Phase) => {
    phaseRef.current = next; setPhase(next); lastTime.current = performance.now();
    onBusy(next === 'running' || next === 'countdown' || next === 'paused');
  }, [onBusy]);
  const start = useCallback(() => {
    session.current = createSession(config.current, dimensions.current.width, dimensions.current.height);
    setView({...session.current}); countdownLeft.current = 3; setCountdown(3); setWrong(null); pointer.current = null; setNotice(''); changePhase('countdown');
    (document.activeElement as HTMLElement | null)?.blur();
  }, [changePhase]);
  const pause = useCallback(() => {
    if (phaseRef.current === 'running' || phaseRef.current === 'countdown') {
      resumePhase.current = phaseRef.current; pointer.current = null; changePhase('paused');
    }
  }, [changePhase]);
  const resume = useCallback(() => { setNotice(''); changePhase(resumePhase.current); }, [changePhase]);
  const finish = useCallback(() => { if (session.current) setView({...session.current}); changePhase('done'); }, [changePhase]);
  const reset = useCallback(() => { session.current = null; setView(emptyView); setNotice(''); changePhase('idle'); }, [changePhase]);
  useEffect(() => { reset(); }, [mode, duration, difficulty, reset]);
  useEffect(() => {
    const observer = new ResizeObserver(entries => {
      const rect = entries[0].contentRect;
      dimensions.current = {width: rect.width, height: rect.height};
      pointer.current = null;
    });
    if (arena.current) observer.observe(arena.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (phase !== 'countdown' && phase !== 'running') return;
    let frame = 0;
    lastTime.current = performance.now();
    const tick = (now: number) => {
      const delta = Math.max(0, (now - lastTime.current)/1000); lastTime.current = now;
      if (phaseRef.current === 'countdown') {
        countdownLeft.current -= delta; setCountdown(Math.max(1, Math.ceil(countdownLeft.current)));
        if (countdownLeft.current <= 0) changePhase('running');
      } else if (phaseRef.current === 'running' && session.current) {
        const ended = advanceSession(session.current, config.current, delta, pointer.current, dimensions.current.width, dimensions.current.height);
        setView({...session.current}); if (ended) { finish(); return; }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, changePhase, finish]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (['INPUT','SELECT','TEXTAREA'].includes(target.tagName)) return;
      if (event.key === 'Escape') { event.preventDefault(); pause(); }
      if (event.key === 'Enter' && target.tagName !== 'BUTTON' && target.tagName !== 'A') {
        event.preventDefault();
        if (phaseRef.current === 'idle' || phaseRef.current === 'done') start();
        else if (phaseRef.current === 'paused') resume();
      }
    };
    const onHidden = () => { if (document.hidden) pause(); };
    const onFull = () => { setFull(document.fullscreenElement === panel.current); pointer.current = null; };
    window.addEventListener('keydown', onKey); window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', onHidden); document.addEventListener('fullscreenchange', onFull);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('blur', pause); document.removeEventListener('visibilitychange', onHidden); document.removeEventListener('fullscreenchange', onFull); };
  }, [pause, resume, start]);
  useEffect(() => {
    if (wrong === null) return;
    const timer = setTimeout(() => setWrong(null), 250); return () => clearTimeout(timer);
  }, [wrong]);
  useEffect(() => {
    const context = (document as Document & {modelContext?: {registerTool: (tool: unknown, options: {signal: AbortSignal}) => unknown}}).modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    try {
      Promise.resolve(context.registerTool({name: 'start_selected_training', description: 'Start the currently selected aim training with a three-second countdown. Does not simulate playing or complete a session.', inputSchema: {type: 'object', properties: {}, additionalProperties: false}, annotations: {readOnlyHint: false}, execute: async (input: unknown) => {
        if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length) throw new Error('Expected an empty object.');
        if (!['idle','done'].includes(phaseRef.current)) throw new Error('A training session is already active.');
        start(); await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        return {status: phaseRef.current, ...config.current};
      }}, {signal: lifecycle.signal})).catch(() => {});
    } catch { /* The training remains available without WebMCP. */ }
    return () => lifecycle.abort();
  }, [start]);
  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (panel.current?.requestFullscreen) await panel.current.requestFullscreen();
      else setNotice('当前浏览器暂不支持全屏，可直接在训练场练习。');
    } catch { setNotice('暂时无法进入全屏，可直接在训练场练习。'); }
  };
  const shot = (index: number | null) => {
    if (phaseRef.current !== 'running' || !session.current || category !== 'flick') return;
    const s = session.current; s.shots++;
    if (index !== null) {
      s.hits++;
      s.targets[index] = newTarget(s.targets.filter((_, i) => i !== index), dimensions.current.width, dimensions.current.height, targetRadius(config.current));
    }
    setView({...s});
  };
  const numberClick = (number: number) => {
    if (phaseRef.current !== 'running' || !session.current) return;
    const correct = clickNumber(session.current, number);
    if (!correct) setWrong(number); else setWrong(null);
    setView({...session.current});
    if (session.current.nextNumber > session.current.numbers.length) finish();
  };
  const running = phase === 'running';
  const idle = phase === 'idle';
  const size = schulteSize(mode);
  const radius = targetRadius(config.current);
  const tracked = trackingPosition(mode, view.elapsed, difficulty);
  const onTarget = isInside(pointer.current, tracked, dimensions.current.width, dimensions.current.height, radius);
  const percent = category === 'track' ? accuracy(view.onTarget, view.elapsed) : accuracy(view.hits, view.shots);
  const clock = category === 'focus' ? view.elapsed.toFixed(1) : Math.max(0, Math.ceil(duration - view.elapsed)).toString().padStart(2, '0');
  return <section className={`training-panel ${full ? 'is-fullscreen' : ''}`} ref={panel} aria-label="训练场">
    <div className="panel-bar"><div><span className="live-dot"/>{name}<span className="panel-mode">{en}</span></div>{idle ? <span className="preview-label">训练预览</span> : <div className="live-metrics"><span><Timer size={14}/><b>{clock}</b><small>s</small></span><span>{category === 'focus' ? `下一个 ${Math.min(view.nextNumber, size*size)}` : `${percent}% ${category === 'track' ? '跟随率' : '命中率'}`}</span>{(running || phase === 'countdown') && <button onClick={pause} aria-label="暂停训练"><Pause size={16}/></button>}</div>}</div>
    <div className={`arena ${idle ? 'preview' : 'playing'} ${category}`} ref={arena} onPointerDown={event => {
      if (event.button !== 0) return;
      if (category === 'flick' && event.target === event.currentTarget) {event.preventDefault(); shot(null);}
      if (category === 'track') {const r = event.currentTarget.getBoundingClientRect(); pointer.current = {x:event.clientX-r.left,y:event.clientY-r.top};}
    }} onPointerMove={event => { const r = event.currentTarget.getBoundingClientRect(); pointer.current = {x:event.clientX-r.left,y:event.clientY-r.top}; }} onPointerLeave={() => {pointer.current=null;}} onPointerUp={event => {if(event.pointerType !== 'mouse') pointer.current=null;}} onPointerCancel={()=>{pointer.current=null;}} onContextMenu={event => event.preventDefault()}>
      <div className="arena-guide horizontal"/><div className="arena-guide vertical"/>
      {idle && <>{category === 'focus' ? <div className="preview-grid" aria-hidden="true">{[7,2,9,4,1,6,3,8,5].map(n => <span key={n} className={n === 1 ? 'highlight' : ''}>{n}</span>)}</div> : <><span className="ghost-target target-a"/><span className="ghost-target target-b"/><span className="ghost-target target-c"/><div className="hero-target"><span/><Crosshair size={28}/></div><span className="ghost-target target-d"/></>}
        <div className="arena-corner top-left"/><div className="arena-corner bottom-right"/><span className="arena-caption">{category === 'focus' ? 'FIND YOUR FOCUS' : 'FIND YOUR RHYTHM'}</span>
        <div className="preview-start"><button className="primary-button" onClick={start}><Play size={17} fill="currentColor"/>开始训练<kbd>↵</kbd></button><span>{category === 'track' ? '移动鼠标，持续跟随目标' : category === 'focus' ? '从 1 开始，依次点击数字' : '点击目标，开始你的下一次进步'}</span></div></>}
      {running && category === 'flick' && session.current?.targets.map((target, i) => <button key={i} className="game-target" style={{left:`${target.x*100}%`,top:`${target.y*100}%`,width:radius*2,height:radius*2}} aria-label={`目标 ${i+1}`} onPointerDown={event=>{event.stopPropagation(); if(event.button===0){event.preventDefault();shot(i);}}}/>) }
      {running && category === 'track' && <div aria-label="移动目标" className={`game-target tracking-target ${onTarget?'on-target':''}`} style={{left:`${tracked.x*100}%`,top:`${tracked.y*100}%`,width:radius*2,height:radius*2}}><span/></div>}
      {running && category === 'focus' && <div className="schulte-board" style={{gridTemplateColumns:`repeat(${size},1fr)`}}>{session.current?.numbers.map(n=><button key={n} disabled={n<view.nextNumber} className={`${n<view.nextNumber?'completed':''} ${wrong===n?'wrong':''}`} aria-label={`数字 ${n}`} onClick={()=>numberClick(n)}>{n<view.nextNumber?<Check size={18}/>:n}</button>)}</div>}
      {phase === 'countdown' && <div className="game-overlay countdown-overlay" role="status"><span className="eyebrow">READY TO FOCUS</span><strong className="countdown-number">{countdown}</strong><p>{category==='track'?'将鼠标放入目标，移动跟随':category==='focus'?'从 1 开始，按顺序点击数字':'准备点击出现的绿色目标'}</p><button className="text-button" onClick={pause}>暂停准备</button></div>}
      {phase === 'paused' && <div className="game-overlay" role="status"><div className="overlay-icon"><Pause size={23}/></div><h2>休息一下，节奏还在。</h2><p>计时已暂停，准备好后继续。</p><button className="primary-button" onClick={resume}><Play size={16}/>继续训练</button><button className="text-button" onClick={reset}><ArrowLeft size={14}/>返回设置</button></div>}
      {phase === 'done' && <div className="game-overlay result-overlay" role="status"><div className="result-heading"><Trophy size={20}/><h2>本轮训练完成</h2><span>{name}</span></div><div className="result-primary"><strong>{category==='focus'?view.elapsed.toFixed(2):category==='track'?percent:view.hits}</strong><span>{category==='focus'?'秒 · 完成用时':category==='track'?'% · 有效跟随率':'次 · 成功命中'}</span></div><div className="result-stats"><div><b>{category==='track'?view.onTarget.toFixed(1)+' s':percent+'%'}</b><span>{category==='track'?'有效跟随时间':'点击准确率'}</span></div><div><b>{category==='track'?view.elapsed.toFixed(1)+' s':view.shots-view.hits}</b><span>{category==='track'?'训练时长':'误点次数'}</span></div><div><b>{category==='focus'?size*size:category==='track'?(view.elapsed-view.onTarget).toFixed(1)+' s':(view.elapsed/Math.max(view.hits,1)).toFixed(2)+' s'}</b><span>{category==='focus'?'完成方格':category==='track'?'脱离目标时间':view.hits?'平均每次命中用时':'本轮未命中'}</span></div></div><div className="result-actions"><button className="text-button" onClick={reset}>返回设置</button><button className="primary-button" onClick={start}><RotateCcw size={15}/>再练一次</button></div></div>}
      {running && category!=='focus' && <div className="session-progress" style={{width:`${view.elapsed/duration*100}%`}}/>}
    </div>
    <div className="arena-footer"><span><MousePointer2 size={15}/>{category === 'track' ? '鼠标移动跟随' : '鼠标左键点击'}</span><span><kbd>Esc</kbd> 暂停训练</span><button onClick={toggleFull} aria-label={full?'退出全屏':'全屏训练'}>{full?<Minimize2 size={14}/>:<Maximize2 size={14}/>}<span>{full?'退出全屏':'全屏训练'}</span></button></div>
    {notice && <p className="arena-notice" role="status">{notice}</p>}
  </section>;
}
