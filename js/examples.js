/* Fold and unfold the examples on a manual page.  Only one example is
   open at a time.  When an example is opened, its first highlighted
   call or reference to the predicate of the page (.ex-self) is
   brought into the upper part of the window.  If the header of the
   example fits above it, the header is scrolled to the top of the
   window.  Otherwise the match is centered.
*/

$(function() {
  var upper = 0.75;			/* fraction of the window */

  function showFirstMatch(ex) {
    var match = ex.find(".ex-content .ex-self").get(0);

    if ( !match )
      return;

    var h = window.innerHeight;
    var m = match.getBoundingClientRect();

    if ( m.top >= 0 && m.bottom <= h*upper )
      return;

    var hdr = ex.find(".ex-header").get(0).getBoundingClientRect();

    if ( m.bottom - hdr.top <= h*upper )
      window.scrollBy(0, hdr.top);
    else
      match.scrollIntoView({ block: "center", inline: "nearest" });
  }

  $(".ex-header").on("click", function(ev) {
    var ex = $(ev.target).closest(".ex");
    if ( ex.hasClass("ex-current") ) {
      ex.removeClass("ex-current");
    } else {
      ex.parent().children().removeClass("ex-current");
      ex.addClass("ex-current");
      showFirstMatch(ex);
    }
    ev.stopPropagation();
  });
});
