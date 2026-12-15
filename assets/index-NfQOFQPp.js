(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){e.innerHTML=`
    <h1>Piedra Papel o Tijera</h1>
    <custom-button></custom-button>
  `}function t(e){e.innerHTML=`
    <h1>Instrucciones</h1>
    <p>Presioná jugar y elegí: piedra, papel o tijera.</p>

    <button class="play-button">Jugar</button>
  `,e.querySelector(`.play-button`)?.addEventListener(`click`,()=>{d(`/play`)})}function n(e){e.innerHTML=`
    <div class="play-page">

      <div class="countdown">
        3
      </div>

      <game-hands></game-hands>

    </div>
  `;let t=e.querySelector(`.countdown`),n=e.querySelector(`game-hands`),r=3,i=setInterval(()=>{r--,t&&(t.textContent=String(r)),r===0&&(clearInterval(i),t&&(t.textContent=`0`))},1e3);n?.addEventListener(`move-selected`,()=>{clearInterval(i),d(`/battle`)})}var r={playerMove:``,computerMove:``,playerScore:0,computerScore:0};function i(){return r}function a(e){r.playerMove=e}function o(e){r.computerMove=e}function s(){let e=r.playerMove,t=r.computerMove;return e===t?`empate`:e===`piedra`&&t===`tijera`||e===`papel`&&t===`piedra`||e===`tijera`&&t===`papel`?(r.playerScore++,`ganaste`):(r.computerScore++,`perdiste`)}function c(){r.playerScore=0,r.computerScore=0}function l(e){let t=i(),n={piedra:`✊`,papel:`✋`,tijera:`✌️`},r=t.playerMove?n[t.playerMove]:``;e.innerHTML=`
    <div class="battle-page">

      <div class="computer-hand">
        ${t.computerMove?n[t.computerMove]:``}
      </div>

      <div class="player-hand">
        ${r}
      </div>

    </div>
  `,setTimeout(()=>{d(`/result`)},1500)}function u(e){let t=s(),n=i(),r=``;r=t===`ganaste`?`Ganaste`:t===`perdiste`?`Perdiste`:`Empate`,e.innerHTML=`
    <div class="result-page">

      <h1 class="result-title">
        ${r}
      </h1>

      <div class="score">
        <h2>Score</h2>

        <p>
          Vos: ${n.playerScore}
        </p>

        <p>
          Máquina: ${n.computerScore}
        </p>
      </div>

      <button class="play-again">
        Volver a Jugar
      </button>

      <button class="reset-score">
        Resetear puntaje
      </button>

    </div>
  `;let a=e.querySelector(`.play-again`),o=e.querySelector(`.reset-score`);a?.addEventListener(`click`,()=>{d(`/play`),window.dispatchEvent(new Event(`popstate`))}),o?.addEventListener(`click`,()=>{c(),d(`/`),window.dispatchEvent(new Event(`popstate`))})}function d(e){location.hash=e}function f(r){let i=location.hash.slice(1)||`/`;i===`/`?e(r):i===`/instructions`?t(r):i===`/play`?n(r):i===`/battle`?l(r):i===`/result`?u(r):e(r)}var p=class extends HTMLElement{constructor(){super(),this.render()}render(){this.innerHTML=`
      <button>Jugar</button>
    `,this.querySelector(`button`)?.addEventListener(`click`,()=>{d(`/instructions`)})}};customElements.define(`custom-button`,p);var m=class extends HTMLElement{constructor(){super(),this.render()}render(){this.innerHTML=`
      <div class="hands">
        <button data-move="piedra">✊</button>
        <button data-move="papel">✋</button>
        <button data-move="tijera">✌️</button>
      </div>
    `,this.querySelectorAll(`button`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-move`);if(t===`piedra`||t===`papel`||t===`tijera`){a(t);let e=[`piedra`,`papel`,`tijera`];o(e[Math.floor(Math.random()*e.length)]),this.dispatchEvent(new CustomEvent(`move-selected`,{bubbles:!0}))}})})}};customElements.define(`game-hands`,m);var h=document.querySelector(`.root`);h&&f(h),window.addEventListener(`hashchange`,()=>{h&&f(h)});