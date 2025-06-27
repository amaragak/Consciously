(function(){console.log("Conciously Extension content script loaded");chrome.runtime.onMessage.addListener((e,o,t)=>{if(e.action==="playNotificationSound"&&(d(),t({success:!0})),e.action==="checkSiteBlocked"){const s=window.location.hostname;t({domain:s})}});function d(){try{const e=new(window.AudioContext||window.webkitAudioContext),o=e.createOscillator(),t=e.createGain();o.connect(t),t.connect(e.destination),o.frequency.setValueAtTime(800,e.currentTime),o.frequency.setValueAtTime(600,e.currentTime+.1),o.frequency.setValueAtTime(800,e.currentTime+.2),t.gain.setValueAtTime(.3,e.currentTime),t.gain.exponentialRampToValueAtTime(.01,e.currentTime+.3),o.start(e.currentTime),o.stop(e.currentTime+.3)}catch(e){console.error("Error playing notification sound:",e)}}let c=Date.now(),r=0;document.addEventListener("visibilitychange",()=>{document.hidden?r+=Date.now()-c:c=Date.now()});setInterval(()=>{document.hidden||(r+=Date.now()-c,c=Date.now());const e=window.location.hostname;chrome.storage.local.get([`focusTime_${e}`],o=>{const t=o[`focusTime_${e}`]||0;chrome.storage.local.set({[`focusTime_${e}`]:t+r})}),r=0},3e4);function m(){const e=document.createElement("div");e.id="conciously-blocked-overlay",e.innerHTML=`
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    ">
      <div style="text-align: center; max-width: 500px; padding: 2rem;">
        <h1 style="font-size: 3rem; margin-bottom: 1rem; font-weight: bold;">🔒</h1>
        <h2 style="font-size: 2rem; margin-bottom: 1rem; font-weight: 600;">Site Blocked</h2>
        <p style="font-size: 1.2rem; margin-bottom: 2rem; opacity: 0.9;">
          This site is currently blocked by Conciously to help you stay focused.
        </p>
        <button id="conciously-override-btn" style="
          background: rgba(255, 255, 255, 0.2);
          border: 2px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        ">
          Override (5 minutes)
        </button>
      </div>
    </div>
  `,document.body.appendChild(e);const o=document.getElementById("conciously-override-btn");o&&o.addEventListener("click",()=>{e.remove();const t=window.location.hostname;chrome.storage.local.set({[`override_${t}`]:Date.now()+5*60*1e3})})}chrome.storage.sync.get(["siteGroups","blockerMode","enabledSites"],e=>{const o=window.location.hostname,t=e.siteGroups||{},s=e.blockerMode||"blocker",l=e.enabledSites||[];let a=!1;s==="blocker"?Object.values(t).forEach(n=>{n.enabled&&n.sites.some(i=>o.includes(i))&&(a=!0)}):a=!l.some(n=>o.includes(n)),a&&chrome.storage.local.get([`override_${o}`],n=>{const i=n[`override_${o}`];(!i||Date.now()>i)&&m()})});
})()
