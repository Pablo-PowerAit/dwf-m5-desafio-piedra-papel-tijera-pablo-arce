(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`https://dwf-m5-desafio-piedra-papel-tijera-pablo-arce-production.up.railway.app/api`;async function t(t,n={}){let r=await fetch(`${e}${t}`,{...n,headers:{"Content-Type":`application/json`}}),i=await r.json();if(!r.ok)throw Error(i.error||`Error al comunicarse con el servidor`);return i}function n(e){return t(`/rooms`,{method:`POST`,body:JSON.stringify({name:e})})}function r(e,n){return t(`/rooms/${e}/join`,{method:`POST`,body:JSON.stringify({name:n})})}function i(e){return t(`/rooms/${e}`)}function a(e,n,r){return t(`/rooms/${e}/moves`,{method:`POST`,body:JSON.stringify({playerId:n,move:r})})}function o(e,n){return t(`/rooms/${e}/next-round`,{method:`POST`,body:JSON.stringify({playerId:n})})}function s(e){e.innerHTML=`
    <main class="welcome-page">
      <header class="welcome-header">
        <p class="welcome-eyebrow">EL JUEGO DE SIEMPRE</p>
        <h1>Piedra, Papel o Tijera</h1>
      </header>

      <label class="welcome-name-label" for="player-name">Tu nombre</label>
      <input
        id="player-name"
        class="welcome-input welcome-name-input"
        placeholder="Escribí tu nombre"
        maxlength="24"
      />

      <div class="welcome-options">
        <section class="welcome-card">
          <h2>Crear una sala</h2>
          <p>Invitá a otra persona con el código de la sala.</p>
          <button id="create-room" class="welcome-button">
            Nuevo juego
          </button>
        </section>

        <section class="welcome-card">
          <h2>Unirme a una sala</h2>
          <p>Escribí el código que te compartieron.</p>
          <input
            id="room-code"
            class="welcome-input"
            placeholder="Código de sala"
          />
          <button id="join-room" class="welcome-button">
            Ingresar a una sala
          </button>
        </section>
      </div>

      <p id="message" class="welcome-message" role="status"></p>
    </main>
  `;let t=e.querySelector(`#player-name`),i=e.querySelector(`#room-code`),a=e.querySelector(`#message`);e.querySelector(`#create-room`)?.addEventListener(`click`,async()=>{let e=t?.value.trim()||``;if(!e)a&&(a.textContent=`Escribí tu nombre primero.`),t?.focus();else try{let t=await n(e);localStorage.setItem(`roomId`,t.roomId),localStorage.setItem(`playerId`,t.playerId),localStorage.setItem(`playerName`,e),w(`/lobby`)}catch(e){a&&(a.textContent=e instanceof Error?e.message:`No se pudo crear la sala.`)}}),e.querySelector(`#join-room`)?.addEventListener(`click`,async()=>{let e=t?.value.trim()||``,n=i?.value.trim()||``;if(!e||!n)a&&(a.textContent=`Escribí tu nombre y el código de sala.`);else try{let t=await r(n,e);localStorage.setItem(`roomId`,t.roomId),localStorage.setItem(`playerId`,t.playerId),localStorage.setItem(`playerName`,e),w(`/lobby`)}catch(e){a&&(a.textContent=e instanceof Error?e.message:`No se pudo ingresar.`)}})}function c(e){e.innerHTML=`
    <h1>Instrucciones</h1>
    <p>Presioná jugar y elegí: piedra, papel o tijera.</p>

    <button class="play-button">Jugar</button>
  `,e.querySelector(`.play-button`)?.addEventListener(`click`,()=>{w(`/play`)})}var l=`https://dwf-m5-desafio-piedra-papel-tijera-pablo-arce-production.up.railway.app/api`,u=5e3,d={piedra:`✊ Piedra`,papel:`✋ Papel`,tijera:`✌️ Tijera`},f={piedra:`✊`,papel:`✋`,tijera:`✌️`};function p(e){let t=localStorage.getItem(`roomId`),n=localStorage.getItem(`playerId`);if(!t||!n){e.textContent=`Faltan los datos de la sala.`;return}let r=t,s=n;e.innerHTML=`
    <main class="online-game">
      <h1>Piedra, Papel o Tijera</h1>
      <p id="round-count" class="round-count">Ronda 1/3</p>
      <p id="game-status" class="game-status" hidden></p>
      <p id="match-score" class="match-score"></p>

      <div id="countdown" class="countdown" hidden>5</div>

      <div id="move-buttons" class="hands">
        <button data-move="piedra" aria-label="Piedra">✊</button>
        <button data-move="papel" aria-label="Papel">✋</button>
        <button data-move="tijera" aria-label="Tijera">✌️</button>
      </div>

      <section id="battle-animation" class="battle-stage" hidden>
        <div id="top-hand" class="battle-hand battle-top"></div>
        <div id="bottom-hand" class="battle-hand battle-bottom"></div>
      </section>

      <section id="round-result" class="round-result" hidden>
        <h2 id="result-message"></h2>
        <p id="round-moves"></p>
        <p id="score" class="score"></p>
        <p id="match-winner" class="match-winner" hidden></p>

        <div class="result-actions">
          <button id="next-round" class="primary-button">
            Siguiente ronda, ¡a ver si ganás!
          </button>
          <button id="rematch" class="primary-button rematch-button" hidden>
            Volver a jugar
          </button>
        </div>
      </section>

      <section id="abandoned-panel" class="round-result abandoned-panel" hidden>
        <h2 id="abandoned-message"></h2>
      </section>

      <button id="exit-game" class="secondary-button exit-game">
        Abandonar partida
      </button>
    </main>
  `;let c=e.querySelector(`#game-status`),p=e.querySelector(`#round-count`),m=e.querySelector(`#countdown`),h=e.querySelector(`#match-score`),g=e.querySelector(`#move-buttons`),_=e.querySelectorAll(`#move-buttons button`),v=e.querySelector(`#battle-animation`),y=e.querySelector(`#top-hand`),b=e.querySelector(`#bottom-hand`),x=e.querySelector(`#round-result`),S=e.querySelector(`#result-message`),C=e.querySelector(`#round-moves`),T=e.querySelector(`#score`),E=e.querySelector(`#match-winner`),D=e.querySelector(`#next-round`),O=e.querySelector(`#rematch`),k=e.querySelector(`#exit-game`),A=e.querySelector(`#abandoned-panel`),j=e.querySelector(`#abandoned-message`),M=0,N=0,P=0,F=-1,I=!1,L=!1;function R(){window.clearInterval(N),N=0,M=0,m&&(m.hidden=!0)}function z(e){c&&(c.hidden=!1,c.textContent=e)}function B(e){R(),L=!0,g&&(g.hidden=!0),v&&(v.hidden=!0),x&&(x.hidden=!0),k&&(k.hidden=!0),A&&(A.hidden=!1);let t=e.players.find(t=>t.id===e.abandonedById);j&&(j.textContent=e.abandonedById===s?`Abandonaste la partida. ¡Volviendo al inicio!`:`¡${t?.name||`Tu rival`} abandonó! No le dio para enfrentarte y salió corriendo 😂`),window.setTimeout(()=>w(`/`),2800)}async function V(){try{let e=await fetch(`${l}/rooms/${encodeURIComponent(r)}/timeout`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({playerId:s})}),t=await e.json();if(!e.ok){if(t.error===`Todavía queda tiempo para elegir`){P=0,R(),window.setTimeout(()=>void W(),250);return}throw Error(t.error||`No se pudo cerrar la ronda.`)}await W()}catch(e){P=0,R(),e instanceof Error&&z(e.message),window.setTimeout(()=>void W(),500)}}function H(e){if(!e.roundStartedAt)return;let t=e.roundStartedAt+u;if(M===t)return;R(),M=t;let n=()=>{let n=t-Date.now(),r=Math.max(0,Math.ceil(n/1e3));m&&(m.hidden=!1,m.textContent=String(r)),n<=0?(window.clearInterval(N),N=0,_.forEach(e=>e.disabled=!0),P!==t&&(P=t,V())):_.forEach(t=>{t.disabled=!!e.moves[s]})};n(),t>Date.now()&&(N=window.setInterval(n,100))}function U(e){let t=e.lastResult,n=e.players.find(e=>e.id===t?.winnerId);if(t?.timedOut){let r=t.forfeitedPlayerIds||[],i=e.players.filter(e=>r.includes(e.id));S&&(S.textContent=i.length===2?`Los dos perdieron por tiempo. Ronda empatada.`:`${i[0]?.name||`Un jugador`} perdió por tiempo. Punto para ${n?.name||`el rival`}.`)}else S&&(S.textContent=n?`Ganó ${n.name}`:`¡Empate!`);C&&t&&(C.textContent=e.players.map(e=>{let n=t.moves[e.id];return`${e.name}: ${n?d[n]:`No eligió a tiempo`}`}).join(` — `)),T&&(T.textContent=e.players.map(t=>`${t.name}: ${e.scores[t.id]??0} puntos`).join(` | `));let r=e.status===`finished`,i=e.players.find(t=>t.id===e.matchWinnerId),a=e.players.find(e=>e.id!==s);if(E&&(E.hidden=!r,E.textContent=r?i?`🏆 ¡${i.name} ganó la partida!`:`🤝 La partida terminó empatada.`:``),D){D.hidden=r;let t=e.nextRoundPlayers?.includes(s)??!1;D.disabled=t,D.textContent=t?`Esperando a ${a?.name||`tu rival`}...`:`Siguiente ronda, ¡a ver si ganás!`}if(O){O.hidden=!r;let t=e.rematchPlayers?.includes(s)??!1;O.disabled=t,O.textContent=t?`Esperando a ${a?.name||`tu rival`}...`:`Volver a jugar con ${a?.name||`tu rival`}`}k&&(k.textContent=r?`Volver al inicio`:`Abandonar partida`),x&&(x.hidden=!1)}async function W(){try{let e=await i(r);if(L)return;if(c&&(c.hidden=!0,c.textContent=``),e.status===`abandoned`){B(e);return}if(h&&(h.textContent=e.players.map(t=>`${t.name}: ${e.scores[t.id]??0}`).join(`  ·  `)),p){let t=e.status===`result`||e.status===`finished`?e.round:Math.min(e.round+1,3);p.textContent=`Ronda ${t||1}/3`}if(e.status===`result`||e.status===`finished`){if(R(),_.forEach(e=>e.disabled=!0),g&&(g.hidden=!0),e.lastResult?.timedOut){v&&(v.hidden=!0),U(e);return}if(F!==e.round){F=e.round,I=!1,x&&(x.hidden=!0),v&&(v.hidden=!1);let[t,n]=e.players,r=e.moves[t.id],i=e.moves[n.id];y&&(y.textContent=f[r]||``),b&&(b.textContent=f[i]||``),window.setTimeout(()=>{F===e.round&&(I=!0,v&&(v.hidden=!0),U(e))},1400);return}I&&(v&&(v.hidden=!0),U(e));return}if(x&&(x.hidden=!0),v&&(v.hidden=!0),g&&(g.hidden=!1),k&&(k.textContent=`Abandonar partida`),e.status===`waiting`){R(),_.forEach(e=>e.disabled=!0);return}if(e.status===`ready`||e.status===`playing`){let t=e.moves[s];if(!e.roundStartedAt||t){R(),_.forEach(e=>e.disabled=!0);return}H(e)}}catch(e){e instanceof Error&&z(e.message)}}async function G(){try{await o(r,s),await W()}catch(e){z(e instanceof Error?e.message:`No se pudo continuar la partida.`)}}async function K(){if(k){k.disabled=!0,k.textContent=`Avisando al rival...`;try{let e=await fetch(`${l}/rooms/${encodeURIComponent(r)}/abandon`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({playerId:s})}),t=await e.json();if(!e.ok)throw Error(t.error||`No se pudo abandonar la partida.`);await W()}catch(e){k.disabled=!1,k.textContent=`Abandonar partida`,z(e instanceof Error?e.message:`No se pudo abandonar la partida.`)}}}_.forEach(e=>{e.addEventListener(`click`,async()=>{if(!M||Date.now()>=M)return;let t=e.dataset.move;_.forEach(e=>e.disabled=!0);try{await a(r,s,t),await W()}catch(e){z(e instanceof Error?e.message:`No se pudo enviar la jugada.`),await W()}})}),D?.addEventListener(`click`,()=>{D.disabled=!0,G()}),O?.addEventListener(`click`,()=>{O.disabled=!0,G()}),k?.addEventListener(`click`,async()=>{try{if((await i(r)).status===`finished`){w(`/`);return}await K()}catch(e){z(e instanceof Error?e.message:`No se pudo cargar la partida.`)}}),W();let q=window.setInterval(()=>void W(),1e3);window.addEventListener(`hashchange`,()=>{window.clearInterval(q),window.clearInterval(N)},{once:!0})}var m={playerMove:``,computerMove:``,playerScore:0,computerScore:0};function h(){return m}function g(e){m.playerMove=e}function _(e){m.computerMove=e}function v(){let e=m.playerMove,t=m.computerMove;return e===t?`empate`:e===`piedra`&&t===`tijera`||e===`papel`&&t===`piedra`||e===`tijera`&&t===`papel`?(m.playerScore++,`ganaste`):(m.computerScore++,`perdiste`)}function y(){m.playerScore=0,m.computerScore=0}function b(e){let t=h(),n={piedra:`✊`,papel:`✋`,tijera:`✌️`},r=t.playerMove?n[t.playerMove]:``;e.innerHTML=`
    <div class="battle-page">

      <div class="computer-hand">
        ${t.computerMove?n[t.computerMove]:``}
      </div>

      <div class="player-hand">
        ${r}
      </div>

    </div>
  `,setTimeout(()=>{w(`/result`)},1500)}function x(e){let t=v(),n=h(),r=``;r=t===`ganaste`?`Ganaste`:t===`perdiste`?`Perdiste`:`Empate`,e.innerHTML=`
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
  `;let i=e.querySelector(`.play-again`),a=e.querySelector(`.reset-score`);i?.addEventListener(`click`,()=>{w(`/play`),window.dispatchEvent(new Event(`popstate`))}),a?.addEventListener(`click`,()=>{y(),w(`/`),window.dispatchEvent(new Event(`popstate`))})}var S=`https://dwf-m5-desafio-piedra-papel-tijera-pablo-arce-production.up.railway.app/api`;function C(e){let t=localStorage.getItem(`roomId`),n=localStorage.getItem(`playerId`);if(!t||!n){w(`/`);return}let r=t,a=n;e.innerHTML=`
    <main class="lobby-page">
      <header class="lobby-header">
        <p class="lobby-eyebrow">PIEDRA, PAPEL O TIJERA</p>
        <h1>Sala</h1>
      </header>

      <section class="lobby-card">
        <p class="lobby-label">Código para invitar</p>
        <p id="room-code" class="lobby-code"></p>
        <p id="lobby-status" class="lobby-status">Cargando sala...</p>
        <ul id="players" class="lobby-players"></ul>

        <div class="lobby-actions">
          <button id="start-game" class="lobby-primary" hidden>
            Empezar a jugar
          </button>
          <button id="back-home" class="lobby-secondary">
            Volver al inicio
          </button>
        </div>
      </section>
    </main>
  `,e.querySelector(`#room-code`).textContent=r;let o=e.querySelector(`#lobby-status`),s=e.querySelector(`#start-game`),c=!1;async function l(){try{let t=await i(r),n=e.querySelector(`#players`);if(n&&n.replaceChildren(...t.players.map((e,t)=>{let n=document.createElement(`li`);n.className=`lobby-player`;let r=document.createElement(`span`);r.className=`lobby-player-number`,r.textContent=String(t+1);let i=document.createElement(`span`);return i.className=`lobby-player-name`,i.textContent=e.name,n.append(r,i),n})),t.roundStartedAt){s?.setAttribute(`hidden`,``);let e=t.players.find(e=>e.id===t.startedById);o&&(o.textContent=`${e?.name||`Un jugador`} inició el juego. ¡Vamos!`),c||(c=!0,window.setTimeout(()=>w(`/play`),900));return}o&&(o.textContent=t.status===`waiting`?`Esperando al segundo jugador...`:`¡Ya están los dos jugadores! La sala está lista.`),s&&(s.hidden=t.status!==`ready`)}catch{o&&(o.textContent=`No se pudo actualizar la sala.`)}}s?.addEventListener(`click`,async()=>{s.disabled=!0,s.textContent=`Iniciando...`;try{let e=await fetch(`${S}/rooms/${encodeURIComponent(r)}/start`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({playerId:a})}),t=await e.json();if(!e.ok)throw Error(t.error||`No se pudo iniciar.`);w(`/play`)}catch(e){s.disabled=!1,s.textContent=`Empezar a jugar`,o&&(o.textContent=e instanceof Error?e.message:`No se pudo iniciar.`)}}),e.querySelector(`#back-home`)?.addEventListener(`click`,()=>{w(`/`)}),l();let u=window.setInterval(()=>void l(),1e3);window.addEventListener(`hashchange`,()=>window.clearInterval(u),{once:!0})}function w(e){location.hash=e}function T(e){let t=location.hash.slice(1)||`/`;t===`/`?s(e):t===`/instructions`?c(e):t===`/play`?p(e):t===`/battle`?b(e):t===`/result`?x(e):t===`/lobby`?C(e):s(e)}var E=class extends HTMLElement{constructor(){super(),this.render()}render(){this.innerHTML=`
      <button>Jugar</button>
    `,this.querySelector(`button`)?.addEventListener(`click`,()=>{w(`/instructions`)})}};customElements.define(`custom-button`,E);var D=class extends HTMLElement{constructor(){super(),this.render()}render(){this.innerHTML=`
      <div class="hands">
        <button data-move="piedra">✊</button>
        <button data-move="papel">✋</button>
        <button data-move="tijera">✌️</button>
      </div>
    `,this.querySelectorAll(`button`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-move`);if(t===`piedra`||t===`papel`||t===`tijera`){g(t);let e=[`piedra`,`papel`,`tijera`];_(e[Math.floor(Math.random()*e.length)]),this.dispatchEvent(new CustomEvent(`move-selected`,{bubbles:!0}))}})})}};customElements.define(`game-hands`,D);var O=document.querySelector(`.root`);O&&T(O),window.addEventListener(`hashchange`,()=>{O&&T(O)});