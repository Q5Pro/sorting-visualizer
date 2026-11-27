// Made in discord.gg/codeshare · astra-dev.com.tr
const $ = (id) => document.getElementById(id);
let arr = [], running = false, cmp = 0, swp = 0;

const sleep = () => new Promise((r) => setTimeout(r, 101 - Number($("speed").value)));
const bars = () => $("bars").children;

function draw(marks = {}) {
  const max = Math.max(...arr);
  const el = $("bars");
  if (el.children.length !== arr.length) {
    el.innerHTML = "";
    arr.forEach(() => el.appendChild(document.createElement("div")));
  }
  arr.forEach((v, i) => {
    const b = el.children[i];
    b.style.height = (v / max) * 100 + "%";
    b.className = marks[i] || "";
  });
  $("cmp").textContent = cmp; $("swp").textContent = swp;
}

function shuffle() {
  const n = Number($("size").value);
  arr = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  cmp = swp = 0; draw();
}

async function compare(i, j) { cmp++; draw({ [i]: "cmp", [j]: "cmp" }); await sleep(); return arr[i] > arr[j]; }
async function swap(i, j) { swp++; [arr[i], arr[j]] = [arr[j], arr[i]]; draw({ [i]: "swp", [j]: "swp" }); await sleep(); }

const ALGOS = {
  async bubble() {
    for (let n = arr.length; n > 1; n--) {
      let swapped = false;
      for (let i = 0; i < n - 1; i++) if (await compare(i, i + 1)) { await swap(i, i + 1); swapped = true; }
      if (!swapped) break;
    }
  },
  async insertion() {
    for (let i = 1; i < arr.length; i++)
      for (let j = i; j > 0 && (await compare(j - 1, j)); j--) await swap(j - 1, j);
  },
  async selection() {
    for (let i = 0; i < arr.length - 1; i++) {
      let m = i;
      for (let j = i + 1; j < arr.length; j++) if (await compare(m, j)) m = j;
      if (m !== i) await swap(i, m);
    }
  },
  async merge(lo = 0, hi = arr.length - 1) {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    await ALGOS.merge(lo, mid); await ALGOS.merge(mid + 1, hi);
    const left = arr.slice(lo, mid + 1), right = arr.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;
    while (i < left.length || j < right.length) {
      cmp++;
      arr[k] = j >= right.length || (i < left.length && left[i] <= right[j]) ? left[i++] : right[j++];
      swp++; draw({ [k]: "swp" }); await sleep(); k++;
    }
  },
  async quick(lo = 0, hi = arr.length - 1) {
    if (lo >= hi) return;
    let p = lo;
    for (let i = lo; i < hi; i++) if (!(await compare(i, hi))) { if (i !== p) await swap(i, p); p++; }
    if (p !== hi) await swap(p, hi);
    await ALGOS.quick(lo, p - 1); await ALGOS.quick(p + 1, hi);
  },
};

async function start() {
  if (running) return;
  running = true; cmp = swp = 0;
  ["start", "shuffle", "size", "algo"].forEach((id) => ($(id).disabled = true));
  await ALGOS[$("algo").value]();
  draw(Object.fromEntries(arr.map((_, i) => [i, "sorted"])));
  ["start", "shuffle", "size", "algo"].forEach((id) => ($(id).disabled = false));
  running = false;
}

$("shuffle").addEventListener("click", shuffle);
$("size").addEventListener("input", shuffle);
$("start").addEventListener("click", start);
shuffle();
