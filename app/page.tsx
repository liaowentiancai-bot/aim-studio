'use client';

import { useState } from 'react';
import TrainingArena from '@/components/training-arena';
import { Crosshair, ScanLine, Grid2X2, ArrowUpRight, ChevronDown, ChevronRight, Focus, SlidersHorizontal, Check, MoveRight, Circle, Keyboard, Zap } from 'lucide-react';

export const categories = [
  { id: 'flick', name: '定位', en: 'FLICKING', icon: Crosshair, description: '从看到目标，到精准命中。', detail: '练习快速移动鼠标，并准确停在目标上。', modes: [
    { id: 'classic', name: '经典点射', en: 'SINGLE SHOT', tag: '基础入门', desc: '单个目标随机出现，找到节奏，精准点击。', skill: '反应 · 定位' },
    { id: 'six', name: '六球切换', en: 'TARGET SWITCH', tag: '连续定位', desc: '在六个目标间快速切换，保持稳定的命中率。', skill: '切换 · 速度' },
    { id: 'precision', name: '小球精准', en: 'PRECISION', tag: '精度进阶', desc: '更小的目标，更细的控制，让每次点击更准确。', skill: '精度 · 微调' },
  ] },
  { id: 'track', name: '跟枪', en: 'TRACKING', icon: ScanLine, description: '跟上目标，保持稳定。', detail: '持续将准星保持在移动目标内，无需点击。', modes: [
    { id: 'horizontal', name: '水平跟随', en: 'HORIZONTAL', tag: '基础入门', desc: '跟随左右移动的小球，练习平滑的水平控制。', skill: '平滑 · 稳定' },
    { id: 'orbit', name: '环绕跟随', en: 'ORBIT', tag: '多向控制', desc: '跟随环绕运动的目标，协调横向与纵向移动。', skill: '协调 · 控制' },
    { id: 'reactive', name: '变速追踪', en: 'REACTIVE', tag: '动态进阶', desc: '目标不断变速变向，及时修正你的跟随节奏。', skill: '反应 · 追踪' },
  ] },
  { id: 'focus', name: '微调专注', en: 'FOCUS', icon: Grid2X2, description: '让目光集中，让动作从容。', detail: '按从小到大的顺序点击数字，完成舒尔特方块。', modes: [
    { id: 'schulte3', name: '舒尔特 3 × 3', en: 'SCHULTE · 9', tag: '轻松热身', desc: '依次找到 1 到 9，用一小轮练习进入专注状态。', skill: '热身 · 注意力' },
    { id: 'schulte4', name: '舒尔特 4 × 4', en: 'SCHULTE · 16', tag: '专注练习', desc: '在十六个数字中保持搜索节奏，减少无效移动。', skill: '搜索 · 协调' },
    { id: 'schulte5', name: '舒尔特 5 × 5', en: 'SCHULTE · 25', tag: '专注进阶', desc: '依次点击 1 到 25，挑战你的视觉搜索与耐心。', skill: '专注 · 精细控制' },
  ] },
];

