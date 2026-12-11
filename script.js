// DOM Elements
const arrayContainer = document.getElementById("array-container");
const generateBtn = document.getElementById("generate-btn");
const sortBtn = document.getElementById("sort-btn");
const sizeSlider = document.getElementById("size-slider");
const sizeValue = document.getElementById("size-value");
const speedSlider = document.getElementById("speed-slider");
const speedValue = document.getElementById("speed-value");
const algoSelect = document.getElementById("algo-select");

const comparisonsEl = document.getElementById("comparisons");
const swapsEl = document.getElementById("swaps");
const timeComplexityEl = document.getElementById("time-complexity");
const spaceComplexityEl = document.getElementById("space-complexity");

// State
let array = [];
let isSorting = false;
let comparisons = 0;
let swaps = 0;

// Complexity Reference Map
const COMPLEXITIES = {
  bubble: { time: "O(n²)", space: "O(1)" },
  selection: { time: "O(n²)", space: "O(1)" },
  insertion: { time: "O(n²)", space: "O(1)" },
  merge: { time: "O(n log n)", space: "O(n)" },
  quick: { time: "O(n log n)", space: "O(log n)" },
};

// Pause helper mapped to speed slider (1 = slow, 100 = fast)
function sleep() {
  const speed = Number(speedSlider.value);
  const delayMs = Math.max(5, Math.floor(350 / speed));
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

function resetMetrics() {
  comparisons = 0;
  swaps = 0;
  comparisonsEl.textContent = "0";
  swapsEl.textContent = "0";
}

function updateComplexityDisplay() {
  const selected = algoSelect.value;
  timeComplexityEl.textContent = COMPLEXITIES[selected].time;
  spaceComplexityEl.textContent = COMPLEXITIES[selected].space;
}

function setControlsDisabled(disabled) {
  isSorting = disabled;
  generateBtn.disabled = disabled;
  sortBtn.disabled = disabled;
  sizeSlider.disabled = disabled;
  algoSelect.disabled = disabled;
}

// Generate random array and render bars
function generateArray() {
  if (isSorting) return;
  resetMetrics();
  array = [];
  const size = Number(sizeSlider.value);

  for (let i = 0; i < size; i++) {
    // Values between 10 and 380 px
    array.push(Math.floor(Math.random() * 370) + 10);
  }
  renderBars();
}

function renderBars() {
  arrayContainer.innerHTML = "";
  array.forEach((value) => {
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${value}px`;
    arrayContainer.appendChild(bar);
  });
}

// 1. Bubble Sort - O(n^2)
async function bubbleSort() {
  const bars = document.querySelectorAll(".bar");
  const n = array.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      bars[j].classList.add("comparing");
      bars[j + 1].classList.add("comparing");
      comparisons++;
      comparisonsEl.textContent = comparisons;
      await sleep();

      if (array[j] > array[j + 1]) {
        bars[j].classList.replace("comparing", "swapping");
        bars[j + 1].classList.replace("comparing", "swapping");

        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        bars[j].style.height = `${array[j]}px`;
        bars[j + 1].style.height = `${array[j + 1]}px`;

        swaps++;
        swapsEl.textContent = swaps;
        await sleep();
      }

      bars[j].classList.remove("comparing", "swapping");
      bars[j + 1].classList.remove("comparing", "swapping");
    }
    bars[n - i - 1].classList.add("sorted");
  }
  bars[0].classList.add("sorted");
}

// 2. Selection Sort - O(n^2)
async function selectionSort() {
  const bars = document.querySelectorAll(".bar");
  const n = array.length;

  for (let i = 0; i < n; i++) {
    let minIdx = i;
    bars[minIdx].classList.add("swapping");

    for (let j = i + 1; j < n; j++) {
      bars[j].classList.add("comparing");
      comparisons++;
      comparisonsEl.textContent = comparisons;
      await sleep();

      if (array[j] < array[minIdx]) {
        bars[minIdx].classList.remove("swapping");
        minIdx = j;
        bars[minIdx].classList.add("swapping");
      }
      bars[j].classList.remove("comparing");
    }

    if (minIdx !== i) {
      [array[i], array[minIdx]] = [array[minIdx], array[i]];
      bars[i].style.height = `${array[i]}px`;
      bars[minIdx].style.height = `${array[minIdx]}px`;
      swaps++;
      swapsEl.textContent = swaps;
      await sleep();
    }

    bars[minIdx].classList.remove("swapping");
    bars[i].classList.add("sorted");
  }
}

// 3. Insertion Sort - O(n^2)
async function insertionSort() {
  const bars = document.querySelectorAll(".bar");
  const n = array.length;
  bars[0].classList.add("sorted");

  for (let i = 1; i < n; i++) {
    const key = array[i];
    let j = i - 1;

    bars[i].classList.add("comparing");
    await sleep();

    while (j >= 0) {
      comparisons++;
      comparisonsEl.textContent = comparisons;
      bars[j].classList.add("comparing");
      await sleep();

      if (array[j] > key) {
        array[j + 1] = array[j];
        bars[j + 1].style.height = `${array[j + 1]}px`;
        bars[j + 1].classList.add("swapping");

        swaps++;
        swapsEl.textContent = swaps;
        await sleep();

        bars[j + 1].classList.remove("swapping");
        bars[j + 1].classList.add("sorted");
        bars[j].classList.remove("comparing");
        j--;
      } else {
        bars[j].classList.remove("comparing");
        break;
      }
    }

    array[j + 1] = key;
    bars[j + 1].style.height = `${key}px`;
    bars[i].classList.remove("comparing");

    for (let k = 0; k <= i; k++) {
      bars[k].classList.add("sorted");
    }
  }
}

// Event Listeners
sizeSlider.addEventListener("input", () => {
  sizeValue.textContent = sizeSlider.value;
  generateArray();
});

speedSlider.addEventListener("input", () => {
  speedValue.textContent = speedSlider.value;
});

algoSelect.addEventListener("change", updateComplexityDisplay);
generateBtn.addEventListener("click", generateArray);

sortBtn.addEventListener("click", async () => {
  if (isSorting) return;
  resetMetrics();

  // Clear previous sorted colors before re-running
  document.querySelectorAll(".bar").forEach((b) => b.classList.remove("sorted"));

  setControlsDisabled(true);
  const algo = algoSelect.value;

  if (algo === "bubble") await bubbleSort();
  else if (algo === "selection") await selectionSort();
  else if (algo === "insertion") await insertionSort();
  else alert("Merge Sort & Quick Sort are coming next in Module 3!");

  setControlsDisabled(false);
});

// Initialize on page load
updateComplexityDisplay();
generateArray();