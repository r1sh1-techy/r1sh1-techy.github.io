(() => {
  if (document.getElementById('pixel-cat')) return;
  const root = document.createElement('div');
  root.id = 'pixel-cat';
  root.setAttribute('aria-label', 'A pixel cat. Click to pet.');
  root.setAttribute('role', 'button');
  root.setAttribute('tabindex', '0');
  root.title = 'pet me';
  root.innerHTML = `
  <div class="pc-bubble" aria-hidden="true"></div>
  <svg class="pc-svg" viewBox="0 0 16 16" width="64" height="64" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <!-- ears -->
    <rect x="2" y="2" width="1" height="1" fill="currentColor"/>
    <rect x="3" y="1" width="1" height="2" fill="currentColor"/>
    <rect x="4" y="2" width="1" height="1" fill="currentColor"/>
    <rect x="11" y="2" width="1" height="1" fill="currentColor"/>
    <rect x="12" y="1" width="1" height="2" fill="currentColor"/>
    <rect x="13" y="2" width="1" height="1" fill="currentColor"/>
    <!-- head -->
    <rect x="2" y="3" width="12" height="1" fill="currentColor"/>
    <rect x="1" y="4" width="14" height="5" fill="currentColor"/>
    <!-- eyes -->
    <rect class="pc-eye pc-eye-l" x="4" y="5" width="2" height="2" fill="var(--pc-bg)"/>
    <rect class="pc-eye pc-eye-r" x="10" y="5" width="2" height="2" fill="var(--pc-bg)"/>
    <!-- pupils -->
    <rect class="pc-pupil pc-pupil-l" x="5" y="6" width="1" height="1" fill="currentColor"/>
    <rect class="pc-pupil pc-pupil-r" x="11" y="6" width="1" height="1" fill="currentColor"/>
    <!-- nose/mouth -->
    <rect x="7" y="7" width="2" height="1" fill="var(--pc-bg)"/>
    <rect x="6" y="8" width="1" height="1" fill="var(--pc-bg)"/>
    <rect x="9" y="8" width="1" height="1" fill="var(--pc-bg)"/>
    <!-- body -->
    <rect x="2" y="9" width="12" height="4" fill="currentColor"/>
    <rect x="3" y="10" width="4" height="2" fill="var(--pc-bg)" opacity="0.18"/>
    <!-- paws -->
    <rect x="3" y="13" width="2" height="1" fill="currentColor"/>
    <rect x="6" y="13" width="1" height="1" fill="var(--pc-bg)"/>
    <rect x="9" y="13" width="1" height="1" fill="var(--pc-bg)"/>
    <rect x="11" y="13" width="2" height="1" fill="currentColor"/>
    <!-- tail -->
    <g class="pc-tail">
      <rect x="14" y="9" width="1" height="1" fill="currentColor"/>
      <rect x="15" y="8" width="1" height="2" fill="currentColor"/>
    </g>
  </svg>`;
  document.body.appendChild(root);

  const style = document.createElement('style');
  style.textContent = `
    #pixel-cat{
      position:fixed; right:18px; bottom:18px; z-index:999;
      width:64px; height:64px; cursor:pointer; user-select:none;
      color:#111; --pc-bg:#f6f6f2;
      image-rendering:pixelated; image-rendering:crisp-edges;
      transition:transform .12s ease;
      filter: drop-shadow(0 2px 0 rgba(0,0,0,.15));
      -webkit-tap-highlight-color: transparent;
    }
    /* dark theme support (Beacon uses data-theme on html + prefers-color-scheme) */
    html[data-theme="dark"] #pixel-cat, .dark #pixel-cat { color:#f2f2ee; --pc-bg:#1a1a1a; }
    @media (prefers-color-scheme: dark){
      html:not([data-theme="light"]) #pixel-cat{ color:#f2f2ee; --pc-bg:#1a1a1a; }
    }
    #pixel-cat:hover{ transform:translateY(-2px); }
    #pixel-cat:focus-visible{ outline:2px solid currentColor; outline-offset:4px; }
    #pixel-cat .pc-svg{ display:block; width:64px; height:64px; }
    #pixel-cat .pc-bubble{
      position:absolute; left:50%; bottom:72px; transform:translateX(-50%) translateY(6px);
      background:var(--pc-bg); color:currentColor; border:2px solid currentColor;
      padding:4px 8px; font:700 12px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace; white-space:nowrap;
      opacity:0; pointer-events:none; transition:opacity .15s ease, transform .15s ease;
      box-shadow:2px 2px 0 currentColor;
    }
    #pixel-cat .pc-bubble.show{ opacity:1; transform:translateX(-50%) translateY(0); }
    #pixel-cat .pc-bubble:empty{ display:none; }
    /* idle blink */
    #pixel-cat.blink .pc-eye{ transform:scaleY(0.15); transform-box: fill-box; transform-origin:center; }
    /* reactions */
    #pixel-cat.hop{ animation:pc-hop .35s ease; }
    @keyframes pc-hop{ 0%,100%{transform:translateY(0)} 40%{transform:translateY(-14px)} 60%{transform:translateY(-10px)} }
    #pixel-cat.wiggle .pc-tail{ animation:pc-tail .14s linear 4; transform-box: fill-box; transform-origin:14px 10px; }
    @keyframes pc-tail{ 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-28deg)} }
    #pixel-cat.squish .pc-svg{ animation:pc-squish .35s ease; transform-origin:bottom center; }
    @keyframes pc-squish{ 0%,100%{transform:scale(1,1)} 35%{transform:scale(1.15,.85)} 65%{transform:scale(.95,1.05)} }
    @media (max-width:640px){
      #pixel-cat{ right:12px; bottom:12px; width:56px; height:56px; }
      #pixel-cat .pc-svg{width:56px;height:56px;}
      #pixel-cat .pc-bubble{ bottom:62px; font-size:11px; }
    }
    @media (prefers-reduced-motion: reduce){
      #pixel-cat, #pixel-cat *{ animation:none !important; transition:none !important; }
    }
  `;
  document.head.appendChild(style);

  const bubble = root.querySelector('.pc-bubble');
  const msgs = ['meow!', 'prrp :3', 'nya~', '*blink*', 'mrrp?', '<3'];
  let msgTimer = null;
  function say(text){
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => bubble.classList.remove('show'), 1200);
  }

  // idle blink (skip when reduced motion)
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let blinkTimer = null;
  function scheduleBlink(){
    if (reduce) return;
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(() => {
      root.classList.add('blink');
      setTimeout(() => { root.classList.remove('blink'); scheduleBlink(); }, 140);
    }, 2200 + Math.random() * 3000);
  }
  scheduleBlink();

  // click reactions
  let clickCount = 0;
  function react(){
    clickCount++;
    root.classList.remove('hop','wiggle','squish');
    // force reflow to restart animation
    void root.offsetWidth;
    const r = clickCount % 4;
    if (r === 1){ root.classList.add('hop'); say(msgs[Math.floor(Math.random()*msgs.length)]); }
    else if (r === 2){ root.classList.add('wiggle'); say('mrrp~'); }
    else if (r === 3){ root.classList.add('squish'); say('<3'); }
    else { root.classList.add('hop'); say('nya!'); }
  }

  root.addEventListener('click', react);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); react(); }
  });
})();
