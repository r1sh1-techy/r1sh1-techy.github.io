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
  <div class="pc-heart" aria-hidden="true">♥</div>
  <svg class="pc-svg" viewBox="0 0 16 16" width="96" height="96" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <g class="pc-sprite">
      <!-- ears -->
      <rect x="2" y="1" width="2" height="1" fill="currentColor"/>
      <rect x="1" y="2" width="1" height="1" fill="currentColor"/>
      <rect x="4" y="2" width="1" height="1" fill="currentColor"/>
      <rect x="2" y="2" width="2" height="1" fill="var(--pc-pink)" class="pc-ear"/>
      <rect x="12" y="1" width="2" height="1" fill="currentColor"/>
      <rect x="11" y="2" width="1" height="1" fill="currentColor"/>
      <rect x="14" y="2" width="1" height="1" fill="currentColor"/>
      <rect x="12" y="2" width="2" height="1" fill="var(--pc-pink)" class="pc-ear"/>

      <!-- head -->
      <rect x="1" y="3" width="14" height="1" fill="currentColor"/>
      <rect x="0" y="4" width="16" height="5" fill="currentColor"/>
      <rect x="1" y="9" width="14" height="1" fill="currentColor"/>

      <!-- cheeks -->
      <rect class="pc-cheek pc-cheek-l" x="2" y="7" width="2" height="1" fill="var(--pc-pink)"/>
      <rect class="pc-cheek pc-cheek-r" x="12" y="7" width="2" height="1" fill="var(--pc-pink)"/>

      <!-- eyes open -->
      <g class="pc-eyes pc-eyes-open">
        <rect x="3" y="5" width="2" height="2" fill="var(--pc-bg)"/>
        <rect x="11" y="5" width="2" height="2" fill="var(--pc-bg)"/>
        <rect class="pc-pupil pc-pupil-l" x="4" y="6" width="1" height="1" fill="currentColor"/>
        <rect class="pc-pupil pc-pupil-r" x="12" y="6" width="1" height="1" fill="currentColor"/>
      </g>
      <!-- eyes happy (hidden until happy) -->
      <g class="pc-eyes pc-eyes-happy">
        <rect x="3" y="6" width="1" height="1" fill="var(--pc-bg)"/>
        <rect x="4" y="5" width="1" height="1" fill="var(--pc-bg)"/>
        <rect x="5" y="6" width="1" height="1" fill="var(--pc-bg)"/>
        <rect x="10" y="6" width="1" height="1" fill="var(--pc-bg)"/>
        <rect x="11" y="5" width="1" height="1" fill="var(--pc-bg)"/>
        <rect x="12" y="6" width="1" height="1" fill="var(--pc-bg)"/>
      </g>
      <!-- eyes sleepy -->
      <g class="pc-eyes pc-eyes-sleepy">
        <rect x="3" y="6" width="3" height="1" fill="var(--pc-bg)"/>
        <rect x="10" y="6" width="3" height="1" fill="var(--pc-bg)"/>
      </g>

      <!-- nose/mouth -->
      <rect x="7" y="6" width="2" height="1" fill="var(--pc-pink)"/>
      <rect x="6" y="7" width="1" height="1" fill="var(--pc-bg)"/>
      <rect x="8" y="7" width="1" height="1" fill="var(--pc-bg)"/>
      <rect x="7" y="8" width="2" height="1" fill="var(--pc-bg)" opacity="0.55"/>

      <!-- whiskers -->
      <rect x="0" y="6" width="2" height="1" fill="var(--pc-bg)" opacity="0.75"/>
      <rect x="0" y="8" width="2" height="1" fill="var(--pc-bg)" opacity="0.75"/>
      <rect x="14" y="6" width="2" height="1" fill="var(--pc-bg)" opacity="0.75"/>
      <rect x="14" y="8" width="2" height="1" fill="var(--pc-bg)" opacity="0.75"/>

      <!-- body -->
      <rect x="2" y="10" width="11" height="3" fill="currentColor"/>
      <rect x="4" y="10" width="5" height="2" fill="var(--pc-bg)" opacity="0.14"/>
      <!-- paws -->
      <rect x="3" y="13" width="2" height="1" fill="currentColor"/>
      <rect x="5" y="13" width="1" height="1" fill="var(--pc-bg)"/>
      <rect x="9" y="13" width="1" height="1" fill="var(--pc-bg)"/>
      <rect x="10" y="13" width="2" height="1" fill="currentColor"/>

      <!-- tail -->
      <g class="pc-tail">
        <rect x="13" y="10" width="1" height="1" fill="currentColor"/>
        <rect x="14" y="9" width="1" height="1" fill="currentColor"/>
        <rect x="15" y="8" width="1" height="2" fill="currentColor"/>
      </g>
    </g>
  </svg>`;
  document.body.appendChild(root);

  const style = document.createElement('style');
  style.textContent = `
    #pixel-cat{
      position:fixed; right:18px; bottom:18px; z-index:999;
      width:96px; height:96px; cursor:pointer; user-select:none;
      color:#111; --pc-bg:#f6f6f2; --pc-pink:#d8a0a8;
      image-rendering:pixelated; image-rendering:crisp-edges;
      transition:transform .12s ease;
      filter: drop-shadow(0 3px 0 rgba(0,0,0,.18));
      -webkit-tap-highlight-color: transparent;
    }
    /* dark theme support (Beacon uses data-theme on html + prefers-color-scheme) */
    html[data-theme="dark"] #pixel-cat, .dark #pixel-cat { color:#f2f2ee; --pc-bg:#1a1a1a; --pc-pink:#c58b96; }
    @media (prefers-color-scheme: dark){
      html:not([data-theme="light"]) #pixel-cat{ color:#f2f2ee; --pc-bg:#1a1a1a; --pc-pink:#c58b96; }
    }
    #pixel-cat:hover{ transform:translateY(-3px) scale(1.02); }
    #pixel-cat:focus-visible{ outline:2px solid currentColor; outline-offset:4px; }
    #pixel-cat .pc-svg{ display:block; width:96px; height:96px; }
    #pixel-cat .pc-bubble{
      position:absolute; left:50%; bottom:100px; transform:translateX(-50%) translateY(6px) scale(0.95);
      background:var(--pc-bg); color:currentColor; border:2px solid currentColor;
      padding:5px 9px; font:700 12px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace; white-space:nowrap;
      opacity:0; pointer-events:none; transition:opacity .15s ease, transform .15s ease;
      box-shadow:3px 3px 0 currentColor;
    }
    #pixel-cat .pc-bubble.show{ opacity:1; transform:translateX(-50%) translateY(0) scale(1); }
    #pixel-cat .pc-bubble:empty{ display:none; }
    #pixel-cat .pc-heart{
      position:absolute; left:50%; top:6px; transform:translateX(-50%) translateY(0) scale(1);
      color:var(--pc-pink); font:700 16px/1 monospace; opacity:0; pointer-events:none;
    }
    #pixel-cat.love .pc-heart{ animation:pc-heart .8s ease forwards; }
    @keyframes pc-heart{
      0%{opacity:0; transform:translateX(-50%) translateY(0) scale(0.6)}
      20%{opacity:1; transform:translateX(-50%) translateY(-6px) scale(1)}
      100%{opacity:0; transform:translateX(-50%) translateY(-34px) scale(1.2)}
    }

    /* eye states */
    #pixel-cat .pc-eyes-happy, #pixel-cat .pc-eyes-sleepy{ display:none; }
    #pixel-cat.blink .pc-eye{ transform:scaleY(0.15); transform-box: fill-box; transform-origin:center; }
    #pixel-cat.happy .pc-eyes-open, #pixel-cat.happy .pc-eyes-sleepy{ display:none; }
    #pixel-cat.happy .pc-eyes-happy{ display:block; }
    #pixel-cat.sleepy .pc-eyes-open, #pixel-cat.sleepy .pc-eyes-happy{ display:none; }
    #pixel-cat.sleepy .pc-eyes-sleepy{ display:block; }

    /* reactions */
    #pixel-cat.hop{ animation:pc-hop .35s steps(2,end); }
    @keyframes pc-hop{ 0%,100%{transform:translateY(0)} 40%{transform:translateY(-16px)} 60%{transform:translateY(-12px)} }
    #pixel-cat.wiggle .pc-tail{ animation:pc-tail .14s steps(2,end) 4; transform-box: fill-box; transform-origin:13px 10px; }
    @keyframes pc-tail{ 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-35deg)} }
    #pixel-cat.squish .pc-svg{ animation:pc-squish .35s steps(3,end); transform-origin:bottom center; }
    @keyframes pc-squish{ 0%,100%{transform:scale(1,1)} 35%{transform:scale(1.18,.82)} 65%{transform:scale(.94,1.06)} }
    #pixel-cat.nap .pc-sprite{ animation:pc-nap 1.2s ease-in-out; transform-origin:bottom center; }
    @keyframes pc-nap{ 0%,100%{transform:translateY(0) scale(1,1)} 30%,70%{transform:translateY(2px) scale(1.06,.92)} }
    #pixel-cat.spin .pc-svg{ animation:pc-spin .45s steps(4,end); transform-origin:50% 70%; }
    @keyframes pc-spin{ 0%{transform:rotate(0deg)} 25%{transform:rotate(-8deg)} 50%{transform:rotate(8deg)} 75%{transform:rotate(-6deg)} 100%{transform:rotate(0deg)} }
    #pixel-cat.love .pc-svg{ animation:pc-bounce .45s steps(2,end); transform-origin:bottom center; }
    @keyframes pc-bounce{ 0%,100%{transform:scale(1,1)} 30%{transform:scale(1.1,.9)} 55%{transform:scale(.96,1.06) translateY(-6px)} }

    @media (max-width:640px){
      #pixel-cat{ right:10px; bottom:10px; width:80px; height:80px; }
      #pixel-cat .pc-svg{width:80px;height:80px;}
      #pixel-cat .pc-bubble{ bottom:84px; font-size:11px; }
    }
    @media (prefers-reduced-motion: reduce){
      #pixel-cat, #pixel-cat *{ animation:none !important; transition:none !important; }
    }
  `;
  document.head.appendChild(style);

  const bubble = root.querySelector('.pc-bubble');
  const msgs = [
    'meow!', 'prrp :3', 'nya~', 'mrrp?', 'boop!', 'pet pet~',
    '*purrs*', 'hiss?? jk :3', 'feed me', 'zZz...', 'nyanya~', 'hi human!', 'rawr~'
  ];
  let msgTimer = null;
  let resetTimer = null;
  function say(text){
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => bubble.classList.remove('show'), 1300);
  }

  // idle blink (skip when reduced motion)
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let blinkTimer = null;
  function scheduleBlink(){
    if (reduce) return;
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(() => {
      if (!root.classList.contains('sleepy') && !root.classList.contains('happy')) {
        root.classList.add('blink');
        setTimeout(() => { root.classList.remove('blink'); scheduleBlink(); }, 140);
      } else {
        scheduleBlink();
      }
    }, 2200 + Math.random() * 3000);
  }
  scheduleBlink();

  // click reactions
  let clickCount = 0;
  const actions = ['hop', 'wiggle', 'squish', 'spin', 'love', 'nap'];
  function react(){
    clickCount++;
    root.classList.remove('hop','wiggle','squish','spin','love','nap','happy','sleepy');
    clearTimeout(resetTimer);
    // force reflow to restart animation
    void root.offsetWidth;
    const action = actions[(clickCount - 1) % actions.length];
    root.classList.add(action);

    if (action === 'hop') { say(msgs[Math.floor(Math.random()*msgs.length)]); }
    else if (action === 'wiggle') { say('mrrp~ tail wag!'); }
    else if (action === 'squish') { say('squish! >w<'); }
    else if (action === 'spin') { say('zoomies!!'); }
    else if (action === 'love') { root.classList.add('happy'); say('i luv u <3'); }
    else if (action === 'nap') { root.classList.add('sleepy'); say('eepy... zZz'); }

    const hold = (action === 'nap') ? 1600 : 700;
    resetTimer = setTimeout(() => root.classList.remove('happy','sleepy'), hold);
  }

  root.addEventListener('click', react);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); react(); }
  });
})();
