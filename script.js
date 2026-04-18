// State
let currentUser = null;
let tasks = [];
let currentFilter = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  
  // Theme setup
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  // Check auth
  const sessionData = localStorage.getItem('currentUser');
  if (sessionData) {
    currentUser = JSON.parse(sessionData);
    loadTasks();
    navigateTo('dashboard');
  } else {
    navigateTo('home');
  }

  setupEventListeners();
});

// --- Theme Management ---
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('theme-icon');
  icon.setAttribute('data-lucide', theme === 'light' ? 'moon' : 'sun');
  lucide.createIcons();
}

// --- Routing ---
function navigateTo(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  
  // Show target page
  document.getElementById(`page-${pageId}`).classList.add('active');

  // Update Nav links visibility
  if (currentUser) {
    document.getElementById('guest-links').classList.add('hidden');
    document.getElementById('user-links').classList.remove('hidden');
  } else {
    document.getElementById('guest-links').classList.remove('hidden');
    document.getElementById('user-links').classList.add('hidden');
  }

  // Page specific logic
  if (pageId === 'dashboard' && currentUser) {
    renderDashboard();
  }
}

// --- Authentication ---
function setupEventListeners() {
  // Auth Forms
  document.getElementById('signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === email)) {
      showError('signup-error', 'Email already exists');
      return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto login
    startSession(newUser);
  });

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      startSession(user);
    } else {
      showError('login-error', 'Invalid email or password');
    }
  });

  // Task Form
  document.getElementById('task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('task-input').value;
    if (input.trim()) {
      addTask(input);
      document.getElementById('task-input').value = '';
    }
  });

  // Filters & Search
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.getAttribute('data-filter');
      renderDashboard();
    });
  });

  document.getElementById('search-input').addEventListener('input', () => {
    renderDashboard();
  });
}

function startSession(user) {
  currentUser = { name: user.name, email: user.email };
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  document.querySelectorAll('.error-msg').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('form').forEach(f => f.reset());
  loadTasks();
  navigateTo('dashboard');
}

function logout() {
  currentUser = null;
  tasks = [];
  localStorage.removeItem('currentUser');
  navigateTo('home');
}

function showError(elementId, message) {
  const el = document.getElementById(elementId);
  el.textContent = message;
  el.classList.remove('hidden');
}

// --- Task Management & AI Logic ---
function loadTasks() {
  if (!currentUser) return;
  const allTasks = JSON.parse(localStorage.getItem('tasks') || '{}');
  tasks = allTasks[currentUser.email] || [];
}

function saveTasks() {
  if (!currentUser) return;
  const allTasks = JSON.parse(localStorage.getItem('tasks') || '{}');
  allTasks[currentUser.email] = tasks;
  localStorage.setItem('tasks', JSON.stringify(allTasks));
}

