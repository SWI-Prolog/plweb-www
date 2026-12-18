/*  Add copy buttons to code blocks (pre.code).

    A block without queries gets one button in its top-right corner
    that copies the whole block.  A block with queries (lines starting
    with ?-) gets a button at the right of the first line of each
    query, which copies that query without the prompt and without the
    answer.  A query ends at the first line that ends in a full stop,
    as in tools/check_examples.pl of the examples repository.

    The buttons can also be dragged.  A query is dragged as "?- Query.",
    so a drop target such as the SWI-Prolog console (Epilog) can tell
    a query from a program.
*/

(function() {
  "use strict";

  var copyIcon =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">' +
    '<rect x="9" y="9" width="11" height="11" rx="2"/>' +
    '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>' +
    '</svg>';
  var doneIcon =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">' +
    '<path d="M20 6L9 17l-5-5"/></svg>';

  /* Return the queries of text as a list of {offset, text}, where
     offset is the position of the ?- in text. */

  function queries(text) {
    var found = [];
    var query = null;
    var offset = 0;

    text.split("\n").forEach(function(line) {
      var start = offset;
      var m;

      offset += line.length + 1;
      if ( query === null ) {
        if ( (m = /^(\s*)\?-\s?(.*)$/.exec(line)) ) {
          query = { offset: start + m[1].length, lines: [m[2]] };
          line = m[2];
        } else {
          return;
        }
      } else {
        line = line.replace(/^ {1,3}/, "");
        query.lines.push(line);
      }
      if ( /\.\s*(%.*)?$/.test(line) ) {
        found.push({ offset: query.offset, text: query.lines.join("\n") });
        query = null;
      }
    });
    if ( query !== null )
      found.push({ offset: query.offset, text: query.lines.join("\n") });

    return found;
  }

  /* Return a Range for the character at offset in the text of node. */

  function rangeAt(node, offset) {
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    var text;

    while ( (text = walker.nextNode()) ) {
      if ( offset < text.length ) {
        var range = document.createRange();
        range.setStart(text, offset);
        range.setEnd(text, offset + 1);
        return range;
      }
      offset -= text.length;
    }
    return null;
  }

  function writeClipboard(text) {
    if ( navigator.clipboard && window.isSecureContext )
      return navigator.clipboard.writeText(text);

    return new Promise(function(resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }

  function makeButton(wrap, pre, title, text, dragText) {
    var button = document.createElement("button");

    button.type = "button";
    button.className = "code-copy";
    button.title = title;
    button.setAttribute("aria-label", title);
    button.innerHTML = copyIcon;
    button.style.right =
      (parseFloat(getComputedStyle(pre).marginRight) || 0) + 4 + "px";
    button.addEventListener("click", function() {
      writeClipboard(text).then(function() {
        button.innerHTML = doneIcon;
        button.classList.add("copied");
        setTimeout(function() {
          button.innerHTML = copyIcon;
          button.classList.remove("copied");
        }, 1500);
      });
    });
    button.draggable = true;
    button.addEventListener("dragstart", function(ev) {
      ev.dataTransfer.setData("text/plain", dragText);
      ev.dataTransfer.effectAllowed = "copy";
    });
    wrap.appendChild(button);

    return button;
  }

  var placed = [];			/* query buttons: {button, range} */

  /* Align each query button with the line of its query */

  function placeButtons() {
    placed.forEach(function(p) {
      var line = p.range.getBoundingClientRect();
      var wrap = p.button.parentNode.getBoundingClientRect();
      var top = line.top - wrap.top + (line.height - p.button.offsetHeight)/2;

      p.button.style.top = Math.max(top, 0) + "px";
    });
  }

  function addButtons(pre) {
    var text = pre.textContent;
    var found = queries(text);
    var wrap = document.createElement("div");

    wrap.className = "code-copy-wrap";
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    if ( found.length === 0 ) {
      var code = text.replace(/^\n/, "").replace(/\s+$/, "");
      makeButton(wrap, pre,
                 "Copy, or drag to the SWI-Prolog console to load it",
                 code, code);
    } else {
      found.forEach(function(q) {
        var range = rangeAt(pre, q.offset);
        var button = makeButton(wrap, pre,
                                "Copy query, or drag it to the SWI-Prolog console",
                                q.text, "?- " + q.text);

        if ( range )
          placed.push({ button: button, range: range });
      });
    }
  }

  function init() {
    document.querySelectorAll("pre.code").forEach(addButtons);
    placeButtons();
    window.addEventListener("load", placeButtons);
    if ( document.fonts )
      document.fonts.ready.then(placeButtons);
    window.addEventListener("resize", placeButtons);
  }

  if ( document.readyState === "loading" )
    document.addEventListener("DOMContentLoaded", init);
  else
    init();
})();
