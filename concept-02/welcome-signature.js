(() => {
  const key = 'yasin-welcome-signature-v2';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(pointer: coarse), (max-width: 599px)');
  const skipIntro = () => reducedMotion.matches || compact.matches || navigator.connection?.saveData;
  if (skipIntro()) return;
  try {
    if (localStorage.getItem(key)) return;
  } catch {
    try { if (sessionStorage.getItem(key)) return; } catch {}
  }
  if (document.visibilityState === 'hidden') {
    document.addEventListener('visibilitychange', function onVisible() {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange',onVisible);
      play();
    });
  } else play();

  function play() {
    if (skipIntro() || document.querySelector('.welcome-curtain')) return;
    document.querySelector('.portfolio-route-wave')?.remove();
    const curtain = document.createElement('div');
    curtain.className = 'welcome-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = `<svg viewBox="0 0 820 450" aria-hidden="true" focusable="false">
      <path pathLength="1" style="--duration:819ms;--delay:48ms" d="M93 179 C55 202 13 275 44 300 C82 328 206 237 255 160 C283 117 325 23 305 25 C291 25 256 128 227 197 C197 269 152 341 102 372 C67 394 56 379 73 362 C93 342 116 342 139 358 C160 375 173 382 187 369"/>
      <path pathLength="1" style="--duration:373ms;--delay:819ms" d="M187 369 C214 343 225 299 247 267 M204 292 C228 259 277 243 292 260 C310 284 266 316 228 325"/>
      <path pathLength="1" style="--duration:1035ms;--delay:1156ms" d="M267 339 C271 326 284 313 291 319 C298 325 285 345 277 348 C266 354 265 339 275 326 C286 316 293 331 306 323 C317 311 303 333 303 340 C304 353 320 337 329 324 C335 316 339 313 339 317 C333 330 327 344 337 341 C350 337 355 320 361 319 C366 319 354 337 355 339 C364 324 375 324 381 329 C391 330 396 318 399 317 C407 312 393 321 399 328 C409 336 389 349 385 345 C382 340 402 334 410 325 C425 310 432 321 425 332 C415 347 405 347 406 337 C408 326 421 316 430 319 C437 321 422 343 433 339 C444 335 450 319 454 318 C458 318 446 336 447 338 C458 324 467 323 472 328 C479 331 482 319 484 319 C486 320 478 336 486 338 C497 337 502 322 509 318 C512 316 510 326 518 325 C527 324 534 312 539 316 C543 320 535 328 523 329 C519 343 538 341 552 327 C565 312 578 311 578 320 C574 332 553 344 552 332 C551 323 569 313 581 318 C567 350 552 390 531 394 C510 400 535 369 552 356 C578 336 594 330 608 310 C629 282 663 196 648 193 C635 189 609 273 600 301 L588 333 C608 304 624 305 617 321 C606 344 628 330 638 321 C650 307 663 310 660 320 C650 336 636 338 637 329 C638 316 651 309 662 312 C667 312 654 332 667 329 C679 327 686 315 696 309 C706 303 717 307 711 318 C702 330 690 333 687 324 C687 317 697 307 711 307 C721 284 749 226 739 230 C728 231 710 277 708 303 C708 342 743 321 774 315 C784 313 791 313 799 315"/>
      <path pathLength="1" style="--duration:398ms;--delay:2144ms" d="M26 422 C164 382 550 363 786 366"/>
    </svg>`;
    document.body.prepend(curtain);
    document.documentElement.classList.add('welcome-active');
    let finished = false;
    function dismiss() {
      if (finished) return;
      finished = true;
      clearTimeout(reveal);
      document.documentElement.classList.remove('welcome-active');
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick, true);
      reducedMotion.removeEventListener('change', dismiss);
      curtain.classList.add('is-leaving');
      setTimeout(() => curtain.remove(), 650);
    }
    function onKey(event) {
      if (event.key === 'Escape' || event.key === 'Tab') dismiss();
    }
    function onClick(event) {
      if (!finished && !curtain.contains(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        dismiss();
      }
    }
    const reveal = setTimeout(dismiss, 2640);
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick, true);
    reducedMotion.addEventListener('change', dismiss);
    try { localStorage.setItem(key, '1'); }
    catch { try { sessionStorage.setItem(key, '1'); } catch {} }
  }
})();
