import{D as e,rt as t,w as n}from"./index-T-ItgMD3.js";import{o as r,r as i}from"./Handwriting-CDIAnPxt.js";var a=t(),o=new URL(`collector-BWnaftqe.js`,import.meta.url).href,s=`<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>Почерк формул — сбор</title>
<!-- katex -->
<style>
  :root {
    --bg: #f2f2f7; --card: #fff; --label: #1d1d1f; --secondary: #6e6e73; --tertiary: #8e8e93;
    --fill: rgba(118,118,128,.12); --separator: rgba(60,60,67,.18); --track: #d1d1d6;
    --accent: #0071e3; --accent-soft: #eaf3fd; --destructive: #d70015; --ink: #1c2340;
    --shadow: 0 1px 3px rgba(0,0,0,.06), 0 8px 24px rgba(0,0,0,.05);
    --side: max(24px, env(safe-area-inset-left));
    --sheet-bg: #f2f2f7; --sheet-cell: #fff; --seg-on: #fff; --switch-off: #e9e9ea; --dot: #c7c7cc; --chevron: #c4c4c7; --ok: #248a3d;
    --ok-soft: rgba(52,199,89,.14); --bad-soft: rgba(255,59,48,.10);
    /* the canvas reads these too */
    --pen: #1c2340; --guide: rgba(0,0,0,.10); --rule: rgba(0,0,0,.16); --cell-line: #f0f0f3; --faint: rgba(29,43,79,.32);
    --grid: rgba(60,60,67,.13);
    --ease: cubic-bezier(.2,.8,.2,1); --spring: cubic-bezier(.34,1.56,.64,1);
    color-scheme: light dark;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #000; --card: #1c1c1e; --label: #fff; --secondary: #98989f; --tertiary: #8d8d93;
      --fill: rgba(118,118,128,.24); --separator: rgba(84,84,88,.6); --track: #3a3a3c;
      --accent: #0a84ff; --accent-soft: rgba(10,132,255,.18); --destructive: #ff453a; --ink: #e9ecff;
      --shadow: none;
      --sheet-bg: #1c1c1e; --sheet-cell: #2c2c2e; --seg-on: #636366; --switch-off: #39393d; --dot: #48484a; --chevron: #5a5a5e; --ok: #30d158;
      --ok-soft: rgba(48,209,88,.18); --bad-soft: rgba(255,69,58,.16);
      --pen: #eef1ff; --guide: rgba(255,255,255,.14); --rule: rgba(255,255,255,.24); --cell-line: #2c2c2e; --faint: rgba(235,235,245,.36);
      --grid: rgba(235,235,245,.13);
    }
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; background: var(--bg); color: var(--label);
    font: 17px/1.3 -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; overflow: hidden; }
  button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  button:disabled { opacity: .35; cursor: default; }
  [hidden] { display: none !important; }
  svg { display: block; }

  #app { position: relative; height: 100%; display: flex; flex-direction: column;
    padding: max(16px, env(safe-area-inset-top)) var(--side) max(20px, env(safe-area-inset-bottom)); }

  /* The bar: close and back, the two steps, help and settings */
  #top { flex: none; height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 16px; transition: opacity .3s; }
  #top .side { width: 108px; display: flex; gap: 10px; }
  #top .side.end { justify-content: flex-end; }
  .round { width: 44px; height: 44px; border-radius: 22px; background: var(--fill); display: flex; align-items: center; justify-content: center; flex: none;
    transition: transform .15s var(--ease), background .15s; }
  .round:active:not(:disabled) { background: rgba(118,118,128,.28); transform: scale(.92); }
  #steps { flex: 0 1 320px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  #steps .track { height: 4px; border-radius: 2px; background: var(--fill); overflow: hidden; }
  #steps .track i { display: block; height: 100%; width: 0; border-radius: 2px; background: var(--accent); transition: width .5s var(--ease); }
  #steps .name { margin-top: 7px; font-size: 13px; line-height: 16px; font-weight: 500; color: var(--tertiary); text-align: center;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; justify-content: center; gap: 4px; }
  #steps .now .name { color: var(--label); font-weight: 600; }
  #steps .done .name { color: var(--secondary); }

  .view { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; text-align: center; }
  .view.enter { animation: viewIn .5s var(--ease) both; }
  .view.enter.back { animation-name: viewBack; }
  @keyframes viewIn { from { opacity: 0; transform: translateX(24px); } }
  @keyframes viewBack { from { opacity: 0; transform: translateX(-24px); } }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
  @keyframes pop { from { opacity: 0; transform: scale(.96); } }
  h1 { margin: 0; font-size: 34px; line-height: 41px; font-weight: 700; letter-spacing: -.4px; }
  .lead { margin: 10px 0 0; max-width: 560px; font-size: 17px; line-height: 23px; color: var(--secondary); }
  .eyebrow { font-size: 15px; line-height: 20px; font-weight: 600; color: var(--secondary); }
  .note { margin: 0; font-size: 15px; line-height: 20px; color: var(--secondary); }
  .primary { height: 50px; min-width: 120px; padding: 0 24px; border-radius: 25px; background: var(--accent); color: #fff;
    font-size: 17px; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    transition: transform .15s var(--ease), filter .15s, background .2s, color .2s; }
  .primary:active:not(:disabled) { filter: brightness(.92); transform: scale(.98); }
  .primary:disabled { opacity: 1; background: var(--fill); color: var(--tertiary); }
  .primary.wide { width: min(400px, 100%); }
  .plain { min-height: 44px; padding: 0 6px; color: var(--accent); font-size: 17px; }
  .bottom { margin-top: auto; display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }

  /* 0 · Why: a page writing itself, and what happens to what you write */
  #introView { justify-content: center; gap: 0; }
  #demo { position: relative; width: min(500px, 100%); height: 236px; border-radius: 28px; background: var(--card); box-shadow: var(--shadow);
    overflow: hidden; text-align: left; animation: rise .7s var(--ease) both; }
  #demo .paper { position: absolute; inset: 0;
    background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
    background-size: 26px 26px; background-position: -1px 12px; opacity: .8; }
  #demo .line { position: absolute; left: 40px; font: 31px/1 "Bradley Hand", "Noteworthy", "Segoe Print", cursive; color: var(--pen); white-space: nowrap;
    clip-path: inset(-20px 100% -20px 0); }
  #demo .pen { position: absolute; left: 0; top: 0; width: 26px; height: 26px; color: var(--accent); opacity: 0; transform-origin: 2px 24px; }
  #demo .badge { position: absolute; right: 16px; bottom: 14px; padding: 5px 11px; border-radius: 13px; background: var(--fill); color: var(--secondary);
    font-size: 13px; font-weight: 500; opacity: 0; transition: opacity .4s; }
  #demo .badge.on { opacity: 1; }
  #introView h1 { margin-top: 36px; animation: rise .7s .08s var(--ease) both; }
  #introView .lead { animation: rise .7s .14s var(--ease) both; }
  #points { list-style: none; margin: 32px 0 0; padding: 0; width: min(480px, 100%); display: flex; flex-direction: column; gap: 20px; text-align: left; }
  #points li { display: flex; gap: 16px; align-items: flex-start; animation: rise .6s var(--ease) both; }
  #points li:nth-child(1) { animation-delay: .25s; } #points li:nth-child(2) { animation-delay: .35s; } #points li:nth-child(3) { animation-delay: .45s; }
  #points .icon { width: 36px; height: 28px; color: var(--accent); flex: none; display: flex; align-items: flex-start; justify-content: center; padding-top: 1px; }
  #points b { display: block; font-size: 17px; line-height: 22px; font-weight: 600; }
  #points span { display: block; margin-top: 1px; font-size: 15px; line-height: 20px; color: var(--secondary); }
  #introView .bottom { margin-top: 36px; animation: rise .6s .55s var(--ease) both; }

  /* 1 · Conventions: one question at a time */
  #quizView { justify-content: center; padding-bottom: 40px; }
  #quizOpts { margin-top: 48px; display: flex; gap: 24px; width: min(824px, 100%); }
  #quizOpts button { flex: 1; height: 240px; border-radius: 28px; background: var(--card); box-shadow: var(--shadow);
    border: 2px solid transparent; font-size: 52px; color: var(--label); transition: border-color .15s, background .15s, transform .2s var(--ease);
    animation: rise .5s var(--ease) both; }
  #quizOpts button:nth-child(2) { animation-delay: .06s; } #quizOpts button:nth-child(3) { animation-delay: .12s; }
  #quizOpts button:active { transform: scale(.97); }
  #quizOpts button.on { border-color: var(--accent); }
  #quizDots { margin-top: 40px; display: flex; gap: 8px; }
  #quizDots i { width: 8px; height: 8px; border-radius: 4px; background: var(--dot); transition: width .3s ease, background .3s ease; }
  #quizDots i.past { background: var(--accent); }
  #quizDots i.now { width: 24px; background: var(--accent); }
  #quizView .note { position: absolute; left: 0; right: 0; bottom: max(40px, env(safe-area-inset-bottom)); }

  /* 1b · Subjects */
  #subjectsView { padding-top: 40px; }
  #packs { margin-top: 36px; width: min(1032px, 100%); display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
  #packs button { position: relative; flex: 0 0 calc((100% - 48px) / 4); height: 156px; padding: 20px 22px; border-radius: 24px; border: 2px solid var(--card);
    background: var(--card); text-align: left; display: flex; flex-direction: column; justify-content: space-between;
    transition: transform .2s var(--ease), background .15s, border-color .15s; animation: rise .5s var(--ease) both; }
  #packs button:active { transform: scale(.97); }
  #packs button.on { border-color: var(--accent); }
  #packs .sample { font-family: "STIX Two Text", "Times New Roman", serif; font-size: 30px; line-height: 36px; white-space: nowrap; }
  #packs b { display: block; font-size: 17px; line-height: 22px; font-weight: 600; }
  #packs small { display: block; margin-top: 2px; font-size: 13px; line-height: 18px; color: var(--secondary); }
  #packs .tick { position: absolute; right: 16px; top: 16px; width: 24px; height: 24px; border-radius: 12px; border: 1.5px solid var(--dot); transition: background .2s; }
  #packs button.on .tick { border: 0; background: var(--accent) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M7 12.5l3.2 3.2L17 9' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/24px no-repeat; }

  /* 2 · Writing: the formula to copy, your paper under it (beside it for a whole problem) */
  #workView { align-items: stretch; text-align: left; }
  #work { flex: 1; min-height: 0; margin-top: 16px; display: flex; flex-direction: column; gap: 14px; width: min(1032px, 100%); align-self: center; }
  #work.split { display: grid; grid-template-columns: minmax(300px, 36%) 1fr; gap: 18px; width: 100%; }
  #work.enter { animation: viewIn .45s var(--ease) both; }
  #work.enter.back { animation-name: viewBack; }
  #ref { flex: none; position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 4px 0 0; }
  #work.split #ref { padding: 24px 24px 22px; border-radius: 28px; background: var(--card); box-shadow: var(--shadow); align-items: stretch; }
  #chipRow { display: flex; align-items: baseline; justify-content: center; gap: 6px; flex-wrap: wrap; font-size: 15px; line-height: 20px; }
  #work.split #chipRow { justify-content: flex-start; }
  #chip { font-weight: 600; color: var(--secondary); }
  #what { color: var(--tertiary); }
  #what:not(:empty)::before { content: '·'; margin-right: 6px; }
  #formula { min-height: 64px; max-width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 38px; color: var(--label); }
  #work.split #formula { flex: 1; min-height: 0; justify-content: flex-start; align-items: flex-start; padding-top: 22px; }
  #formula .katex-display { margin: 0; }
  #how { font-size: 15px; line-height: 20px; color: var(--tertiary); text-align: center; }
  #work.split #how { text-align: left; }
  #stage { position: relative; flex: 1; min-height: 160px; touch-action: none; }
  #sheet, #live, #review { position: absolute; inset: 0; width: 100%; height: 100%; }
  #live { pointer-events: none; }
  #review { touch-action: none; transition: opacity .3s; }
  /* the review's symbols: a chip each, in its ink's colour */
  #chips { position: absolute; display: flex; gap: 8px; overflow-x: auto; padding: 6px 2px; scrollbar-width: none; touch-action: pan-x; }
  #chips::-webkit-scrollbar { display: none; }
  #chips button { flex: none; min-width: 40px; height: 38px; padding: 0 14px; border-radius: 19px; border: 1.5px solid var(--c);
    background: var(--card); color: var(--c); font: 600 18px -apple-system, system-ui; transition: background .15s, color .15s; }
  #chips button.sel { background: var(--c); color: #fff; }
  #chips button.miss { border-style: dashed; border-color: var(--destructive); color: var(--destructive); }
  #chips button.miss::after { content: '?'; }
  #review.fading { opacity: 0; }

  /* where to start: a placeholder on the first line, still; gone with the first stroke */
  #hint { position: absolute; pointer-events: none; color: var(--tertiary); opacity: .8;
    font-size: 17px; line-height: 22px; white-space: nowrap; transition: opacity .25s; }
  #hint.gone { opacity: 0; }

  /* reading the writing: a light sweeping the card */
  #scan { position: absolute; inset: 0; border-radius: 28px; overflow: hidden; pointer-events: none; }
  #scan::before { content: ''; position: absolute; top: 0; bottom: 0; width: 38%; left: -40%;
    background: linear-gradient(90deg, transparent, var(--fill), transparent); animation: sweep 1.4s ease-in-out infinite; }
  @keyframes sweep { to { left: 102%; } }

  /* a new kind of line: what it is for, over the paper until the pen touches it */
  #blockIntro { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 24px; pointer-events: none; }
  #blockIntro .card { pointer-events: auto; width: min(420px, 100%); padding: 28px 28px 24px; border-radius: 24px; text-align: center;
    background: color-mix(in srgb, var(--card) 92%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.4); backdrop-filter: blur(30px) saturate(1.4);
    box-shadow: 0 12px 40px rgba(0,0,0,.12), 0 0 0 .5px var(--separator); animation: pop .3s var(--ease) both; }
  #blockIntro.leaving .card { animation: none; opacity: 0; transform: scale(.97); transition: opacity .2s, transform .2s var(--ease); }
  #blockIntro .icon { margin: 0 auto; color: var(--accent); display: flex; align-items: center; justify-content: center; }
  #blockIntro h2 { margin: 12px 0 0; font-size: 22px; line-height: 28px; font-weight: 700; letter-spacing: -.2px; }
  #blockIntro .why { margin: 8px 0 0; font-size: 15px; line-height: 20px; color: var(--secondary); }
  #blockIntro .how { margin: 10px 0 0; font-size: 15px; line-height: 20px; color: var(--label); }
  #blockIntro .primary { margin-top: 22px; width: 100%; }

  /* accepted: a check, then the next line slides in */
  #tick { position: absolute; left: 50%; top: 50%; width: 72px; height: 72px; margin: -36px 0 0 -36px; border-radius: 36px; background: var(--ok); color: #fff;
    display: flex; align-items: center; justify-content: center; pointer-events: none; animation: pop .25s var(--ease) both; box-shadow: 0 8px 24px rgba(0,0,0,.12); }
  #tick path { stroke-dasharray: 24; stroke-dashoffset: 24; animation: draw .35s .12s ease-out forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }

  #bar { flex: none; height: 56px; margin: 16px auto 0; width: min(1032px, 100%); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 16px; }
  #work.split + #bar { width: 100%; }
  #bar .lhs { justify-self: start; display: flex; align-items: center; gap: 12px; }
  #bar .rhs { justify-self: end; display: flex; align-items: center; gap: 12px; }
  #bar .mid { text-align: center; }
  #count { font-size: 15px; font-variant-numeric: tabular-nums; color: var(--secondary); } #count b { font-weight: 600; color: var(--label); }
  #status { max-width: 460px; font-size: 15px; line-height: 20px; color: var(--secondary); }
  #status:empty { display: none; }
  #status.ok { color: var(--ok); } #status.bad { color: var(--destructive); }

  /* Done */
  #doneView { justify-content: center; }
  #doneView .mark { width: 88px; height: 88px; animation: pop .4s var(--ease) both; }
  #doneView .mark circle { stroke-dasharray: 280; stroke-dashoffset: 280; animation: draw .7s .1s ease-out forwards; }
  #doneView .mark path { stroke-dasharray: 40; stroke-dashoffset: 40; animation: draw .4s .65s ease-out forwards; }
  #doneView h1 { margin-top: 24px; animation: rise .5s .2s var(--ease) both; }
  #doneView .lead { animation: rise .6s .4s var(--ease) both; }
  #stats { margin-top: 36px; display: flex; gap: 16px; }
  #stats div { width: 160px; padding: 16px 0; border-radius: 18px; background: var(--card); animation: rise .5s var(--ease) both; }
  #stats div:nth-child(1) { animation-delay: .5s; } #stats div:nth-child(2) { animation-delay: .58s; } #stats div:nth-child(3) { animation-delay: .66s; }
  #stats b { display: block; font-size: 28px; line-height: 34px; font-weight: 700; font-variant-numeric: tabular-nums; }
  #stats span { font-size: 15px; line-height: 20px; color: var(--secondary); }
  #doneView .bottom { position: absolute; left: 0; right: 0; bottom: max(32px, env(safe-area-inset-bottom)); gap: 4px; animation: rise .6s .8s var(--ease) both; }

  /* Settings: an inset grouped list */
  dialog { border: 0; padding: 0; border-radius: 28px; background: var(--bg); color: var(--label); width: min(560px, 94vw);
    max-height: min(780px, 94vh); box-shadow: 0 30px 80px rgba(0,0,0,.25); overflow: hidden; background: var(--sheet-bg); }
  dialog[open] { animation: pop .25s var(--ease) both; }
  dialog::backdrop { background: rgba(0,0,0,.28); }
  .sheetBody { padding: 14px 20px 22px; max-height: min(780px, 94vh); overflow-y: auto; }
  .navbar { position: relative; height: 44px; display: flex; align-items: center; justify-content: center; font-weight: 600; }
  .navbar .done { position: absolute; right: 0; top: 0; height: 44px; padding: 0 16px; border-radius: 22px; background: var(--fill); color: var(--accent); font-weight: 600; }
  .navbar .back { position: absolute; left: 0; top: 0; height: 44px; padding: 0 14px 0 8px; display: flex; align-items: center; gap: 2px; color: var(--accent); }
  .groupTitle { margin: 22px 18px 6px; font-size: 13px; line-height: 18px; font-weight: 600; color: var(--secondary); }
  .group { margin-top: 18px; background: var(--sheet-cell); border-radius: 14px; overflow: hidden; }
  .groupTitle + .group { margin-top: 0; }
  .cell { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; padding: 0 16px 0 18px; width: 100%; text-align: left; }
  .cell + .cell::before { content: ''; position: absolute; left: 18px; right: 0; top: 0; height: .5px; background: var(--separator); }
  .cell .value { display: flex; align-items: center; gap: 10px; color: var(--secondary); }
  .cell.action { color: var(--accent); }
  .cell.destructive { color: var(--destructive); }
  .cell input[type=text] { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font: inherit; text-align: right; color: var(--label); -webkit-user-select: text; user-select: text; }
  .segmented { display: flex; padding: 2px; border-radius: 9px; background: var(--fill); }
  .segmented button { width: 64px; height: 30px; border-radius: 7px; font-size: 15px; }
  .segmented button.on { background: var(--seg-on); box-shadow: 0 1px 3px rgba(0,0,0,.12); font-weight: 600; }
  .segmented.wide button { width: auto; padding: 0 14px; }
  .switch { position: relative; width: 52px; height: 32px; border-radius: 16px; background: var(--switch-off); transition: background .2s; flex: none; }
  .switch::after { content: ''; position: absolute; left: 2px; top: 2px; width: 28px; height: 28px; border-radius: 14px; background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,.2); transition: transform .2s; }
  .switch.on { background: #34c759; }
  .switch.on::after { transform: translateX(20px); }
  .footnote { margin: 10px 18px 0; font-size: 13px; line-height: 18px; color: var(--secondary); }
  #card { height: 24px; margin: 4px 0 0; border-radius: 4px; background: repeating-linear-gradient(90deg, var(--accent) 0 1px, transparent 1px 10px), var(--accent-soft); }
  #calibBody .group { padding: 16px 18px; }
  #calibBody input[type=range] { width: 100%; margin: 16px 0 6px; accent-color: var(--accent); }

  @media (max-width: 900px) {
    #packs button { flex-basis: calc((100% - 16px) / 2); }
    #quizOpts button { height: 200px; font-size: 44px; }
    h1 { font-size: 28px; line-height: 34px; }
    #steps .name { font-size: 12px; }
  }
  @media (max-height: 760px) {
    #demo { height: 196px; } #demo .line { font-size: 26px; }
    #introView h1 { margin-top: 24px; } #points { margin-top: 22px; gap: 12px; } #introView .bottom { margin-top: 24px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  }
</style>
</head>
<body>
<div id="app">
  <header id="top">
    <div class="side">
      <button id="closeTopBtn" class="round" aria-label="Закрыть" hidden><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
      <button id="backBtn" class="round" aria-label="Назад"><svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5L2.5 10l7 7.5"/></svg></button>
    </div>
    <div id="steps" role="img"></div>
    <div class="side end">
      <button id="helpBtn" class="round" aria-label="Зачем это"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9.1 9a3 3 0 015.8 1c0 2-3 2.6-3 4.5"/><circle cx="12" cy="18.5" r=".6" fill="currentColor"/></svg></button>
      <button id="settingsBtn" class="round" aria-label="Настройки"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
    </div>
  </header>

  <section id="introView" class="view" hidden>
    <div id="demo" aria-hidden="true">
      <div class="paper"></div>
      <div class="line" style="top:30px">x² − 5x + 6 = 0</div>
      <div class="line" style="top:82px">D = 25 − 24 = 1</div>
      <div class="line" style="top:134px;left:96px">⇓</div>
      <div class="line" style="top:186px">x = 2  или  x = 3</div>
      <svg class="pen" viewBox="0 0 24 24" fill="currentColor"><path d="M3 21l1.2-4.6L15.6 5a2.1 2.1 0 013 0l.4.4a2.1 2.1 0 010 3L7.6 19.8z"/></svg>
      <div class="badge">твой почерк</div>
    </div>
    <h1>Научим Pencora твоему почерку</h1>
    <p class="lead">Напиши несколько слов решения, формулы и две задачи — так, как пишешь в тетради. Потом Pen Agent оформит решения твоей рукой.</p>
    <ul id="points">
      <li><div class="icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5a2 2 0 013 3L8 19z"/><path d="M14 7l3 3"/></svg></div>
        <div><b>Пиши как обычно</b><span>Своим размером и по клеткам — как в своей тетради. Ничего не нужно стараться.</span></div></li>
      <li><div class="icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg></div>
        <div><b>Проверь, как мы прочитали</b><span>Каждый знак — своим цветом. Если штрих не того цвета, выбери знак и проведи по штриху.</span></div></li>
      <li><div class="icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v12a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg></div>
        <div><b>Pen Agent пишет за тебя</b><span>Знаки, размеры и отступы между строками — по твоим образцам.</span></div></li>
    </ul>
    <div class="bottom">
      <p class="note" id="introNote">Около 10 минут · можно прерваться, всё сохранится</p>
      <button id="introStart" class="primary wide">Начать</button>
    </div>
  </section>

  <section id="quizView" class="view" hidden>
    <div class="eyebrow" id="quizNum"></div>
    <h1 id="quizAsk" style="margin-top:8px"></h1>
    <p class="lead">Как пишешь ты? Pen Agent будет писать так же.</p>
    <div id="quizOpts"></div>
    <div id="quizDots"></div>
    <p class="note">Просто нажми — следующий вопрос откроется сам.</p>
  </section>

  <section id="subjectsView" class="view" hidden>
    <h1>Что ты учишь?</h1>
    <p class="lead">Добавим формулы этих предметов. Цифры, буквы и основные знаки уже есть в общих формулах.</p>
    <div id="packs"></div>
    <div class="bottom">
      <p class="note" style="font-size:13px">Можно поменять позже в настройках.</p>
      <button id="subjectsDone" class="primary wide">Продолжить</button>
    </div>
  </section>

  <section id="workView" class="view" hidden>
    <div id="work">
      <div id="ref">
        <div id="chipRow"><span id="chip"></span><span id="what"></span></div>
        <div id="formula"></div>
        <div id="how"></div>
      </div>
      <div id="stage">
        <canvas id="sheet"></canvas>
        <canvas id="live"></canvas>
        <canvas id="review" hidden></canvas>
        <div id="chips" hidden></div>
        <div id="hint" class="gone" aria-hidden="true"><span id="hintText">Пиши здесь</span></div>
        <div id="scan" hidden></div>
        <div id="blockIntro" hidden><div class="card" role="dialog" aria-modal="false">
          <div class="icon" id="biIcon"></div>
          <h2 id="biTitle"></h2>
          <p class="why" id="biWhy"></p>
          <p class="how" id="biHow"></p>
          <button id="biOk" class="primary">Понятно</button>
        </div></div>
        <div id="tick" hidden><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      </div>
    </div>
    <div id="bar">
      <div class="lhs">
        <button id="undoBtn" class="round" aria-label="Отменить штрих"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/></svg></button>
        <button id="clearBtn" class="round" aria-label="Стереть всё"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg></button>
        <button id="rewriteBtn" class="plain">Переписать</button>
        <button id="autoBtn" class="plain">Как было</button>
        <div id="count"></div>
      </div>
      <div class="mid"><p class="note" id="status"></p></div>
      <div class="rhs">
        <button id="skipBtn" class="plain">Пропустить</button>
        <button id="doneBtn" class="primary">Готово</button>
        <button id="acceptBtn" class="primary">Всё верно <svg width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg></button>
      </div>
    </div>
  </section>

  <section id="doneView" class="view" hidden>
    <svg class="mark" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="48" cy="48" r="44" stroke="var(--ok)" stroke-width="6" transform="rotate(-90 48 48)"/>
      <path d="M30 49l12 12 25-26" stroke="var(--ok)" stroke-width="7"/>
    </svg>
    <h1>Готово</h1>
    <p class="lead">Теперь формулы можно вставлять в тетрадь своим почерком.</p>
    <div id="stats"></div>
    <div class="bottom">
      <button id="closeBtn" class="primary wide">Закрыть</button>
      <button id="skippedBtn" class="plain">Дописать пропущенные</button>
      <button id="morePacksBtn" class="plain">Добавить предмет</button>
    </div>
  </section>
</div>

<dialog id="settings">
  <div class="sheetBody" id="settingsBody">
    <div class="navbar">Настройки<button class="done" id="closeSettings">Готово</button></div>
    <div class="group" id="nameGroup">
      <label class="cell"><span>Имя</span><input type="text" id="writerName" placeholder="Как тебя зовут" autocomplete="off"></label>
    </div>
    <div class="groupTitle">Письмо</div>
    <div class="group">
      <div class="cell"><span>Бумага</span><div class="segmented wide" id="paperRow" role="radiogroup" aria-label="Бумага"></div></div>
      <div class="cell" id="cellGroup"><span>Клетка</span><div class="segmented" id="cellRow" role="radiogroup" aria-label="Размер клетки"></div></div>
      <button class="cell" id="fingerBtn" role="switch"><span>Писать пальцем</span><span class="switch" id="fingerSwitch"></span></button>
      <button class="cell" id="calibBtn"><span>Размер экрана</span><span class="value"><span id="calibValue"></span><svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="var(--chevron)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg></span></button>
      <button class="cell" id="styleBtn"><span>Обозначения и предметы</span><svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="var(--chevron)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg></button>
    </div>
    <div class="groupTitle">Данные</div>
    <div class="group">
      <button class="cell action" id="exportBtn">Экспорт…</button>
    </div>
    <div class="group"><button class="cell destructive" id="resetBtn">Стереть всё и начать заново</button></div>
    <p class="footnote" id="dataInfo"></p>
  </div>
  <div class="sheetBody" id="calibBody" hidden>
    <div class="navbar"><button class="back" id="calibBack"><svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5L2.5 10l7 7.5"/></svg>Настройки</button>Размер экрана</div>
    <div class="group">
      <p class="note" style="margin:0 0 12px">Приложи банковскую карту длинной стороной к полоске и подгони ползунком: полоска должна быть ровно как карта.</p>
      <div id="card"></div>
      <input type="range" id="pxPerMm" min="3.5" max="8" step="0.01" aria-label="Точек на миллиметр">
      <p class="note" id="pxPerMmText" style="font-size:13px"></p>
    </div>
  </div>
</dialog>


</body>
</html>
`,c=`@font-face{font-display:block;font-family:KaTeX_AMS;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_AMS-Regular-BQhdFMY1.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_AMS-Regular-DMm9YOAa.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_AMS-Regular-DRggAlZN.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Caligraphic;font-style:normal;font-weight:700;src:url(`+new URL(`KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Caligraphic-Bold-BEiXGLvX.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Caligraphic-Bold-ATXxdsX0.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Caligraphic;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Caligraphic-Regular-Di6jR-x-.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Caligraphic-Regular-CTRA-rTL.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Caligraphic-Regular-wX97UBjC.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Fraktur;font-style:normal;font-weight:700;src:url(`+new URL(`KaTeX_Fraktur-Bold-CL6g_b3V.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Fraktur-Bold-BsDP51OF.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Fraktur-Bold-BdnERNNW.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Fraktur;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Fraktur-Regular-CTYiF6lA.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Fraktur-Regular-Dxdc4cR9.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Fraktur-Regular-CB_wures.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Main;font-style:normal;font-weight:700;src:url(`+new URL(`KaTeX_Main-Bold-Cx986IdX.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Main-Bold-Jm3AIy58.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Main-Bold-waoOVXN0.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Main;font-style:italic;font-weight:700;src:url(`+new URL(`KaTeX_Main-BoldItalic-DxDJ3AOS.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Main-BoldItalic-SpSLRI95.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Main-BoldItalic-DzxPMmG6.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Main;font-style:italic;font-weight:400;src:url(`+new URL(`KaTeX_Main-Italic-NWA7e6Wa.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Main-Italic-BMLOBm91.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Main-Italic-3WenGoN9.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Main;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Main-Regular-B22Nviop.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Main-Regular-Dr94JaBh.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Main-Regular-ypZvNtVU.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Math;font-style:italic;font-weight:700;src:url(`+new URL(`KaTeX_Math-BoldItalic-CZnvNsCZ.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Math-BoldItalic-iY-2wyZ7.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Math-BoldItalic-B3XSjfu4.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Math;font-style:italic;font-weight:400;src:url(`+new URL(`KaTeX_Math-Italic-t53AETM-.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Math-Italic-DA0__PXp.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Math-Italic-flOr_0UB.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_SansSerif;font-style:normal;font-weight:700;src:url(`+new URL(`KaTeX_SansSerif-Bold-D1sUS0GD.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_SansSerif-Bold-DbIhKOiC.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_SansSerif-Bold-CFMepnvq.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_SansSerif;font-style:italic;font-weight:400;src:url(`+new URL(`KaTeX_SansSerif-Italic-C3H0VqGB.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_SansSerif-Italic-DN2j7dab.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_SansSerif-Italic-YYjJ1zSn.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_SansSerif;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_SansSerif-Regular-DDBCnlJ7.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_SansSerif-Regular-CS6fqUqJ.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_SansSerif-Regular-BNo7hRIc.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Script;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Script-Regular-D3wIWfF6.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Script-Regular-D5yQViql.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Script-Regular-C5JkGWo-.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Size1;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Size1-Regular-mCD8mA8B.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Size1-Regular-C195tn64.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Size1-Regular-Dbsnue_I.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Size2;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Size2-Regular-Dy4dx90m.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Size2-Regular-oD1tc_U0.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Size2-Regular-B7gKUWhC.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Size3;font-style:normal;font-weight:400;src:url(data:font/woff2;base64,d09GMgABAAAAAA4oAA4AAAAAHbQAAA3TAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAAgRQIDgmcDBEICo1oijYBNgIkA14LMgAEIAWJAAeBHAyBHBvbGiMRdnO0IkRRkiYDgr9KsJ1NUAf2kILNxgUmgqIgq1P89vcbIcmsQbRps3vCcXdYOKSWEPEKgZgQkprQQsxIXUgq0DqpGKmIvrgkeVGtEQD9DzAO29fM9jYhxZEsL2FeURH2JN4MIcTdO049NCVdxQ/w9NrSYFEBKTDKpLKfNkCGDc1RwjZLQcm3vqJ2UW9Xfa3tgAHz6ivp6vgC2yD4/6352ndnN0X0TL7seypkjZlMsjmZnf0Mm5Q+JykRWQBKCVCVPbARPXWyQtb5VgLB6Biq7/Uixcj2WGqdI8tGSgkuRG+t910GKP2D7AQH0DB9FMDW/obJZ8giFI3Wg8Cvevz0M+5m0rTh7XDBlvo9Y4vm13EXmfttwI4mBo1EG15fxJhUiCLbiiyCf/ZA6MFAhg3pGIZGdGIVjtPn6UcMk9A/UUr9PhoNsCENw1APAq0gpH73e+M+0ueyHbabc3vkbcdtzcf/fiy+NxQEjf9ud/ELBHAXJ0nk4z+MXH2Ev/kWyV4k7SkvpPc9Qr38F6RPWnM9cN6DJ0AdD1BhtgABtmoRoFCvPsBAumNm6soZG2Gk5GyVTo2sJncSyp0jQTYoR6WDvTwaaEcHsxHfvuWhHA3a6bN7twRKtcGok6NsCi7jYRrM2jExsUFMxMQYuJbMhuWNOumEJy9hi29Dmg5zMp/A5+hhPG19j1vBrq8JTLr8ki5VLPmG/PynJHVul440bxg5xuymHUFPBshC+nA9I1FmwbRBTNHAcik3Oae0cxKoI3MOriM42UrPe51nsaGxJ+WfXubAsP84aabUlQSJ1IiE0iPETLUU4CATgfXSCSpuRFRmCGbO+wSpAnzaeaCYW1VNEysRtuXCEL1kUFUbbtMv3Tilt/1c11jt3Q5bbMa84cpWipp8Elw3MZhOHsOlwwVUQM3lAR35JiFQbaYCRnMF2lxAWoOg2gyoIV4PouX8HytNIfLhqpJtXB4vjiViUI8IJ7bkC4ikkQvKksnOTKICwnqWSZ9YS5f0WCxmpgjbIq7EJcM4aI2nmhLNY2JIUgOjXZFWBHb+x5oh6cwb0Tv1ackHdKi0I9OO2wE9aogIOn540CCCziyhN+IaejtgAONKznHlHyutPrHGwCx9S6B8kfS4Mfi4Eyv7OU730bT1SCBjt834cXsf43zVjPUqqJjgrjeGnBxSG4aYAKFuVbeCfkDIjAqMb6yLNIbCuvXhMH2/+k2vkNpkORhR59N1CkzoOENvneIosjYmuTxlhUzaGEJQ/iWqx4dmwpmKjrwTiTGTCVozNAYqk/zXOndWxuWSmJkQpJw3pK5KX6QrLt5LATMqpmPAQhkhK6PUjzHUn7E0gHE0kPE0iKkolgkUx9SZmVAdDgpffdyJKg3k7VmzYGCwVXGz/tXmkOIp+vcWs+EMuhhvN0h9uhfzWJziBQmCREGSIFmQIkgVpAnSBRmC//6hkLZwaVhwxlrJSOdqlFtOYxlau9F2QN5Y98xmIAsiM1HVp2VFX+DHHGg6Ecjh3vmqtidX3qHI2qycTk/iwxSt5UzTmEP92ZBnEWTk4Mx8Mpl78ZDokxg/KWb+Q0QkvdKVmq3TMW+RXEgrsziSAfNXFMhDc60N5N9jQzjfO0kBKpUZl0ZmwJ41j/B9Hz6wmRaJB84niNmQrzp9eSlQCDDzazGDdVi3P36VZQ+Jy4f9UBNp+3zTjqI4abaFAm+GShVaXlsGdF3FYzZcDI6cori4kMxUECl9IjJZpzkvitAoxKue+90pDMvcKRxLl53TmOKCmV/xRolNKSqqUxc6LStOETmFOiLZZptlZepcKiAzteG8PEdpnQpbOMNcMsR4RR2Bs0cKFEvSmIjAFcnarqwUL4lDhHmnVkwu1IwshbiCcgvOheZuYyOteufZZwlcTlLgnZ3o/WcYdzZHW/WGaqaVfmTZ1aWCceJjkbZqsfbkOtcFlUZM/jy+hXHDbaUobWqqXaeWobbLO99yG5N3U4wxco0rQGGcOLASFMXeJoham8M+/x6O2WywK2l4HGbq1CoUyC/IZikQhdq3SiuNrvAEj0AVu9x2x3lp/xWzahaxidezFVtdcb5uEnzyl0ZmYiuKI0exvCd4Xc9CV1KB0db00z92wDPde0kukbvZIWN6jUWFTmPIC/Y4UPCm8UfDTFZpZNon1qLFTkBhxzB+FjQRA2Q/YRJT8pQigslMaUpFyAG8TMlXigiqmAZX4xgijKjRlGpLE0GdplRfCaJo0JQaSxNBk6ZmMzcya0FmrcisDdn0Q3HI2sWSppYigmlM1XT/kLQZSNpMJG0WkjYbSZuDpM1F0uYhFc1HxU4m1QJjDK6iL0S5uSj5rgXc3RejEigtcRBtqYPQsiTskmO5vosV+q4VGIKbOkDg0jtRrq+Em1YloaTFar3EGr1EUC8R0kus1Uus00usL97ABr2BjXoDm/QGNhuWtMVBKOwg/i78lT7hBsAvDmwHc/ao3vmUbBmhjeYySZNWvGkfZAgISDSaDo1SVpzGDsAEkF8B+gEapViUoZgUWXcRIGFZNm6gWbAKk0bp0k1MHG9fLYtV4iS2SmLEQFARzRcnf9PUS0LVn05/J9MiRRBU3v2IrvW974v4N00L7ZMk0wXP1409CHo/an8zTRHD3eSJ6m8D4YMkZNl3M79sqeuAsr/m3f+8/yl7A50aiAEJgeBeMWzu7ui9UfUBCe2TIqZIoOd/3/udRBOQidQZUERzb2/VwZN1H/Sju82ew2H2Wfr6qvfVf3hqwDvAIpkQVFy4B9Pe9e4/XvPeceu7h3dvO56iJPf0+A6cqA2ip18ER+iFgggiuOkvj24bby0N9j2UHIkgqIt+sVgfodC4YghLSMjSZbH0VR/6dMDrYJeKHilKTemt6v6kvzvn3/RrdWtr0GoN/xL+Sex/cPYLUpepx9cz/D46UPU5KXgAQa+NDps1v6J3xP1i2HtaDB0M9aX2deA7SYff//+gUCovMmIK/qfsFcOk+4Y5ZN97XlG6zebqtMbKgeRFi51vnxTQYBUik2rS/Cn6PC8ADR8FGxsRPB82dzfND90gIcshOcYUkfjherBz53odpm6TP8txlwOZ71xmfHHOvq053qFF/MRlS3jP0ELudrf2OeN8DHvp6ZceLe8qKYvWz/7yp0u4dKPfli3CYq0O13Ih71mylJ80tOi10On8wi+F4+LWgDPeJ30msSQt9/vkmHq9/Lvo2b461mP801v3W4xTcs6CbvF9UDdrSt+A8OUbpSh55qAUFXWznBBfdeJ8a4d7ugT5tvxUza3h9m4H7ptTqiG4z0g5dc0X29OcGlhpGFMpQo9ytTS+NViZpNdvU4kWx+LKxNY10kQ1yqGXrhe4/1nvP7E+nd5A92TtaRplbHSqoIdOqtRWti+fkB5/n1+/VvCmz12pG1kpQWsfi1ftlBobm0bpngs16CHkbIwdLnParxtTV3QYRlfJ0KFskH7pdN/YDn+yRuSd7sNH3aO0DYPggk6uWuXrfOc+fa3VTxFVvKaNxHsiHmsXyCLIE5yuOeN3/Jdf8HBL/5M6shjyhxHx9BjB1O0+4NLOnjLLSxwO7ukN4jMbOIcD879KLSi6Pk61Oqm2377n8079PXEEQ7cy7OKEC9nbpet118fxweTafpt69x/Bt8UqGzNQt7aelpc44dn5cqhwf71+qKp/Zf/+a0zcizOUWpl/iBcSXip0pplkatCchoH5c5aUM8I7/dWxAej8WicPL1URFZ9BDJelUwEwTkGqUhgSlydVes95YdXvhh9Gfz/aeFWvgVb4tuLbcv4+wLdutVZv/cUonwBD/6eDlE0aSiKK/uoH3+J1wDE/jMVqY2ysGufN84oIXB0sPzy8ollX/LegY74DgJXJR57sn+VGza0x3DnuIgABFM15LmajjjsNlYj+JEZGbuRYcAMOWxFkPN2w6Wd46xo4gVWQR/X4lyI/R6K/YK0110GzudPRW7Y+UOBGTfNNzHeYT0fiH0taunBpq9HEW8OKSaBGj21L0MqenEmNRWBAWDWAk4CpNoEZJ2tTaPFgbQYj8HxtFilErs3BTRwT8uO1NXQaWfIotchmPkAF5mMBAliEmZiOGVgCG9LgRzpscMAOOwowlT3JhusdazXGSC/hxR3UlmWVwWHpOIKheqONvjyhSiTHIkVUco5bnji8m//zL7PKaT1Vl5I6UE609f+gkr6MZKVyKc7zJRmCahLsdlyA5fdQkRSan9LgnnLEyGSkaKJCJog0wAgvepWBt80+1yKln1bMVtCljfNWDueKLsWwaEbBSfSPTEmVRsUcYYMnEjcjeyCZzBXK9E9BYBXLKjOSpUDR+nEV3TFSUdQaz+ot98QxgXwx0GQ+EEUAKB2qZPkQQ0GqFD8UPFMqyaCHM24BZmSGic9EYMagKizOw9Hz50DMrDLrqqLkTAhplMictiCAx5S3BIUQdeJeLnBy2CNtMfz6cV4u8XKoFZQesbf9YZiIERiHjaNodDW6LgcirX/mPnJIkBGDUpTBhSa0EIr38D5hCIszhCM8URGBqImoWjpvpt1ebu/v3Gl3qJfMnNM+9V+kiRFyROTPHQWOcs1dNW94/ukKMPZBvDi55i5CttdeJz84DLngLqjcdwEZ87bFFR8CIG35OAkDVN6VRDZ7aq67NteYqZ2lpT8oYB2CytoBd6VuAx4WgiAsnuj3WohG+LugzXiQRDeM3XYXlULv4dp5VFYC)format("woff2"),url(`+new URL(`KaTeX_Size3-Regular-CTq5MqoE.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Size3-Regular-DgpXs0kz.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Size4;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Size4-Regular-Dl5lxZxV.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Size4-Regular-BF-4gkZK.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Size4-Regular-DWFBv043.ttf`,import.meta.url).href+`)format("truetype")}@font-face{font-display:block;font-family:KaTeX_Typewriter;font-style:normal;font-weight:400;src:url(`+new URL(`KaTeX_Typewriter-Regular-CO6r4hn1.woff2`,import.meta.url).href+`)format("woff2"),url(`+new URL(`KaTeX_Typewriter-Regular-C0xS9mPB.woff`,import.meta.url).href+`)format("woff"),url(`+new URL(`KaTeX_Typewriter-Regular-D3Ib7_Hf.ttf`,import.meta.url).href+`)format("truetype")}.katex{text-indent:0;text-rendering:auto;font:1.21em/1.2 KaTeX_Main,math,Times New Roman,serif;position:relative}.katex *{border-color:currentColor;-ms-high-contrast-adjust:none!important}.katex .katex-version:after{content:"0.19.1"}.katex .katex-mathml{clip-path:inset(50%);border:0;width:1px;height:1px;padding:0;position:absolute;overflow:hidden}.katex .katex-html>.katex-newline{display:block}.katex .katex-base{white-space:nowrap;width:min-content;position:relative}.katex .katex-base,.katex .katex-strut{display:inline-block}.katex .textbf{font-weight:700}.katex .textit{font-style:italic}.katex .textrm{font-family:KaTeX_Main}.katex .textsf{font-family:KaTeX_SansSerif}.katex .texttt{font-family:KaTeX_Typewriter}.katex .mathnormal{font-family:KaTeX_Math;font-style:italic}.katex .mathit{font-family:KaTeX_Main;font-style:italic}.katex .mathrm{font-style:normal}.katex .mathbf{font-family:KaTeX_Main;font-weight:700}.katex .boldsymbol{font-family:KaTeX_Math;font-style:italic;font-weight:700}.katex .amsrm,.katex .mathbb,.katex .textbb{font-family:KaTeX_AMS}.katex .mathcal{font-family:KaTeX_Caligraphic}.katex .mathfrak,.katex .textfrak{font-family:KaTeX_Fraktur}.katex .mathboldfrak,.katex .textboldfrak{font-family:KaTeX_Fraktur;font-weight:700}.katex .mathtt{font-family:KaTeX_Typewriter}.katex .mathscr,.katex .textscr{font-family:KaTeX_Script}.katex .mathsf,.katex .textsf{font-family:KaTeX_SansSerif}.katex .mathboldsf,.katex .textboldsf{font-family:KaTeX_SansSerif;font-weight:700}.katex .mathitsf,.katex .mathsfit,.katex .textitsf{font-family:KaTeX_SansSerif;font-style:italic}.katex .mainrm{font-family:KaTeX_Main;font-style:normal}.katex .vlist-t{border-collapse:collapse;table-layout:fixed;display:inline-table}.katex .vlist-r{display:table-row}.katex .vlist{vertical-align:bottom;display:table-cell;position:relative}.katex .vlist>span{height:0;display:block;position:relative}.katex .vlist>span>span{display:inline-block}.katex .vlist>span>.pstrut{width:0;overflow:hidden}.katex .vlist-t2{margin-right:-2px}.katex .vlist-s{vertical-align:bottom;width:2px;min-width:2px;font-size:1px;display:table-cell}.katex .katex-vbox{flex-direction:column;align-items:baseline;display:inline-flex}.katex .katex-thinbox{flex-direction:row;width:0;max-width:0;display:inline-flex}.katex .msupsub{text-align:left}.katex .mfrac>span>span{text-align:center}.katex .mfrac .frac-line{border-bottom-style:solid;width:100%;display:inline-block}.katex .katex-hdashline,.katex .katex-hline,.katex .katex-overline .overline-line,.katex .katex-rule,.katex .katex-underline .underline-line,.katex .mfrac .frac-line{min-height:1px}.katex .mspace{display:inline-block}.katex .katex-smash{line-height:0;display:inline}.katex .clap,.katex .llap,.katex .rlap{width:0;position:relative}.katex .clap>.katex-inner,.katex .llap>.katex-inner,.katex .rlap>.katex-inner{position:absolute}.katex .clap>.katex-fix,.katex .llap>.katex-fix,.katex .rlap>.katex-fix{display:inline-block}.katex .llap>.katex-inner{right:0}.katex .clap>.katex-inner,.katex .rlap>.katex-inner{left:0}.katex .clap>.katex-inner>span{margin-left:-50%;margin-right:50%}.katex .katex-rule{border:0 solid;display:inline-block;position:relative}.katex .katex-hline,.katex .katex-overline .overline-line,.katex .katex-underline .underline-line{border-bottom-style:solid;width:100%;display:inline-block}.katex .katex-hdashline{border-bottom-style:dashed;width:100%;display:inline-block}.katex .sqrt>.katex-root{margin-left:.277778em;margin-right:-.555556em}.katex .fontsize-ensurer.reset-size1.size1,.katex .katex-sizing.reset-size1.size1{font-size:1em}.katex .fontsize-ensurer.reset-size1.size2,.katex .katex-sizing.reset-size1.size2{font-size:1.2em}.katex .fontsize-ensurer.reset-size1.size3,.katex .katex-sizing.reset-size1.size3{font-size:1.4em}.katex .fontsize-ensurer.reset-size1.size4,.katex .katex-sizing.reset-size1.size4{font-size:1.6em}.katex .fontsize-ensurer.reset-size1.size5,.katex .katex-sizing.reset-size1.size5{font-size:1.8em}.katex .fontsize-ensurer.reset-size1.size6,.katex .katex-sizing.reset-size1.size6{font-size:2em}.katex .fontsize-ensurer.reset-size1.size7,.katex .katex-sizing.reset-size1.size7{font-size:2.4em}.katex .fontsize-ensurer.reset-size1.size8,.katex .katex-sizing.reset-size1.size8{font-size:2.88em}.katex .fontsize-ensurer.reset-size1.size9,.katex .katex-sizing.reset-size1.size9{font-size:3.456em}.katex .fontsize-ensurer.reset-size1.size10,.katex .katex-sizing.reset-size1.size10{font-size:4.148em}.katex .fontsize-ensurer.reset-size1.size11,.katex .katex-sizing.reset-size1.size11{font-size:4.976em}.katex .fontsize-ensurer.reset-size2.size1,.katex .katex-sizing.reset-size2.size1{font-size:.833333em}.katex .fontsize-ensurer.reset-size2.size2,.katex .katex-sizing.reset-size2.size2{font-size:1em}.katex .fontsize-ensurer.reset-size2.size3,.katex .katex-sizing.reset-size2.size3{font-size:1.16667em}.katex .fontsize-ensurer.reset-size2.size4,.katex .katex-sizing.reset-size2.size4{font-size:1.33333em}.katex .fontsize-ensurer.reset-size2.size5,.katex .katex-sizing.reset-size2.size5{font-size:1.5em}.katex .fontsize-ensurer.reset-size2.size6,.katex .katex-sizing.reset-size2.size6{font-size:1.66667em}.katex .fontsize-ensurer.reset-size2.size7,.katex .katex-sizing.reset-size2.size7{font-size:2em}.katex .fontsize-ensurer.reset-size2.size8,.katex .katex-sizing.reset-size2.size8{font-size:2.4em}.katex .fontsize-ensurer.reset-size2.size9,.katex .katex-sizing.reset-size2.size9{font-size:2.88em}.katex .fontsize-ensurer.reset-size2.size10,.katex .katex-sizing.reset-size2.size10{font-size:3.45667em}.katex .fontsize-ensurer.reset-size2.size11,.katex .katex-sizing.reset-size2.size11{font-size:4.14667em}.katex .fontsize-ensurer.reset-size3.size1,.katex .katex-sizing.reset-size3.size1{font-size:.714286em}.katex .fontsize-ensurer.reset-size3.size2,.katex .katex-sizing.reset-size3.size2{font-size:.857143em}.katex .fontsize-ensurer.reset-size3.size3,.katex .katex-sizing.reset-size3.size3{font-size:1em}.katex .fontsize-ensurer.reset-size3.size4,.katex .katex-sizing.reset-size3.size4{font-size:1.14286em}.katex .fontsize-ensurer.reset-size3.size5,.katex .katex-sizing.reset-size3.size5{font-size:1.28571em}.katex .fontsize-ensurer.reset-size3.size6,.katex .katex-sizing.reset-size3.size6{font-size:1.42857em}.katex .fontsize-ensurer.reset-size3.size7,.katex .katex-sizing.reset-size3.size7{font-size:1.71429em}.katex .fontsize-ensurer.reset-size3.size8,.katex .katex-sizing.reset-size3.size8{font-size:2.05714em}.katex .fontsize-ensurer.reset-size3.size9,.katex .katex-sizing.reset-size3.size9{font-size:2.46857em}.katex .fontsize-ensurer.reset-size3.size10,.katex .katex-sizing.reset-size3.size10{font-size:2.96286em}.katex .fontsize-ensurer.reset-size3.size11,.katex .katex-sizing.reset-size3.size11{font-size:3.55429em}.katex .fontsize-ensurer.reset-size4.size1,.katex .katex-sizing.reset-size4.size1{font-size:.625em}.katex .fontsize-ensurer.reset-size4.size2,.katex .katex-sizing.reset-size4.size2{font-size:.75em}.katex .fontsize-ensurer.reset-size4.size3,.katex .katex-sizing.reset-size4.size3{font-size:.875em}.katex .fontsize-ensurer.reset-size4.size4,.katex .katex-sizing.reset-size4.size4{font-size:1em}.katex .fontsize-ensurer.reset-size4.size5,.katex .katex-sizing.reset-size4.size5{font-size:1.125em}.katex .fontsize-ensurer.reset-size4.size6,.katex .katex-sizing.reset-size4.size6{font-size:1.25em}.katex .fontsize-ensurer.reset-size4.size7,.katex .katex-sizing.reset-size4.size7{font-size:1.5em}.katex .fontsize-ensurer.reset-size4.size8,.katex .katex-sizing.reset-size4.size8{font-size:1.8em}.katex .fontsize-ensurer.reset-size4.size9,.katex .katex-sizing.reset-size4.size9{font-size:2.16em}.katex .fontsize-ensurer.reset-size4.size10,.katex .katex-sizing.reset-size4.size10{font-size:2.5925em}.katex .fontsize-ensurer.reset-size4.size11,.katex .katex-sizing.reset-size4.size11{font-size:3.11em}.katex .fontsize-ensurer.reset-size5.size1,.katex .katex-sizing.reset-size5.size1{font-size:.555556em}.katex .fontsize-ensurer.reset-size5.size2,.katex .katex-sizing.reset-size5.size2{font-size:.666667em}.katex .fontsize-ensurer.reset-size5.size3,.katex .katex-sizing.reset-size5.size3{font-size:.777778em}.katex .fontsize-ensurer.reset-size5.size4,.katex .katex-sizing.reset-size5.size4{font-size:.888889em}.katex .fontsize-ensurer.reset-size5.size5,.katex .katex-sizing.reset-size5.size5{font-size:1em}.katex .fontsize-ensurer.reset-size5.size6,.katex .katex-sizing.reset-size5.size6{font-size:1.11111em}.katex .fontsize-ensurer.reset-size5.size7,.katex .katex-sizing.reset-size5.size7{font-size:1.33333em}.katex .fontsize-ensurer.reset-size5.size8,.katex .katex-sizing.reset-size5.size8{font-size:1.6em}.katex .fontsize-ensurer.reset-size5.size9,.katex .katex-sizing.reset-size5.size9{font-size:1.92em}.katex .fontsize-ensurer.reset-size5.size10,.katex .katex-sizing.reset-size5.size10{font-size:2.30444em}.katex .fontsize-ensurer.reset-size5.size11,.katex .katex-sizing.reset-size5.size11{font-size:2.76444em}.katex .fontsize-ensurer.reset-size6.size1,.katex .katex-sizing.reset-size6.size1{font-size:.5em}.katex .fontsize-ensurer.reset-size6.size2,.katex .katex-sizing.reset-size6.size2{font-size:.6em}.katex .fontsize-ensurer.reset-size6.size3,.katex .katex-sizing.reset-size6.size3{font-size:.7em}.katex .fontsize-ensurer.reset-size6.size4,.katex .katex-sizing.reset-size6.size4{font-size:.8em}.katex .fontsize-ensurer.reset-size6.size5,.katex .katex-sizing.reset-size6.size5{font-size:.9em}.katex .fontsize-ensurer.reset-size6.size6,.katex .katex-sizing.reset-size6.size6{font-size:1em}.katex .fontsize-ensurer.reset-size6.size7,.katex .katex-sizing.reset-size6.size7{font-size:1.2em}.katex .fontsize-ensurer.reset-size6.size8,.katex .katex-sizing.reset-size6.size8{font-size:1.44em}.katex .fontsize-ensurer.reset-size6.size9,.katex .katex-sizing.reset-size6.size9{font-size:1.728em}.katex .fontsize-ensurer.reset-size6.size10,.katex .katex-sizing.reset-size6.size10{font-size:2.074em}.katex .fontsize-ensurer.reset-size6.size11,.katex .katex-sizing.reset-size6.size11{font-size:2.488em}.katex .fontsize-ensurer.reset-size7.size1,.katex .katex-sizing.reset-size7.size1{font-size:.416667em}.katex .fontsize-ensurer.reset-size7.size2,.katex .katex-sizing.reset-size7.size2{font-size:.5em}.katex .fontsize-ensurer.reset-size7.size3,.katex .katex-sizing.reset-size7.size3{font-size:.583333em}.katex .fontsize-ensurer.reset-size7.size4,.katex .katex-sizing.reset-size7.size4{font-size:.666667em}.katex .fontsize-ensurer.reset-size7.size5,.katex .katex-sizing.reset-size7.size5{font-size:.75em}.katex .fontsize-ensurer.reset-size7.size6,.katex .katex-sizing.reset-size7.size6{font-size:.833333em}.katex .fontsize-ensurer.reset-size7.size7,.katex .katex-sizing.reset-size7.size7{font-size:1em}.katex .fontsize-ensurer.reset-size7.size8,.katex .katex-sizing.reset-size7.size8{font-size:1.2em}.katex .fontsize-ensurer.reset-size7.size9,.katex .katex-sizing.reset-size7.size9{font-size:1.44em}.katex .fontsize-ensurer.reset-size7.size10,.katex .katex-sizing.reset-size7.size10{font-size:1.72833em}.katex .fontsize-ensurer.reset-size7.size11,.katex .katex-sizing.reset-size7.size11{font-size:2.07333em}.katex .fontsize-ensurer.reset-size8.size1,.katex .katex-sizing.reset-size8.size1{font-size:.347222em}.katex .fontsize-ensurer.reset-size8.size2,.katex .katex-sizing.reset-size8.size2{font-size:.416667em}.katex .fontsize-ensurer.reset-size8.size3,.katex .katex-sizing.reset-size8.size3{font-size:.486111em}.katex .fontsize-ensurer.reset-size8.size4,.katex .katex-sizing.reset-size8.size4{font-size:.555556em}.katex .fontsize-ensurer.reset-size8.size5,.katex .katex-sizing.reset-size8.size5{font-size:.625em}.katex .fontsize-ensurer.reset-size8.size6,.katex .katex-sizing.reset-size8.size6{font-size:.694444em}.katex .fontsize-ensurer.reset-size8.size7,.katex .katex-sizing.reset-size8.size7{font-size:.833333em}.katex .fontsize-ensurer.reset-size8.size8,.katex .katex-sizing.reset-size8.size8{font-size:1em}.katex .fontsize-ensurer.reset-size8.size9,.katex .katex-sizing.reset-size8.size9{font-size:1.2em}.katex .fontsize-ensurer.reset-size8.size10,.katex .katex-sizing.reset-size8.size10{font-size:1.44028em}.katex .fontsize-ensurer.reset-size8.size11,.katex .katex-sizing.reset-size8.size11{font-size:1.72778em}.katex .fontsize-ensurer.reset-size9.size1,.katex .katex-sizing.reset-size9.size1{font-size:.289352em}.katex .fontsize-ensurer.reset-size9.size2,.katex .katex-sizing.reset-size9.size2{font-size:.347222em}.katex .fontsize-ensurer.reset-size9.size3,.katex .katex-sizing.reset-size9.size3{font-size:.405093em}.katex .fontsize-ensurer.reset-size9.size4,.katex .katex-sizing.reset-size9.size4{font-size:.462963em}.katex .fontsize-ensurer.reset-size9.size5,.katex .katex-sizing.reset-size9.size5{font-size:.520833em}.katex .fontsize-ensurer.reset-size9.size6,.katex .katex-sizing.reset-size9.size6{font-size:.578704em}.katex .fontsize-ensurer.reset-size9.size7,.katex .katex-sizing.reset-size9.size7{font-size:.694444em}.katex .fontsize-ensurer.reset-size9.size8,.katex .katex-sizing.reset-size9.size8{font-size:.833333em}.katex .fontsize-ensurer.reset-size9.size9,.katex .katex-sizing.reset-size9.size9{font-size:1em}.katex .fontsize-ensurer.reset-size9.size10,.katex .katex-sizing.reset-size9.size10{font-size:1.20023em}.katex .fontsize-ensurer.reset-size9.size11,.katex .katex-sizing.reset-size9.size11{font-size:1.43981em}.katex .fontsize-ensurer.reset-size10.size1,.katex .katex-sizing.reset-size10.size1{font-size:.24108em}.katex .fontsize-ensurer.reset-size10.size2,.katex .katex-sizing.reset-size10.size2{font-size:.289296em}.katex .fontsize-ensurer.reset-size10.size3,.katex .katex-sizing.reset-size10.size3{font-size:.337512em}.katex .fontsize-ensurer.reset-size10.size4,.katex .katex-sizing.reset-size10.size4{font-size:.385728em}.katex .fontsize-ensurer.reset-size10.size5,.katex .katex-sizing.reset-size10.size5{font-size:.433944em}.katex .fontsize-ensurer.reset-size10.size6,.katex .katex-sizing.reset-size10.size6{font-size:.48216em}.katex .fontsize-ensurer.reset-size10.size7,.katex .katex-sizing.reset-size10.size7{font-size:.578592em}.katex .fontsize-ensurer.reset-size10.size8,.katex .katex-sizing.reset-size10.size8{font-size:.694311em}.katex .fontsize-ensurer.reset-size10.size9,.katex .katex-sizing.reset-size10.size9{font-size:.833173em}.katex .fontsize-ensurer.reset-size10.size10,.katex .katex-sizing.reset-size10.size10{font-size:1em}.katex .fontsize-ensurer.reset-size10.size11,.katex .katex-sizing.reset-size10.size11{font-size:1.19961em}.katex .fontsize-ensurer.reset-size11.size1,.katex .katex-sizing.reset-size11.size1{font-size:.200965em}.katex .fontsize-ensurer.reset-size11.size2,.katex .katex-sizing.reset-size11.size2{font-size:.241158em}.katex .fontsize-ensurer.reset-size11.size3,.katex .katex-sizing.reset-size11.size3{font-size:.281351em}.katex .fontsize-ensurer.reset-size11.size4,.katex .katex-sizing.reset-size11.size4{font-size:.321543em}.katex .fontsize-ensurer.reset-size11.size5,.katex .katex-sizing.reset-size11.size5{font-size:.361736em}.katex .fontsize-ensurer.reset-size11.size6,.katex .katex-sizing.reset-size11.size6{font-size:.401929em}.katex .fontsize-ensurer.reset-size11.size7,.katex .katex-sizing.reset-size11.size7{font-size:.482315em}.katex .fontsize-ensurer.reset-size11.size8,.katex .katex-sizing.reset-size11.size8{font-size:.578778em}.katex .fontsize-ensurer.reset-size11.size9,.katex .katex-sizing.reset-size11.size9{font-size:.694534em}.katex .fontsize-ensurer.reset-size11.size10,.katex .katex-sizing.reset-size11.size10{font-size:.833601em}.katex .fontsize-ensurer.reset-size11.size11,.katex .katex-sizing.reset-size11.size11{font-size:1em}.katex .delimsizing.size1{font-family:KaTeX_Size1}.katex .delimsizing.size2{font-family:KaTeX_Size2}.katex .delimsizing.size3{font-family:KaTeX_Size3}.katex .delimsizing.size4{font-family:KaTeX_Size4}.katex .delimsizing.mult .delim-size1>span{font-family:KaTeX_Size1}.katex .delimsizing.mult .delim-size4>span{font-family:KaTeX_Size4}.katex .nulldelimiter{width:.12em;display:inline-block}.katex .delimcenter,.katex .op-symbol{position:relative}.katex .op-symbol.small-op{font-family:KaTeX_Size1}.katex .op-symbol.large-op{font-family:KaTeX_Size2}.katex .katex-accent>.vlist-t,.katex .op-limits>.vlist-t{text-align:center}.katex .katex-accent .accent-body{position:relative}.katex .katex-accent .accent-body:not(.accent-full){width:0}.katex .katex-overlay{display:block}.katex .mtable .vertical-separator{min-width:1px;display:inline-block}.katex .mtable .arraycolsep{display:inline-block}.katex .mtable .col-align-c>.vlist-t{text-align:center}.katex .mtable .col-align-l>.vlist-t{text-align:left}.katex .mtable .col-align-r>.vlist-t{text-align:right}.katex .svg-align{text-align:left}.katex svg{fill:currentColor;stroke:currentColor;height:inherit;width:100%;display:block;position:absolute}.katex svg path{stroke:none}.katex svg{fill-rule:nonzero;fill-opacity:1;stroke-width:1px;stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:4;stroke-dasharray:none;stroke-dashoffset:0;stroke-opacity:1}.katex img{border-style:none;min-width:0;max-width:none;min-height:0;max-height:none}.katex .katex-stretchy{width:100%;display:block;position:relative;overflow:hidden}.katex .katex-stretchy:after,.katex .katex-stretchy:before{content:""}.katex .hide-tail{width:100%;position:relative;overflow:hidden}.katex .halfarrow-left{width:50.2%;position:absolute;left:0;overflow:hidden}.katex .halfarrow-right{width:50.2%;position:absolute;right:0;overflow:hidden}.katex .brace-left{width:25.1%;position:absolute;left:0;overflow:hidden}.katex .brace-center{width:50%;position:absolute;left:25%;overflow:hidden}.katex .brace-right{width:25.1%;position:absolute;right:0;overflow:hidden}.katex .x-arrow-pad{padding:0 .5em}.katex .cd-arrow-pad{padding:0 .55556em 0 .27778em}.katex .mover,.katex .munder,.katex .x-arrow{text-align:center}.katex .boxpad{padding:0 .3em}.katex .fbox,.katex .fcolorbox{box-sizing:border-box;border:.04em solid}.katex .cancel-pad{padding:0 .2em}.katex .cancel-lap{margin-left:-.2em;margin-right:-.2em}.katex .katex-sout{border-bottom-style:solid;border-bottom-width:.08em}.katex .angl{box-sizing:border-box;border-top:.049em solid;border-right:.049em solid;margin-right:.03889em}.katex .anglpad{padding:0 .03889em}.katex .reflectbox{display:inline-block;transform:scaleX(-1)}.katex .eqn-num:before{content:"(" counter(katexEqnNo) ")";counter-increment:katexEqnNo}.katex .mml-eqn-num:before{content:"(" counter(mmlEqnNo) ")";counter-increment:mmlEqnNo}.katex .mtr-glue{width:50%}.katex .cd-vert-arrow{display:inline-block;position:relative}.katex .cd-label-left{text-align:left;display:inline-block;position:absolute;right:calc(50% + .3em)}.katex .cd-label-right{text-align:right;display:inline-block;position:absolute;left:calc(50% + .3em)}.katex-display{text-align:center;margin:1em 0;display:block}.katex-display>.katex{text-align:center;white-space:nowrap;display:block}.katex-display>.katex>.katex-html{display:block;position:relative}.katex-display>.katex>.katex-html>.katex-tag{position:absolute;right:0}.katex-display.leqno>.katex>.katex-html>.katex-tag{left:0;right:auto}.katex-display.fleqn>.katex{text-align:left;padding-left:2em}body{counter-reset:katexEqnNo mmlEqnNo}`,l=e(),u=s.replace(`<!-- katex -->`,()=>`<style>`+c+`</style>`);function d({session:e,focus:t,onClose:s}){let c=(0,a.useRef)(n(`handwriting`)),d=(0,a.useRef)(null),f=(0,a.useRef)(null),[p,m]=(0,a.useState)(!1),h=(0,a.useRef)(Promise.resolve()),g=(0,a.useRef)(!1);(0,a.useEffect)(()=>{let e=d.current;return e.showModal(),()=>e.close()},[]);function _(e){let t=e?JSON.parse(e):null;return h.current=r(`math`,t,c.current),h.current}async function v(){if(g.current)return;g.current=!0;let e=(f.current?.contentWindow)?.__collector?.flush();try{e?await _(e):await h.current,s()}catch{g.current=!1,m(!0)}}async function y(n){switch(n.type){case`load`:return{session:structuredClone(e),language:`ru`,focus:t,writer:{name:``}};case`clear`:await _(null);break;case`save`:n.json&&await _(n.json);break;case`close`:await v();break;case`share`:n.json&&i(n.json,n.filename??`pencora-collect.json`)}return{ok:!0}}function b(){let e=f.current?.contentWindow;if(!e||e.pencoraHost||!e.document.getElementById(`introView`))return;e.pencoraHost={prefs:n(`pencora.collect.prefs.v1`),handle:y};let t=e.document.createElement(`script`);t.type=`module`,t.src=o,t.onerror=()=>m(!0),t.onload=()=>e.__collector?.ready.catch(()=>m(!0)),e.document.body.append(t)}return(0,l.jsxs)(`dialog`,{ref:d,className:`hw-full`,"aria-label":`Почерк формул`,onCancel:e=>{e.preventDefault(),e.stopPropagation(),v()},children:[(0,l.jsx)(`iframe`,{ref:f,title:`Сбор формул`,srcDoc:u,onLoad:b}),p&&(0,l.jsxs)(`div`,{role:`alert`,children:[`Не удалось загрузить или сохранить образцы. `,(0,l.jsx)(`button`,{onClick:s,children:`Закрыть`})]})]})}export{d as default};