export default function Home() {
  const [busy, setBusy] = useState(false);
  const [categoryId, setCategoryId] = useState('flick');
  const [modeId, setModeId] = useState('classic');
  const [duration, setDuration] = useState(60);
  const [difficulty, setDifficulty] = useState(1);
  const category = categories.find(c => c.id === categoryId)!;
  const mode = category.modes.find(m => m.id === modeId)!;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="AIM STUDIO 首页"><span className="brand-symbol"><Crosshair size={25}/></span><span>AIM<span className="brand-light">STUDIO</span><small>专注每一次瞄准</small></span></a>
        <div className="nav-label">训练空间 <span>WORKSPACE</span></div>
        <nav aria-label="训练分类">{categories.map(cat => <div className="nav-group" key={cat.id}>
          <button disabled={busy} className={`nav-category ${categoryId === cat.id ? 'expanded' : ''}`} onClick={() => {setCategoryId(cat.id); setModeId(cat.modes[0].id);}} aria-expanded={categoryId === cat.id}>
            <cat.icon size={19}/><span>{cat.name}</span><span className="nav-number">03</span>{categoryId === cat.id ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}
          </button>
          {categoryId === cat.id && <div className="subnav">{cat.modes.map(m => <button disabled={busy} key={m.id} className={modeId === m.id ? 'selected' : ''} onClick={() => setModeId(m.id)}><span className="nav-dot"/>{m.name}{modeId === m.id && <span className="selection-dot"/>}</button>)}</div>}
        </div>)}</nav>
        <div className="sidebar-bottom"><div className="ready-badge"><span/> 随时开始，轻装上阵</div><p>无需注册 · 无需下载</p><div className="version"><span>AIM STUDIO</span><span>v1.0</span></div></div>
      </aside>
      <main className="main">
        <header className="topbar"><div>训练空间 <ChevronRight size={14}/><span>{category.name}</span></div><span className="top-status"><span/> {busy ? '训练进行中' : '训练场已就绪'}</span></header>
        <div className="workspace">
          <div className="page-heading"><div><div className="eyebrow"><span/> {category.en} LAB <span className="eyebrow-slash">/</span> 0{categories.indexOf(category)+1}</div><h1>{category.name}训练<span>.</span></h1><p>{category.description}</p></div><div className="heading-note"><Focus size={19}/><span>一次只专注一件事<br/><strong>让下一次，比上一次更准。</strong></span></div></div>
          <div className="training-layout">
            <TrainingArena category={categoryId} mode={modeId} duration={duration} difficulty={difficulty} name={mode.name} en={mode.en} onBusy={setBusy}/>
            <aside className="settings-panel"><div className="settings-heading"><SlidersHorizontal size={17}/><h2>训练设置</h2></div>{categoryId === 'focus' ? <div className="focus-settings"><span>计时方式</span><strong>正向计时</strong><p>从 1 开始依次点击数字，完成全部方格即结束。</p><div className="focus-size">{modeId === 'schulte3' ? '3 × 3' : modeId === 'schulte4' ? '4 × 4' : '5 × 5'}<small>舒尔特方块</small></div></div> : <><div className="setting-field"><label>训练时长<span>SECONDS</span></label><div className="segmented">{[30,60,120].map(n => <button disabled={busy} key={n} className={duration === n ? 'active' : ''} onClick={() => setDuration(n)}>{n}<small>s</small></button>)}</div></div><div className="setting-field"><label>训练难度<span>LEVEL</span></label><div className="difficulty-options">{['轻松','标准','挑战'].map((s,i) => <button disabled={busy} key={s} className={difficulty===i?'active':''} onClick={() => setDifficulty(i)}><span className="level-bars">{[0,1,2].map(b=><i key={b} className={b<=i?'filled':''}/>)}</span>{s}{difficulty===i && <Check size={15}/>}</button>)}</div></div></>}<div className="settings-tip"><Zap size={17}/><div><strong>先求稳，再求快</strong><p>{category.detail}</p></div></div><div className="session-label"><span className="session-dot"/>{busy ? '训练中，暂停后可返回设置' : '准备好就开始'}</div></aside>
          </div>
          <section className="modes-section"><div className="section-heading"><h2>选择训练项目 <span>03</span></h2><p>找到适合你的练习节奏</p></div><div className="mode-grid">{category.modes.map((m,i)=><button disabled={busy} key={m.id} className={`mode-card ${modeId===m.id?'active':''}`} onClick={()=>setModeId(m.id)}><div className={`mode-art art-${i} ${categoryId}`}>
            {categoryId==='focus'?<div className="mini-grid" style={{gridTemplateColumns:`repeat(${i+3},1fr)`}}>{Array.from({length:(i+3)**2},(_,n)=><i key={n}>{n===0?'1':''}</i>)}</div>:categoryId==='track'?<><span className="tracking-line"/><span className="small-target"/><MoveRight className="track-arrow" size={25}/></>:<>{Array.from({length:i===1?6:3},(_,n)=><span key={n} className={`small-target ball-${n}`}/>)}</>}
            <span className="art-index">0{i+1}</span>{modeId===m.id && <span className="card-selected"><Check size={13}/>当前选择</span>}</div><div className="mode-body"><div className="mode-title"><h3>{m.name}</h3><ArrowUpRight size={18}/></div><p>{m.desc}</p><div className="mode-meta"><span>{m.tag}</span><span>{m.skill}</span></div></div></button>)}</div></section>
          <footer className="workspace-footer"><span><Circle size={12}/> 少一点干扰，多一点专注。</span><span><Keyboard size={15}/> 为鼠标与键盘而设计</span></footer>
        </div>
      </main>
    </div>
  );
}


