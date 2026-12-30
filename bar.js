// Makes the bar follow the scrolling. No need to edit this.
function moveBar() {
  const page = document.documentElement;
  const total = page.scrollHeight - page.clientHeight;
  document.getElementById("bar").style.width = (total > 0 ? 100 * page.scrollTop / total : 0) + "%";
}
window.addEventListener("scroll", moveBar);
window.addEventListener("resize", moveBar);
moveBar();
