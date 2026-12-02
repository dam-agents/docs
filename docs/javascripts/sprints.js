// Sprint goals page: show one sprint at a time, picked from the Sprint menu.
// Without JavaScript every sprint stays visible.
function initSprintPicker() {
  var select = document.getElementById("sprint-select");
  if (!select) return;
  var show = function () {
    document.querySelectorAll(".sprint[data-sprint]").forEach(function (el) {
      el.hidden = el.getAttribute("data-sprint") !== select.value;
    });
  };
  var wanted = decodeURIComponent(location.hash.replace(/^#sprint-/, ""));
  if (wanted && select.querySelector('option[value="' + wanted + '"]')) select.value = wanted;
  select.onchange = function () {
    history.replaceState(null, "", "#sprint-" + select.value);
    show();
  };
  show();
}
if (typeof document$ !== "undefined") {
  document$.subscribe(initSprintPicker);
} else {
  document.addEventListener("DOMContentLoaded", initSprintPicker);
}