function addTask(rawText) {
  // Simulate AI NLP parsing
  let title = rawText;
  let deadline = null;
  let priority = 'medium';

  const lowerText = rawText.toLowerCase();
  const today = new Date();
  
  if (lowerText.includes('tomorrow')) {
    deadline = new Date(today);
    deadline.setDate(today.getDate() + 1);
    title = title.replace(/tomorrow/ig, '').trim();
  } else if (lowerText.includes('today')) {
    deadline = new Date(today);
    title = title.replace(/today/ig, '').trim();
  } else if (lowerText.includes('next week')) {
    deadline = new Date(today);
    deadline.setDate(today.getDate() + 7);
    title = title.replace(/next week/ig, '').trim();
  }

  if (lowerText.includes('urgent') || lowerText.includes('asap')) {
    priority = 'high';
    title = title.replace(/urgent|asap/ig, '').trim();
  }

  const newTask = {
    id: Date.now().toString(),
    title: title,
    originalText: rawText,
    deadline: deadline ? deadline.toISOString() : null,
    priority: priority,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  saveTasks();
  renderDashboard();
}

function toggleTaskStatus(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.status = task.status === 'pending' ? 'completed' : 'pending';
    saveTasks();
    renderDashboard();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderDashboard();
}

// --- Dashboard Rendering & AI Simulation ---
function renderDashboard() {
  if (!currentUser) return;

  // Handle Demo Mode Display
  const activeModeName = localStorage.getItem('activeDemoName');
  const demoDisplay = document.getElementById('demo-mode-display');
  if (activeModeName) {
    demoDisplay.classList.remove('hidden');
    document.getElementById('demo-mode-name').textContent = activeModeName;
  } else {
    demoDisplay.classList.add('hidden');
  }

  // 1. Apply AI "Smart Priority" overrides
  const today = new Date();
  today.setHours(0,0,0,0);
  
  tasks.forEach(task => {
    if (task.deadline && task.status === 'pending') {
      const taskDate = new Date(task.deadline);
      taskDate.setHours(0,0,0,0);
      const diffTime = taskDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // If due today or tomorrow, force high priority
      if (diffDays >= 0 && diffDays <= 1 && task.priority !== 'high') {
        task.dynamicPriority = 'high';
      } else {
        task.dynamicPriority = task.priority;
      }
    } else {
      task.dynamicPriority = task.priority;
    }
  });

  // 2. Generate AI Summaries
  generateAISummaries();

  // 3. Render Task List
  const searchQuery = document.getElementById('search-input').value.toLowerCase();
  const listEl = document.getElementById('task-list');
  listEl.innerHTML = '';

  const filteredTasks = tasks.filter(task => {
    if (currentFilter !== 'all' && task.status !== currentFilter) return false;
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery)) return false;
    return true;
  });

  if (filteredTasks.length === 0) {
    listEl.innerHTML = `
      <div class="col-span-full text-center text-secondary p-8 glass card">
        <i data-lucide="inbox" class="mx-auto mb-2" style="width: 48px; height: 48px;"></i>
        <p>No tasks found. ${searchQuery ? 'Try a different search.' : 'Type a task above to get started!'}</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  filteredTasks.forEach(task => {
    const isCompleted = task.status === 'completed';
    const displayPriority = task.dynamicPriority;
    
    let dateStr = 'No deadline';
    if (task.deadline) {
      const d = new Date(task.deadline);
      // Format nicely
      const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
      if (d.toDateString() === new Date().toDateString()) dateStr = 'Today';
      else if (d.toDateString() === tomorrow.toDateString()) dateStr = 'Tomorrow';
      else dateStr = d.toLocaleDateString();
    }

    const taskCard = document.createElement('div');
    taskCard.className = `glass card task-card ${isCompleted ? 'completed' : ''}`;
    taskCard.innerHTML = `
      <div class="flex justify-between items-start mb-4">
        <h4 class="task-title" style="flex: 1; margin-right: 1rem; font-size: 1.1rem;">${task.title}</h4>
        <span class="priority-badge priority-${displayPriority}">${displayPriority}</span>
      </div>
      <div class="flex justify-between items-center mt-auto">
        <div class="flex items-center gap-1 text-secondary text-small">
          <i data-lucide="calendar" style="width: 14px; height: 14px;"></i>
          ${dateStr}
        </div>
        <div class="flex gap-2">
          <button onclick="toggleTaskStatus('${task.id}')" class="icon-btn text-${isCompleted ? 'secondary' : 'success'}" title="${isCompleted ? 'Mark Pending' : 'Mark Completed'}">
            <i data-lucide="check-circle" style="width: 20px; height: 20px;"></i>
          </button>
          <button onclick="deleteTask('${task.id}')" class="icon-btn text-danger" title="Delete Task">
            <i data-lucide="trash-2" style="width: 20px; height: 20px;"></i>
          </button>
        </div>
      </div>
    `;
    listEl.appendChild(taskCard);
  });

  lucide.createIcons();
}

function generateAISummaries() {
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  
  // Workload Analysis
  const todayStr = new Date().toDateString();
  const dueToday = pendingTasks.filter(t => t.deadline && new Date(t.deadline).toDateString() === todayStr);
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const dueTomorrow = pendingTasks.filter(t => t.deadline && new Date(t.deadline).toDateString() === tomorrow.toDateString());
  
  const workloadEl = document.getElementById('workload-status');
  const suggestionEl = document.getElementById('suggestion-text');
  const summaryEl = document.getElementById('daily-summary-text');

  const activeMode = localStorage.getItem('activeDemoMode');

  // Custom AI Logic based on Demo Mode or Task Counts
  if (activeMode === 'student') {
    workloadEl.textContent = 'Moderate';
    workloadEl.className = 'font-bold text-warning';
    suggestionEl.textContent = `You have deadlines today (${dueToday.length}) and tomorrow (${dueTomorrow.length}). Focus on assignments first.`;
    summaryEl.textContent = `You completed ${completedTasks.length} class/task today. Keep up the studying!`;
  } else if (activeMode === 'professional') {
    workloadEl.textContent = 'Busy';
    workloadEl.className = 'font-bold text-warning';
    suggestionEl.textContent = "You have a busy workday. Consider prioritizing meetings and reports.";
    summaryEl.textContent = `You've finished ${completedTasks.length} task(s). ${pendingTasks.length} remaining for today's sprint.`;
  } else if (activeMode === 'heavy' || dueToday.length >= 6) {
    workloadEl.textContent = 'Heavy';
    workloadEl.className = 'font-bold text-danger';
    suggestionEl.textContent = "Your workload is very high today! ⚠️ Consider rescheduling some tasks to avoid burnout.";
    summaryEl.textContent = `You have ${pendingTasks.length} pending tasks. Take it one step at a time.`;
  } else if (activeMode === 'balanced') {
    workloadEl.textContent = 'Balanced';
    workloadEl.className = 'font-bold text-success';
    suggestionEl.textContent = "Good job maintaining balance. Keep consistent productivity.";
    summaryEl.textContent = `Perfect balance: ${completedTasks.length} completed and ${pendingTasks.length} pending tasks.`;
  } else if (activeMode === 'low' || tasks.length <= 2) {
    workloadEl.textContent = 'Light';
    workloadEl.className = 'font-bold text-success';
    suggestionEl.textContent = "You have fewer tasks today. You can plan ahead or take on new goals.";
    summaryEl.textContent = `Only ${pendingTasks.length} tasks on your plate. Enjoy the light day!`;
  } else {
    // Default Logic
    if (dueToday.length > 5) {
      workloadEl.textContent = 'Heavy';
      workloadEl.className = 'font-bold text-danger';
      suggestionEl.textContent = `You have ${dueToday.length} tasks due today. Consider rescheduling lower priority items to avoid burnout.`;
    } else if (dueToday.length > 2) {
      workloadEl.textContent = 'Moderate';
      workloadEl.className = 'font-bold text-warning';
      suggestionEl.textContent = "Steady day ahead. Focus on high-priority tasks first.";
    } else if (dueToday.length > 0) {
      workloadEl.textContent = 'Light';
      workloadEl.className = 'font-bold text-success';
      suggestionEl.textContent = "Light workload today. Great time to get ahead on upcoming projects!";
    } else {
      workloadEl.textContent = 'Clear';
      workloadEl.className = 'font-bold text-success';
      suggestionEl.textContent = pendingTasks.length > 0 ? "Nothing due today. Pick a pending task to work on." : "Your schedule is completely clear!";
    }

    let summaryText = `You have completed ${completedTasks.length} task(s) overall, and have ${pendingTasks.length} pending.`;
    if (completedTasks.length > pendingTasks.length && pendingTasks.length > 0) {
      summaryText += " You're making great progress!";
    } else if (pendingTasks.length === 0 && completedTasks.length > 0) {
      summaryText += " Perfect score! All tasks are done.";
    } else if (tasks.length === 0) {
      summaryText = "Welcome to TaskAI! Start by creating your first task.";
    }
    summaryEl.textContent = summaryText;
  }
}

// --- Demo Mode Logic ---
function loadDemoMode(mode) {
  if (!mode) return;
  
  // Clear existing
  localStorage.clear();
  localStorage.setItem('theme', document.documentElement.getAttribute('data-theme') || 'dark');
  
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 7);
  const in3Days = new Date(today); in3Days.setDate(today.getDate() + 3);

  let demoUser = {};
  let demoTasks = [];
  let demoName = "";

  if (mode === 'student') {
    demoName = "Student Mode";
    demoUser = { name: "Karthik", email: "karthik@demo.com", password: "demo" };
    demoTasks = [
      { id: "1", title: "Submit assignment", deadline: today.toISOString(), priority: "high", status: "pending" },
      { id: "2", title: "Study for exam", deadline: tomorrow.toISOString(), priority: "high", status: "pending" },
      { id: "3", title: "Attend class", deadline: today.toISOString(), priority: "medium", status: "completed" },
      { id: "4", title: "Project work", deadline: in3Days.toISOString(), priority: "medium", status: "pending" }
    ];
  } else if (mode === 'professional') {
    demoName = "Working Professional";
    demoUser = { name: "Arun", email: "arun@demo.com", password: "demo" };
    demoTasks = [
      { id: "1", title: "Team meeting", deadline: today.toISOString(), priority: "high", status: "pending" },
      { id: "2", title: "Finish report", deadline: today.toISOString(), priority: "high", status: "pending" },
      { id: "3", title: "Client call", deadline: today.toISOString(), priority: "medium", status: "completed" },
      { id: "4", title: "Plan next sprint", deadline: in3Days.toISOString(), priority: "medium", status: "pending" }
    ];
  } else if (mode === 'heavy') {
    demoName = "Heavy Workload";
    demoUser = { name: "Priya", email: "priya@demo.com", password: "demo" };
    demoTasks = [
      { id: "1", title: "Write documentation", deadline: today.toISOString(), priority: "high", status: "pending" },
      { id: "2", title: "Fix critical bugs", deadline: today.toISOString(), priority: "high", status: "pending" },
      { id: "3", title: "Review PRs", deadline: today.toISOString(), priority: "medium", status: "pending" },
      { id: "4", title: "Email clients", deadline: today.toISOString(), priority: "medium", status: "pending" },
      { id: "5", title: "Deploy app", deadline: today.toISOString(), priority: "high", status: "pending" },
      { id: "6", title: "Update dependencies", deadline: today.toISOString(), priority: "low", status: "pending" },
      { id: "7", title: "Prepare slides", deadline: today.toISOString(), priority: "medium", status: "pending" }
    ];
  } else if (mode === 'balanced') {
    demoName = "Balanced Productivity";
    demoUser = { name: "Rahul", email: "rahul@demo.com", password: "demo" };
    demoTasks = [
      { id: "1", title: "Morning run", deadline: today.toISOString(), priority: "low", status: "completed" },
      { id: "2", title: "Read emails", deadline: today.toISOString(), priority: "medium", status: "completed" },
      { id: "3", title: "Code review", deadline: today.toISOString(), priority: "high", status: "completed" },
      { id: "4", title: "Write new feature", deadline: today.toISOString(), priority: "high", status: "pending" },
      { id: "5", title: "Update docs", deadline: tomorrow.toISOString(), priority: "medium", status: "pending" },
      { id: "6", title: "Plan weekend", deadline: nextWeek.toISOString(), priority: "low", status: "pending" }
    ];
  } else if (mode === 'low') {
    demoName = "Low Activity";
    demoUser = { name: "Sneha", email: "sneha@demo.com", password: "demo" };
    demoTasks = [
      { id: "1", title: "Buy groceries", deadline: tomorrow.toISOString(), priority: "medium", status: "pending" },
      { id: "2", title: "Call dentist", deadline: nextWeek.toISOString(), priority: "low", status: "pending" }
    ];
  }

  localStorage.setItem('users', JSON.stringify([demoUser]));
  const allTasks = {};
  allTasks[demoUser.email] = demoTasks;
  localStorage.setItem('tasks', JSON.stringify(allTasks));
  localStorage.setItem('activeDemoMode', mode);
  localStorage.setItem('activeDemoName', demoName);

  document.getElementById('demo-mode-select').value = ""; // reset dropdown
  startSession(demoUser);
}

function resetDemo() {
  localStorage.removeItem('activeDemoMode');
  localStorage.removeItem('activeDemoName');
  logout();
}
