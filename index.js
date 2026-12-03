(function () {
var expr = "";          // raw expression, e.g. "12+3*4"
var justEvaluated = false;
var hintText = "";
var valueEl = document.getElementById("value");
var hintEl = document.getElementById("hint");
var OPS = "+-*/";

function pretty(s) {
  return s.replace(/\*/g, "\u00d7").replace(/\//g, "\u00f7").replace(/-/g, "\u2212");
}

// Safe parser: no eval. Supports + - * / and a trailing % on a number.
function evaluate(src) {
  var i = 0;
  function peek() { return src[i]; }
  function number() {
    var start = i;
    if (peek() === "-") i++;
    while (i < src.length && /[0-9.]/.test(src[i])) i++;
    var n = parseFloat(src.slice(start, i));
    if (isNaN(n)) throw new Error("bad number");
    while (peek() === "%") { n = n / 100; i++; }
    return n;
  }
  function term() {
    var v = number();
    while (peek() === "*" || peek() === "/") {
      var op = src[i++];
      var r = number();
      if (op === "*") v *= r;
      else { if (r === 0) throw new Error("div0"); v /= r; }
    }
    return v;
  }
  function sum() {
    var v = term();
    while (peek() === "+" || peek() === "-") {
      var op = src[i++];
      var r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  var result = sum();
  if (i < src.length) throw new Error("trailing");
  return result;
}

function fmt(n) {
  if (!isFinite(n)) return "Error";
  var r = Math.round(n * 1e10) / 1e10;
  var s = String(r);
  if (s.length > 14) s = r.toExponential(6).replace(/\.?0+e/, "e");
  return s;
}

function tryPreview() {
  if (!expr) return "";
  var src = expr.replace(/[+\-*/.]+$/, "");
  if (!src || !/[+\-*/]/.test(src.replace(/^-/, ""))) return "";
  try { return "= " + fmt(evaluate(src)); } catch (e) { return ""; }
}

function render() {
  var shown = expr ? pretty(expr) : "0";
  valueEl.textContent = shown;
  var len = shown.length;
  valueEl.style.fontSize = len > 18 ? "26px" : len > 13 ? "32px" : len > 9 ? "40px" : "";
  hintEl.textContent = justEvaluated ? hintText : tryPreview();
}

function lastNumber() {
  var m = expr.match(/[0-9.]*$/);
  return m ? m[0] : "";
}

function press(k) {
  if (k === "C") { expr = ""; hintText = ""; justEvaluated = false; return render(); }

  if (k === "=") {
    if (!expr) return;
    var src = expr.replace(/[+\-*/.]+$/, "");
    try {
      var out = fmt(evaluate(src));
      hintText = pretty(src) + " =";
      expr = out === "Error" ? "" : out;
      if (out === "Error") { valueEl.textContent = "Error"; hintEl.textContent = "Can\u2019t divide by zero"; justEvaluated = false; return; }
      justEvaluated = true;
    } catch (e) {
      valueEl.textContent = "Error";
      hintEl.textContent = "Check the expression";
      expr = ""; justEvaluated = false; return;
    }
    return render();
  }

  if (/[0-9]/.test(k)) {
    if (justEvaluated) { expr = ""; justEvaluated = false; }
    if (/%$/.test(expr)) return;
    if (lastNumber() === "0") expr = expr.slice(0, -1);
    expr += k;
  } else if (k === ".") {
    if (justEvaluated) { expr = ""; justEvaluated = false; }
    if (/%$/.test(expr)) return;
    var ln = lastNumber();
    if (ln.indexOf(".") !== -1) return;
    expr += ln === "" ? "0." : ".";
  } else if (k === "%") {
    justEvaluated = false;
    if (/[0-9]$/.test(expr)) expr += "%";
  } else if (OPS.indexOf(k) !== -1) {
    justEvaluated = false;
    if (!expr) { if (k === "-") expr = "-"; }
    else if (expr === "-") { /* keep */ }
    else if (/[+\-*/]$/.test(expr)) expr = expr.slice(0, -1) + k;
    else if (/\.$/.test(expr)) expr = expr.slice(0, -1) + k;
    else expr += k;
  }
  render();
}

function back() {
  if (justEvaluated) { expr = ""; justEvaluated = false; }
  else expr = expr.slice(0, -1);
  render();
}

document.querySelector(".keys").addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (b) press(b.getAttribute("data-key"));
});

document.addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var k = e.key;
  if (/^[0-9]$/.test(k) || k === "." || k === "%" || OPS.indexOf(k) !== -1) { press(k); e.preventDefault(); }
  else if (k === "," ) { press("."); e.preventDefault(); }
  else if (k === "Enter" || k === "=") { press("="); e.preventDefault(); }
  else if (k === "Backspace") { back(); e.preventDefault(); }
  else if (k === "Escape" || k === "Delete") { press("C"); e.preventDefault(); }
});

render();
})();
