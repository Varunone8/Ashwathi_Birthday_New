/* =========================================================
   ASHWATHI — Cinematic Portal Intro
   Video2 (dream)  --scroll-->  [portal zoom]  --scroll-->  Video1 (reveal)
   Uses GSAP ScrollTrigger with scrub = scroll-scrubbed video.
   ========================================================= */
gsap.registerPlugin(ScrollTrigger);

const vDream  = document.getElementById('v-dream');
const vReveal = document.getElementById('v-reveal');
const portal  = document.getElementById('portal');
const wash    = document.getElementById('color-wash');
const hint    = document.getElementById('scroll-hint');
const fill    = document.getElementById('progress-fill');
const pre     = document.getElementById('preloader');
const music   = document.getElementById('bg-music');

/* ---------- 1) Preloader: hide when 1st video is ready ---------- */
function hidePreloader(){ pre.classList.add('done'); }
if (vDream.readyState >= 3) hidePreloader();
else vDream.addEventListener('loadeddata', hidePreloader);
// safety net
setTimeout(hidePreloader, 3500);

/* ---------- 2) Autoplay (muted autoplay is browser-legal) ---------- */
const tryPlay = el => el.play().catch(()=>{});
tryPlay(vDream);
// start reveal video slightly later so it's in sync when portal opens
window.addEventListener('load', () => setTimeout(()=>tryPlay(vReveal), 400));

/* ---------- 3) Reduced-motion: skip the whole scrub, show reveal ---------- */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce){
  vDream.style.display = 'none';
  vReveal.style.opacity = 1; vReveal.style.transform='none'; vReveal.style.filter='none';
  ScrollTrigger.refresh();
}

/* ---------- 4) THE MASTER SCROLL TIMELINE (scrubbed) ---------- */
if (!reduce){
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#stage',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,            // 1s smoothing = buttery cinematic feel
      onUpdate: st => { fill.style.width = (st.progress*100)+'%'; }
    }
  });

  /* PHASE A (0 → 0.35): linger on the dreamer, slow push-in */
  tl.to(vDream, { scale: 1.12, filter: 'blur(0px)', duration: 0.35, ease:'none' }, 0)
    .to(hint,   { opacity: 0, duration: 0.12 }, 0.02);

  /* PHASE B (0.35 → 0.66): the MATCH-CUT PORTAL */
  tl.to(portal, { opacity:1, scale: 1, duration: 0.10, ease:'power2.out' }, 0.35)
    .to(portal, { scale: 60, opacity: 0, duration: 0.30, ease:'power2.in' }, 0.45) // iris explodes
    .to(wash,   { opacity: 1, duration: 0.22 }, 0.40)                            // peach→lavender wash
    .to(vDream, { scale: 2.4, opacity: 0, filter:'blur(20px)', duration: 0.28, ease:'power2.in' }, 0.40)
    .to(vReveal,{ opacity: 1, scale: 1, filter:'blur(0px)', duration: 0.30, ease:'power2.out' }, 0.48)
    .to(wash,   { opacity: 0, duration: 0.20 }, 0.62);                           // wash dissolves, video shows

  /* PHASE C (0.66 → 1): settle on the reveal, gentle drift */
  tl.to(vReveal, { scale: 1.06, duration: 0.34, ease:'none' }, 0.66);
}

/* ---------- 5) Gift card reveal on scroll ---------- */
gsap.from('.card', {
  opacity: 0, y: 60, scale: .96, duration: 1, ease:'power3.out',
  scrollTrigger: { trigger:'#gift', start:'top 75%' }
});

/* ---------- 6) Music toggle ---------- */
const mBtn = document.getElementById('music-btn');
let playing = false;
mBtn.addEventListener('click', () => {
  if (!playing){ music.play().catch(()=>{}); mBtn.textContent='🎵 music on'; }
  else { music.pause(); mBtn.textContent='🎵 music off'; }
  playing = !playing;
});

/* ---------- 7) Replay = scroll back to top ---------- */
document.getElementById('replay-btn').addEventListener('click', (e)=>{
  e.preventDefault();
  gsap.to(window, { duration: 1.2, ease:'power2.inOut', scrollTo: 0 });
  // if scrollTo plugin not loaded, fallback:
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- 8) Refresh after fonts/images settle ---------- */
window.addEventListener('load', () => ScrollTrigger.refresh());