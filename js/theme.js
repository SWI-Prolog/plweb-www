/*  Light/dark theme selection, see css/theme.css

    This script is loaded in <head>, so the stored choice is applied
    before the page is rendered.  The choice is kept in localStorage
    rather than on the server, so pages remain cacheable.  Without a
    stored choice the theme follows the browser (prefers-color-scheme).

    A button.theme-toggle cycles auto -> dark -> light -> auto, or
    auto -> light -> dark -> auto if the system preference is dark,
    such that the first click always changes the appearance.
*/

(function() {
  "use strict";

  var key  = "swipl-theme";
  var root = document.documentElement;
  var dark = window.matchMedia ?
	       window.matchMedia("(prefers-color-scheme: dark)") : null;

  function stored() {
    try {
      var v = localStorage.getItem(key);
      return v === "light" || v === "dark" ? v : "auto";
    } catch(e) {
      return "auto";
    }
  }

  function apply(theme) {
    if ( theme === "auto" )
      root.removeAttribute("data-theme");
    else
      root.setAttribute("data-theme", theme);
  }

  function store(theme) {
    try {
      if ( theme === "auto" )
	localStorage.removeItem(key);
      else
	localStorage.setItem(key, theme);
    } catch(e) {}
  }

  function next(theme) {
    var first  = dark && dark.matches ? "light" : "dark";
    var second = first === "dark" ? "light" : "dark";

    return theme === "auto" ? first : theme === first ? second : "auto";
  }

  function describe(theme) {
    return theme === "auto" ? "automatic (as your system)" : theme;
  }

  function label(button) {
    var theme = stored();
    var text  = "Theme: " + describe(theme) +
		". Click for " + describe(next(theme)) + ".";

    button.setAttribute("title", text);
    button.setAttribute("aria-label", text);
  }

  apply(stored());

  /* Another tab changed the theme */
  window.addEventListener("storage", function(ev) {
    if ( ev.key === key || ev.key === null ) {
      apply(stored());
      document.querySelectorAll("button.theme-toggle").forEach(label);
    }
  });

  document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll("button.theme-toggle").forEach(function(button) {
      label(button);
      button.addEventListener("click", function() {
	var theme = next(stored());

	store(theme);
	apply(theme);
	document.querySelectorAll("button.theme-toggle").forEach(label);
      });
    });
  });
})();
