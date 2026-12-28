// The map panel's own look: smoked glass over the scene, in the page's colours when it has them.
export function addStyle() {
  if (document.getElementById('sm-style')) return;
  const st = document.createElement('style'); st.id = 'sm-style';
  st.textContent = `
.sm{--g:color-mix(in srgb,var(--bg,#f6f1e8) 62%,transparent);--i:var(--ink,#1f2420);--p:var(--pin,#a2462c);--halo:color-mix(in srgb,var(--bg,#fff) 88%,transparent);position:fixed;z-index:4;left:18px;top:66px;width:288px;height:216px;border-radius:20px;overflow:hidden;color:var(--i);
  background:var(--g);border:1px solid color-mix(in srgb,var(--i) 20%,transparent);box-shadow:0 8px 30px rgba(0,0,0,.24),inset 0 0 0 1px color-mix(in srgb,#fff 16%,transparent);backdrop-filter:blur(5px) saturate(.85);-webkit-backdrop-filter:blur(5px) saturate(.85);font:13px/1.4 Vazirmatn,Vazir,Tahoma,"Geeza Pro",system-ui,sans-serif}
[data-theme=night] .sm{--g:color-mix(in srgb,#0c1420 60%,transparent)}
.sm[hidden],.sm [hidden]{display:none!important}
.sm.sm-mini{overflow:visible}.sm.sm-mini .sm-view{border-radius:19px;overflow:hidden}
.sm.sm-full{left:18px;right:18px;top:66px;bottom:80px;width:auto;height:auto;--g:color-mix(in srgb,var(--bg,#f6f1e8) 66%,transparent);backdrop-filter:blur(7px) saturate(.8);-webkit-backdrop-filter:blur(7px) saturate(.8)}
[data-theme=night] .sm.sm-full{--g:color-mix(in srgb,#0c1420 66%,transparent)}
.sm-view{position:absolute;inset:0}.sm-3d,.sm-svg{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.sm.sm-full :is(.sm-3d,.sm-svg){cursor:grab}.sm.sm-full .sm-3d.sm-over{cursor:pointer}.sm.sm-full .sm-3d:active{cursor:grabbing}.sm.sm-mini :is(.sm-3d,.sm-svg){cursor:zoom-in}
.sm .sm-en{opacity:.72;font-size:.84em;direction:ltr;unicode-bidi:isolate}
/* buttons */
.sm-b{all:unset;box-sizing:border-box;cursor:pointer;min-width:36px;height:36px;padding:0 9px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:999px;color:var(--i);background:color-mix(in srgb,var(--bg,#fff) 58%,transparent);border:1px solid color-mix(in srgb,var(--i) 13%,transparent);white-space:nowrap;-webkit-tap-highlight-color:transparent}
.sm-b:hover{background:color-mix(in srgb,var(--bg,#fff) 88%,transparent)}.sm-b:focus-visible,.sm-floors button:focus-visible{outline:2px solid var(--p);outline-offset:1px}
.sm-b[aria-pressed=true]{background:var(--i);color:var(--bg,#fff)}
.sm-top{position:absolute;top:0;left:0;right:0;z-index:3;display:flex;align-items:center;gap:7px;padding:10px 12px;pointer-events:none}.sm-top>*{pointer-events:auto}
.sm-top .sm-title{display:flex;flex-direction:column;line-height:1.25;padding-inline:4px;text-shadow:0 0 6px var(--halo),0 0 2px var(--halo);pointer-events:none}.sm-title b{font-size:16px}.sm-sp{flex:1}
.sm.sm-mini .sm-top{padding:5px;gap:4px;justify-content:flex-end;direction:ltr}.sm.sm-mini :is(.sm-title,.sm-sp,.sm-mode,.sm-apart,.sm-drop){display:none}.sm.sm-mini .sm-top .sm-b{min-width:28px;width:28px;height:28px;padding:0;background:color-mix(in srgb,var(--bg,#fff) 40%,transparent);border-color:transparent}
/* floors: a lift's column of buttons, the highest on top */
.sm-floors{position:absolute;z-index:3;right:12px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:4px;padding:5px;border-radius:16px;background:color-mix(in srgb,var(--bg,#fff) 52%,transparent);border:1px solid color-mix(in srgb,var(--i) 10%,transparent);max-height:calc(100% - 130px);overflow:auto;scrollbar-width:none}
.sm-floors button{all:unset;box-sizing:border-box;cursor:pointer;min-height:40px;padding:3px 12px;border-radius:11px;display:flex;flex-direction:column;justify-content:center;line-height:1.25;white-space:nowrap;-webkit-tap-highlight-color:transparent}.sm-floors button:hover{background:color-mix(in srgb,var(--i) 9%,transparent)}
.sm-floors button{max-width:min(210px,44vw)}.sm-floors button :is(b,.sm-en){overflow:hidden;text-overflow:ellipsis}.sm-floors button b{font-size:13px}.sm-floors button .sm-en{font-size:10.5px;direction:ltr;text-align:right}.sm-floors button[aria-checked=true]{background:var(--i);color:var(--bg,#fff)}.sm-floors button.sm-mefl b::after{content:"";display:inline-block;width:7px;height:7px;margin-inline-start:6px;border-radius:50%;background:var(--p);box-shadow:0 0 0 1.5px var(--bg,#fff)}
.sm.sm-mini .sm-floors{display:none}
/* compass: on the full map a dial, turning with the map */
.sm-dial{position:absolute;z-index:3;left:12px;top:62px;width:52px;height:52px;padding:0;border-radius:50%}.sm-dial i{position:absolute;inset:0;border-radius:50%}.sm-dial i::before{content:"";position:absolute;left:50%;top:20px;margin-left:-6px;border:6px solid transparent;border-bottom:13px solid var(--p);border-top:0}.sm-dial i::after{content:"";position:absolute;left:50%;top:33px;margin-left:-6px;border:6px solid transparent;border-top:11px solid color-mix(in srgb,var(--i) 32%,transparent);border-bottom:0}
.sm-dial b{position:absolute;left:0;right:0;top:2px;font:700 12px/18px Vazirmatn,Tahoma,sans-serif;text-align:center}
.sm-zoom{position:absolute;z-index:3;left:12px;top:122px;display:flex;flex-direction:column;gap:5px;width:52px;align-items:center}.sm-zoom .sm-b{width:38px;padding:0;font-size:20px;line-height:1}
.sm.sm-mini :is(.sm-dial,.sm-zoom,.sm-key,.sm-scale){display:none}
/* foot */
.sm-key{position:absolute;z-index:2;right:14px;bottom:10px;display:flex;gap:6px 14px;flex-wrap:wrap;font-size:12px;pointer-events:none;text-shadow:0 0 5px var(--halo),0 0 2px var(--halo)}.sm-key i{display:inline-block;width:14px;height:10px;margin-inline-end:5px;vertical-align:-1px;border-radius:3px}
.sm-k-b{background:#efdcc0;border:1px solid #a88f6c}[data-theme=night] .sm-k-b{background:#5c6a84;border-color:#a9bfdf}.sm-k-s{background:#bdb09c;border:1px dashed #8c7a60}[data-theme=night] .sm-k-s{background:#768096;border-color:#8fa0b8}.sm-k-n{background:repeating-linear-gradient(45deg,#999 0 1.5px,transparent 1.5px 4.5px);border:1px dashed #8c8c8c}.sm-k-me{background:#20262e;border:2px solid #fff;border-radius:50%!important;width:12px!important;height:12px!important;vertical-align:-2px!important}
.sm-scale{position:absolute;z-index:2;left:14px;bottom:12px;display:flex;align-items:center;gap:6px;font-size:11.5px;pointer-events:none;text-shadow:0 0 4px var(--halo),0 0 2px var(--halo);direction:ltr}.sm-scale i{display:block;height:6px;border:2px solid var(--i);border-top:0}
/* names */
.sm-names{position:absolute;inset:0;overflow:hidden;pointer-events:none}.sm-n{position:absolute;left:0;top:0;opacity:0;transition:opacity .18s;display:flex;flex-direction:column;align-items:center;line-height:1.15;white-space:nowrap;text-shadow:0 0 3px var(--halo),0 0 3px var(--halo),0 0 7px var(--halo),0 1px 1px var(--halo)}
.sm-n b{font-size:13px;font-weight:700}.sm-n span{font:500 10.5px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;opacity:.82}.sm-n-no{opacity:0}.sm-n-no b{font-weight:500;color:color-mix(in srgb,var(--i) 66%,transparent)}.sm-n-tag{padding:2px 9px;border-radius:9px;background:color-mix(in srgb,var(--bg,#fff) 78%,transparent);text-shadow:none}.sm-n-hot b{color:var(--p)}
/* the corner map's rim and its one line */
.sm-rim{position:absolute;inset:0;pointer-events:none;z-index:2}.sm-rim i{position:absolute;left:0;top:0;font-style:normal}.sm-rn{width:22px;height:22px;margin:-11px;border-radius:50%;background:#20262e;color:#fff;font:700 12px/21px Vazirmatn,Tahoma,sans-serif;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.35)}
.sm-rg{width:17px;height:17px;margin:-8.5px;border-radius:50%;background:var(--p);border:2.5px solid #fff;box-sizing:border-box;box-shadow:0 1px 5px rgba(0,0,0,.4)}
.sm-rp b{font-size:11px;font-weight:600;line-height:16px;white-space:nowrap;text-shadow:0 0 3px var(--halo),0 0 3px var(--halo),0 0 6px var(--halo)}.sm-rp{display:flex;align-items:center;gap:4px;direction:rtl}.sm-rp u{width:6px;height:6px;border-radius:50%;background:var(--i);box-shadow:0 0 0 1.5px var(--halo)}
.sm-line{position:absolute;z-index:3;left:6px;right:6px;bottom:5px;display:none;align-items:center;gap:6px;direction:rtl;pointer-events:none}.sm.sm-mini .sm-line{display:flex}.sm-line>*{pointer-events:auto}
.sm-where{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:12.5px;padding-inline:6px;text-shadow:0 0 3px var(--halo),0 0 6px var(--halo);pointer-events:none!important}.sm-line .sm-b{height:26px;min-width:26px;padding:0 9px;font-size:11.5px}
.sm-dist{font-weight:700;color:var(--p);direction:rtl}.sm-dist span{opacity:.6}.sm-fl{overflow:hidden;max-width:96px;flex:0 1 auto;justify-content:flex-start}.sm-fl b{overflow:hidden;text-overflow:ellipsis}
.sm-hn{padding:0!important;width:26px}
/* what is under the pointer; on touch a card at the foot with its buttons */
.sm-card{position:absolute;z-index:5;left:0;top:0;max-width:min(320px,86%);padding:8px 13px 9px;border-radius:13px;background:color-mix(in srgb,var(--bg,#fff) 93%,transparent);border:1px solid color-mix(in srgb,var(--i) 14%,transparent);box-shadow:0 6px 22px rgba(0,0,0,.2);direction:rtl;pointer-events:none;line-height:1.4}
.sm-card b{font-size:15px;display:block}.sm-card .sm-ce{direction:ltr;text-align:right;font:500 12px/1.35 system-ui,-apple-system,sans-serif;opacity:.8}.sm-card small{display:block;font-size:12px;opacity:.85;margin-top:2px}.sm-card .sm-no{color:color-mix(in srgb,var(--p) 85%,var(--i));opacity:1}
.sm-card .sm-acts{display:none;gap:8px;margin-top:9px}.sm-card.sm-dock{left:50%;top:auto;bottom:12px;transform:translateX(-50%)!important;pointer-events:auto;min-width:250px}.sm-card.sm-dock .sm-acts{display:flex}.sm-acts .sm-b{flex:1;height:44px;font-size:14px}.sm-acts .sm-go{background:var(--i);color:var(--bg,#fff)}
.sm-tip{position:absolute;z-index:6;left:50%;top:58px;transform:translateX(-50%);max-width:90%;padding:6px 13px;border-radius:12px;background:rgba(12,16,22,.84);color:#f3f1ea;text-align:center;direction:rtl;pointer-events:none}.sm.sm-mini .sm-tip{top:36px;font-size:11.5px;padding:4px 9px;width:max-content;max-width:92%}
.sm-tip .sm-en{display:block;font-size:.86em}.sm.sm-2d{--g:color-mix(in srgb,var(--bg,#f6f1e8) 88%,transparent)!important}
.sm-list{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
/* embedded in a page of text */
.sm.sm-full.sm-embed{position:absolute;inset:0;width:auto;height:auto;z-index:0;border:0;border-radius:0;box-shadow:none;background:none!important;backdrop-filter:none;-webkit-backdrop-filter:none}
.sm-embed .sm-top{padding:10px;direction:ltr}.sm-embed[dir=rtl] .sm-scale span{direction:rtl}.sm-embed .sm-dial{top:10px}.sm-embed .sm-zoom{top:70px;display:flex}.sm-embed .sm-n b[lang=en]{font:600 12px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif}.sm-embed .sm-floors button{min-height:30px;padding:2px 11px}.sm-embed .sm-floors{padding:3px;gap:1px}.sm-embed .sm-floors button .sm-en{font-size:12.5px;opacity:1;text-align:left}
.sm-embed .sm-key{left:14px;right:14px;bottom:8px;font-size:11.5px;justify-content:flex-start}.sm-embed .sm-scale{bottom:30px}.sm-embed .sm-key .sm-en,.sm-embed .sm-tip .sm-en{display:inline;font-size:1em;opacity:1}.sm-embed .sm-card .sm-ce:first-child{font-size:14.5px;font-weight:600;opacity:1}.sm-embed .sm-card .sm-ce{text-align:start}.sm-embed .sm-floors{max-height:calc(100% - 120px);top:auto;bottom:58px;transform:none}
.sm-embed :is(.sm-card,.sm-tip){direction:inherit}
/* the floors in a row, the scale and the key under the map, never over it */
.sm-embed .sm-view{bottom:54px}.sm-embed .sm-floors:not([hidden]){left:0;right:0;bottom:52px;max-height:none;flex-direction:row;gap:4px;padding:0 10px;overflow:auto hidden;border:0;border-radius:0;background:none;mask-image:linear-gradient(90deg,transparent,#000 22px calc(100% - 22px),transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 22px calc(100% - 22px),transparent)}.sm-embed .sm-floors::before,.sm-embed .sm-floors::after{content:"";flex:none;width:12px}.sm-embed:has(.sm-floors:not([hidden])) .sm-view{bottom:102px}
.sm-embed .sm-floors button{flex:none;max-width:none;min-height:44px}.sm-embed .sm-key{font-size:11px;flex-wrap:nowrap;white-space:nowrap}
@media (pointer:fine){.sm-embed .sm-floors button{min-height:34px}.sm-embed .sm-floors:not([hidden]){bottom:54px}}
@media (max-width:600px){.sm-embed .sm-apart{display:none}}
.sm-a.sm-sel{fill:color-mix(in srgb,var(--p) 45%,var(--f))!important;stroke:var(--p)!important;stroke-width:2.5px}
/* the goal in the scene */
.sm-beacon{position:fixed;left:0;top:0;z-index:1;pointer-events:none;color:#fff}.sm-beacon i{position:absolute;left:-7px;top:-7px;width:14px;height:14px;border-radius:50%;background:var(--pin,#a2462c);border:2.5px solid #fff;box-sizing:border-box;box-shadow:0 0 0 7px color-mix(in srgb,var(--pin,#a2462c) 26%,transparent),0 2px 8px rgba(0,0,0,.4)}.sm-beacon span{position:absolute;left:0;top:-46px;transform:translateX(-50%);display:flex;gap:6px;align-items:baseline;padding:3px 10px;border-radius:999px;background:rgba(14,18,24,.62);white-space:nowrap;direction:rtl}.sm-beacon b{font:600 13px/1.5 Vazirmatn,Vazir,Tahoma,sans-serif}.sm-beacon small{font-size:10.5px;opacity:.8;direction:ltr}.sm-beacon.sm-out i{opacity:.85;transform:scale(.8)}
/* the flat map */
.sm-a{fill:var(--f);stroke:color-mix(in srgb,var(--f) 55%,#000);vector-effect:non-scaling-stroke;stroke-width:1px}[data-theme=night] .sm-a.sm-built{fill:color-mix(in srgb,var(--f) 62%,#1b2536)}.sm-a.sm-built{cursor:pointer}
.sm.sm-full .sm-a.sm-built:hover,.sm-a.sm-built:focus-visible,.sm-a.sm-hot{fill:color-mix(in srgb,var(--f) 70%,#fff);stroke:var(--p);stroke-width:2px;outline:none}.sm-a.sm-shell:not(.sm-hot,:hover){fill:color-mix(in srgb,var(--f) 50%,#8b8577);stroke-dasharray:5 2}.sm-a.sm-not{fill:url(#sm-hatch);stroke:#8c8c8c;stroke-dasharray:3 2;cursor:not-allowed}
.sm-a.sm-built:is(.sm-court,.sm-garden,.sm-park,.sm-hill,.sm-terrace){fill-opacity:.85}.sm-off{opacity:.2;pointer-events:none}.sm-a.sm-off{pointer-events:auto;cursor:pointer}.sm-t.sm-off,.sm-t.sm-small,.sm-t.sm-near{display:none}
.sm-p{fill:none;stroke:color-mix(in srgb,var(--i) 35%,transparent);stroke-width:1.5px;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.sm-p-water{stroke:#5d9ccc;stroke-width:2.5px}.sm-p-wall{stroke:#7d6248;stroke-width:2.5px}.sm-p-stair{stroke-dasharray:2 2}
.sm-t{font-size:calc(var(--mpp,.3) * 12.5px);text-anchor:middle;dominant-baseline:middle;fill:var(--i);paint-order:stroke;stroke:var(--bg,#fff);stroke-width:calc(var(--mpp,.3) * 3px);stroke-linejoin:round;pointer-events:none;font-weight:600}.sm-t .sm-tl-en{font-size:.8em;font-weight:400;opacity:.85}.sm-tn{fill:color-mix(in srgb,var(--i) 60%,transparent);font-weight:400}.sm.sm-mini .sm-t{display:none}
.sm-cone{fill:var(--p);fill-opacity:.3;stroke:var(--p);stroke-width:1.5px;vector-effect:non-scaling-stroke;pointer-events:none}.sm-dot{fill:var(--p);stroke:#fff;stroke-width:2px;vector-effect:non-scaling-stroke;pointer-events:none}.sm-me.sm-set .sm-cone{fill-opacity:.14;stroke-dasharray:4 3}.sm-me.sm-dim{opacity:.45}
.sm-route{fill:none;stroke:var(--p);stroke-width:5px;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;pointer-events:none}.sm-goal{fill:var(--p);stroke:#fff;stroke-width:2.5px;vector-effect:non-scaling-stroke;pointer-events:none}
.btn.sm-btn.sm-on{background:color-mix(in srgb,var(--glass,#fff) 60%,var(--ink,#000) 16%)}
/* while the full map is open the caption shrinks to its name, clear of the map */
body.sm-open .label{padding:8px 16px;height:46px;justify-content:center;overflow:hidden}body.sm-open .label>:not(b){display:none!important}body.sm-open .label b{font-size:18px}
@media (max-width:1000px){.sm.sm-full{bottom:124px}}
@media (pointer:coarse){.sm-b{min-width:44px;height:44px}.sm-zoom{display:none}.sm-floors button{min-height:44px}.sm.sm-mini .sm-top .sm-b{min-width:36px;width:36px;height:36px}.sm-line .sm-b{height:34px}.sm-hn{width:34px}}
@media (max-width:600px){.sm.sm-mini{left:12px;top:60px;width:200px;height:186px}.sm.sm-mini .sm-where{display:none}.sm.sm-mini .sm-line{justify-content:flex-end}.sm.sm-mini .sm-fl{max-width:112px}.btn.sm-btn span{display:none}
 .sm.sm-full{left:0;right:0;top:58px;bottom:58px;border-radius:22px 22px 0 0;border-inline:0}body.sm-open .label,body.sm-open .ui .pn{opacity:0;pointer-events:none}
 .sm-top{padding:8px 8px;gap:5px}.sm-top .sm-title{max-width:112px}.sm-title b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sm-title .sm-en{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .sm-floors{right:8px;top:auto;bottom:44px;transform:none;max-height:50%}.sm-floors button .sm-en{font-size:9.5px}.sm-dial{left:8px;top:60px;width:46px;height:46px}.sm-key{right:12px;left:12px;bottom:8px;font-size:10.5px;gap:2px 10px;justify-content:flex-start}.sm-key .sm-en,.sm-key .sm-kw{display:none}.sm-scale{bottom:32px}.sm-card.sm-dock{bottom:10px;width:calc(100% - 20px);max-width:none}.sm.sm-picked :is(.sm-floors,.sm-key,.sm-scale){display:none}.sm-n b{font-size:12px}.sm-n span{font-size:9.5px}}
@media (prefers-contrast:more){.sm,.sm.sm-full{--g:var(--bg,#fff)}}
@media (prefers-reduced-motion:reduce){.sm *{transition:none!important}}`;
  document.head.append(st);
}
