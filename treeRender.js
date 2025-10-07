/*
Use of AI Disclaimer
This project includes portions of code, design structure, and written documentation that were
developed with assistance from OpenAI’s ChatGPT (GPT-5).

AI was used to generate this treeRender.js script as well as the HTML template
*/

const svg = document.getElementById("treeCanvas");

document.getElementById("treeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const type = document.getElementById("treeType").value;
  const layers = parseInt(document.getElementById("layers").value);
  drawTree(type, layers);
});

function drawTree(type, layers) {
  svg.innerHTML = ""; // clear old tree

  const width = svg.clientWidth;
  const height = svg.clientHeight;

  // Vertical spacing adapts to available height
  const topMargin = 50;
  const bottomMargin = 40;
  const availableHeight = height - topMargin - bottomMargin;
  const levelHeight = availableHeight / (layers - 1);

  let idCounter = 1;

  // --- Step 1: Build tree structure ---
  function createNode(level) {
    const node = { id: idCounter++, level, children: [] };
    if (level < layers) {
      let childCount;
      if (type === "binary") childCount = 2;
      else if (type === "ternary") childCount = 3;
      else if (type === "varied") childCount = Math.floor(Math.random() * 4) + 1;

      for (let i = 0; i < childCount; i++) {
        node.children.push(createNode(level + 1));
      }
    }
    return node;
  }

  const root = createNode(1);

  // --- Step 2: Collect leaves and distribute evenly ---
  let leaves = [];
  function collectLeaves(node) {
    if (node.children.length === 0) {
      leaves.push(node);
    } else {
      node.children.forEach(collectLeaves);
    }
  }
  collectLeaves(root);

  const totalLeaves = leaves.length;
  const spacing = width / (totalLeaves + 1);

  // Assign X positions to leaves
  leaves.forEach((leaf, i) => {
    leaf.x = spacing * (i + 1);
  });

  // --- Step 3: Center parents above children ---
  function assignPositions(node) {
    if (node.children.length > 0) {
      node.children.forEach(assignPositions);
      const first = node.children[0];
      const last = node.children[node.children.length - 1];
      node.x = (first.x + last.x) / 2;
    }
    node.y = topMargin + (node.level - 1) * levelHeight;
  }
  assignPositions(root);

  // --- Step 4: Draw lines & nodes ---
  function drawLines(node) {
    node.children.forEach((child) => {
      drawLine(node.x, node.y, child.x, child.y);
      drawLines(child);
    });
  }

  function drawNodes(node) {
    createNodeElement(node.x, node.y, node.id, node.level, layers);
    node.children.forEach(drawNodes);
  }

  drawLines(root);
  drawNodes(root);
}

// === SVG drawing helpers ===
function createNodeElement(x, y, id, level, totalLevels) {
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");

  // --- Dynamic node radius calculation ---
  let radius = 20;
  if (totalLevels > 4) {
    const minR = 8;
    const shrinkFactor = 1 - (level - 1) / (totalLevels - 1);
    radius = Math.max(minR, 20 * (0.7 + 0.3 * shrinkFactor)); // smooth taper
  }

  const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  circle.setAttribute("cx", x);
  circle.setAttribute("cy", y);
  circle.setAttribute("r", radius);
  circle.classList.add("node");
  circle.dataset.id = id;

  circle.addEventListener("click", (e) => {
    e.stopPropagation();
    const selected = circle.classList.toggle("selected");
    console.log(selected ? `Node ${id} selected` : `Node ${id} unselected`);
  });

  const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
  label.setAttribute("x", x);
  label.setAttribute("y", y);
  label.classList.add("label");
  label.textContent = id;

  g.appendChild(circle);
  g.appendChild(label);
  svg.appendChild(g);
}

function drawLine(x1, y1, x2, y2) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", x1);
  line.setAttribute("y1", y1 + 20);
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2 - 20);
  line.setAttribute("stroke", "#666");
  line.setAttribute("stroke-width", "2");
  svg.appendChild(line);
}
