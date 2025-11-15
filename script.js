// script.js
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter button");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateProgress() {
  if (tasks.length === 0) {
    progressFill.style.width = "0%";
    progressText.textContent = "0% completed";
    return;
  }
  const completed = tasks.filter(t => t.completed).length;
  const percent = Math.round((completed / tasks.length) * 100);
  progressFill.style.width = percent + "%";
  progressText.textContent = `${percent}% completed`;
}

function createTaskElement(task, index) {
  const li = document.createElement("li");
  li.classList.add("task-item");
  if (task.completed) li.classList.add("completed");

  // Task text with category
  const taskSpan = document.createElement("span");
  taskSpan.innerHTML = `<span class="category">${task.category}</span> ${task.name}`;

  // Actions container
  const actionsDiv = document.createElement("div");
  actionsDiv.classList.add("task-actions");

  // Complete button
  const completeBtn = document.createElement("button");
  completeBtn.classList.add("complete");
  completeBtn.textContent = "✔";
  completeBtn.addEventListener("click", () => toggleComplete(index));

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("delete");
  deleteBtn.textContent = "🗑";
  deleteBtn.addEventListener("click", () => deleteTask(index));

  // Append buttons to actions container
  actionsDiv.appendChild(completeBtn);
  actionsDiv.appendChild(deleteBtn);

  // Append everything to li
  li.appendChild(taskSpan);
  li.appendChild(actionsDiv);

  // Append li to task list
  taskList.appendChild(li);
}


function renderTasks(filter = "all") {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    if (filter === "all" || task.category === filter) createTaskElement(task, index);
  });
  updateProgress();
}

// Add task
addTaskBtn.addEventListener("click", () => {
  const name = taskInput.value.trim();
  const category = categorySelect.value;
  if (!name) return alert("Enter a task!");
  tasks.push({ name, category, completed: false, created: Date.now() });
  taskInput.value = "";
  saveTasks();
  renderTasks();
});

// Delete task
function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

// Toggle complete
function toggleComplete(index) {
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
  renderTasks();
}

// Filter
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderTasks(btn.dataset.filter);
  });
});

// Initial render
renderTasks();



// bg.js - World-class particle background

const canvas = document.getElementById("bgCanvas");
const ctx = canvas.getContext("2d");

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

const particles = [];
const particleCount = 120;
const mouse = { x: null, y: null, radius: 150 };

class Particle {
  constructor() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.radius = Math.random() * 3 + 1;
    this.dx = (Math.random() - 0.5) * 1.2;
    this.dy = (Math.random() - 0.5) * 1.2;
  }

  draw() {
    const gradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, this.radius * 3
    );
    gradient.addColorStop(0, "rgba(78,115,223,0.9)");
    gradient.addColorStop(1, "rgba(28,200,138,0.1)");
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  update() {
    // Move particle
    this.x += this.dx;
    this.y += this.dy;

    // Bounce off edges
    if (this.x < 0 || this.x > width) this.dx = -this.dx;
    if (this.y < 0 || this.y > height) this.dy = -this.dy;

    // Mouse attraction
    if (mouse.x && mouse.y) {
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < mouse.radius) {
        this.x -= dx / 100;
        this.y -= dy / 100;
      }
    }

    this.draw();
  }
}

function initParticles() {
  particles.length = 0;
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
}

function connectParticles() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      let dx = particles[i].x - particles[j].x;
      let dy = particles[i].y - particles[j].y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 120) {
        const alpha = 1 - distance / 120;
        const gradient = ctx.createLinearGradient(
          particles[i].x, particles[i].y,
          particles[j].x, particles[j].y
        );
        gradient.addColorStop(0, `rgba(78,115,223,${alpha})`);
        gradient.addColorStop(1, `rgba(28,200,138,${alpha})`);

        ctx.beginPath();
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1;
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, width, height);
  particles.forEach(p => p.update());
  connectParticles();
  requestAnimationFrame(animate);
}

// Mouse movement
canvas.addEventListener("mousemove", e => {
  mouse.x = e.x;
  mouse.y = e.y;
});

canvas.addEventListener("mouseleave", () => {
  mouse.x = null;
  mouse.y = null;
});

// Resize canvas
window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initParticles();
});

// Initialize
initParticles();
animate();

// User stats
let userStats = JSON.parse(localStorage.getItem("userStats")) || {
  xp: 0,
  level: 1,
  streak: 0,
  lastCompletedDate: null
};

function saveUserStats() {
  localStorage.setItem("userStats", JSON.stringify(userStats));
}


function addXP(amount) {
  userStats.xp += amount;

  // Level up logic
  let newLevel = Math.floor(userStats.xp / 100) + 1;
  if (newLevel > userStats.level) {
    userStats.level = newLevel;
    showLevelUp(); // animation function we'll define
  }

  saveUserStats();
  updateStatsUI();
}

function updateStreak() {
  const today = new Date().toDateString();
  const last = userStats.lastCompletedDate;

  if (last === today) return; // already counted today

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (last === yesterday.toDateString()) {
    userStats.streak += 1; // continue streak
  } else {
    userStats.streak = 1; // reset streak
  }

  userStats.lastCompletedDate = today;
  saveUserStats();
  updateStatsUI();
}

function toggleComplete(index) {
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
  renderTasks();

  if (tasks[index].completed) {
    addXP(10);        // add XP
    updateStreak();   // update streak
    showConfetti();   // trigger confetti animation
  }
}

function showConfetti() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#4e73df', '#1cc88a', '#f6c23e', '#e74a3b']
  });
}

const xpDisplay = document.getElementById("xpDisplay");
const levelDisplay = document.getElementById("levelDisplay");
const streakDisplay = document.getElementById("streakDisplay");

function updateStatsUI() {
  xpDisplay.textContent = `XP: ${userStats.xp}`;
  levelDisplay.textContent = `Level: ${userStats.level}`;
  streakDisplay.textContent = `Streak: ${userStats.streak} day${userStats.streak > 1 ? 's' : ''}`;
}

// Call once on load
updateStatsUI();





const motivationCard = document.getElementById("motivationCard");
const motivationText = document.getElementById("motivationText");
const closeMotivation = document.getElementById("closeMotivation");

// Array of motivational quotes
const quotes = [
  "Consistency is the key to success!",
  "One step at a time.",
  "Stay focused and never give up.",
  "Small progress is still progress.",
  "Your future self will thank you!"
];

// Show a random quote every 30s
function showMotivation() {
  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  motivationText.textContent = randomQuote;
  motivationCard.classList.remove("hidden");
}

// Close button
closeMotivation.addEventListener("click", () => {
  motivationCard.classList.add("hidden");
});

// Auto show every 30s
setInterval(showMotivation, 30000);

// Optionally show first on page load
setTimeout(showMotivation, 5000);




const music = document.getElementById("motivationalMusic");

// Ensure music plays on page load
window.addEventListener("load", () => {
  music.play().catch(() => {
    console.log("Autoplay blocked by browser, click anywhere to start music");
  });
});

// Play music on user interaction (required by some browsers)
document.body.addEventListener("click", () => {
  if (music.paused) music.play();
});




