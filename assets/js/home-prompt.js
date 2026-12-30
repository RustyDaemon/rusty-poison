// Easter egg in the sidebar prompt: clicking "~" types `cd ~` and asks before
// leaving for params.prompt_home_url. Markup: layouts/partials/sidebar/title.html.
(function () {
  const root = document.querySelector("[data-home-prompt]");
  if (!root) return;

  const open = root.querySelector("[data-home-open]");
  const cmd = root.querySelector("[data-home-cmd]");
  const ask = root.querySelector("[data-home-ask]");
  const yes = root.querySelector("[data-home-yes]");
  const no = root.querySelector("[data-home-no]");
  const COMMAND = "cd ~";
  let active = false;
  let timer;

  function showQuestion() {
    ask.hidden = false;
    yes.focus({ preventScroll: true });
  }

  function type(length) {
    cmd.textContent = COMMAND.slice(0, length);
    timer = setTimeout(
      length < COMMAND.length ? () => type(length + 1) : showQuestion,
      90,
    );
  }

  function start() {
    active = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cmd.textContent = COMMAND;
      showQuestion();
    } else {
      type(1);
    }
  }

  function close(restoreFocus) {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    cmd.textContent = "";
    ask.hidden = true;
    if (restoreFocus) open.focus({ preventScroll: true });
  }

  open.addEventListener("click", (event) => {
    // Leave "open in a new tab" clicks to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (active) close(true);
    else start();
  });

  no.addEventListener("click", () => close(true));

  root.addEventListener("keydown", (event) => {
    if (!active || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === "escape" || key === "n") {
      event.preventDefault();
      close(true);
    } else if (key === "y" && !ask.hidden) {
      event.preventDefault();
      yes.click();
    }
  });

  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) close(false);
  });

  // Coming back with the browser's Back button should not show a stale prompt.
  window.addEventListener("pagehide", () => close(false));
})();
