// DOM Elements
const processCountInput = document.getElementById('processCount');
const algorithmSelect = document.getElementById('algorithm');
const quantumInput = document.getElementById('quantum');
const quantumGroup = document.getElementById('quantum-group');
const modeSelect = document.getElementById('mode');
const table = document.getElementById('processTable');
const tbody = document.getElementById('processTableBody');
const errorMsg = document.getElementById('errorMsg');
const submitBtn = document.getElementById('submitBtn');

// Enhanced process colors with gradients
const processColors = [
  'linear-gradient(135deg, #FF6B6B, #FF8E53)',
  'linear-gradient(135deg, #4ECDC4, #44A08D)',
  'linear-gradient(135deg, #45B7D1, #96C93D)',
  'linear-gradient(135deg, #96CEB4, #FFECD2)',
  'linear-gradient(135deg, #FFEAA7, #DDA0DD)',
  'linear-gradient(135deg, #DDA0DD, #98D8C8)',
  'linear-gradient(135deg, #98D8C8, #F7DC6F)',
  'linear-gradient(135deg, #F7DC6F, #BB8FCE)',
  'linear-gradient(135deg, #BB8FCE, #85C1E9)',
  'linear-gradient(135deg, #85C1E9, #F8C471)',
  'linear-gradient(135deg, #F8C471, #82E0AA)',
  'linear-gradient(135deg, #82E0AA, #F1948A)',
  'linear-gradient(135deg, #F1948A, #85C1E9)',
  'linear-gradient(135deg, #85C1E9, #D7BDE2)',
  'linear-gradient(135deg, #D7BDE2, #FF6B6B)'
];

// Scroll animation observer
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

// Initialize scroll observer
document.addEventListener('DOMContentLoaded', () => {
  const scrollElements = document.querySelectorAll('.scroll-fade');
  scrollElements.forEach(el => observer.observe(el));
});

// Toggle algorithm-specific inputs
function toggleInputs() {
  const algo = algorithmSelect.value;
  const showQuantum = algo === 'RR';
  const showPriority = algo === 'Priority';

  quantumGroup.style.display = showQuantum ? 'flex' : 'none';

  const priorityCols = document.querySelectorAll('.priority-col');
  priorityCols.forEach(col => {
    col.style.display = showPriority ? 'table-cell' : 'none';
  });

  generateProcessTable();
}

// Generate process input table
function generateProcessTable() {
  const count = parseInt(processCountInput.value) || 0;
  const mode = modeSelect.value;
  const showPriority = algorithmSelect.value === 'Priority';
  
  console.log('Generating table with count:', count);
  
  tbody.innerHTML = '';
  
  if (count > 0) {
    table.classList.remove('hidden');
    submitBtn.classList.remove('hidden');
    
    setTimeout(() => {
      table.style.animation = 'fadeInUp 0.6s ease-out';
    }, 100);
  } else {
    table.classList.add('hidden');
    submitBtn.classList.add('hidden');
    return;
  }
  
  errorMsg.textContent = '';

  let lastArrival = 0;

  for (let i = 1; i <= count; i++) {
    let arrival, burst, priority;
    
    if (mode === 'random') {
      arrival = lastArrival + Math.floor(Math.random() * 3);
      lastArrival = arrival;
      burst = Math.floor(Math.random() * 9) + 2;
      priority = Math.floor(Math.random() * 5) + 1;
    } else {
      arrival = i === 1 ? 0 : '';
      burst = '';
      priority = 1;
    }

    const row = document.createElement('tr');
    row.style.animation = `fadeInUp 0.6s ease-out ${i * 0.1}s both`;
    row.innerHTML = `
      <td><strong>P${i}</strong></td>
      <td><input type="number" name="arrival" ${mode === 'random' ? 'readonly' : ''} value="${arrival}" min="0" required></td>
      <td><input type="number" name="burst" ${mode === 'random' ? 'readonly' : ''} value="${burst}" min="1" max="10" required></td>
      <td class="priority-col" style="display:${showPriority ? 'table-cell' : 'none'}">
        <input type="number" name="priority" value="${priority}" ${mode === 'random' ? 'readonly' : ''} min="1" max="10">
      </td>
    `;
    tbody.appendChild(row);
  }
  
  console.log('Table generated successfully');
}

// First Come First Served (FCFS) Scheduling Algorithm
function fcfsScheduling(processes) {
  const n = processes.length;
  const gantt = [];
  const completionTime = new Array(n).fill(0);
  
  // Sort processes by arrival time
  const sortedProcesses = processes.map((p, index) => ({ ...p, originalIndex: index }))
    .sort((a, b) => a.arrivalTime - b.arrivalTime);
  
  let currentTime = 0;
  
  sortedProcesses.forEach(process => {
    if (currentTime < process.arrivalTime) {
      currentTime = process.arrivalTime;
    }
    
    gantt.push({
      process: process.originalIndex,
      start: currentTime,
      end: currentTime + process.burstTime
    });
    
    currentTime += process.burstTime;
    completionTime[process.originalIndex] = currentTime;
  });
  
  return { completionTime, gantt };
}

// Shortest Job First (SJF) Scheduling Algorithm
function sjfScheduling(processes) {
  const n = processes.length;
  const gantt = [];
  const completionTime = new Array(n).fill(0);
  const isCompleted = new Array(n).fill(false);
  const remainingTime = processes.map(p => p.burstTime);


  let currentTime = 0;
  let completed = 0;
  
  while (completed < n) {
    let selectedProcess = -1;
    let shortestBurst = Infinity;
    
    // Find shortest burst time process that has arrived
    for (let i = 0; i < n; i++) {
      if (!isCompleted[i] && processes[i].arrivalTime <= currentTime) {
        if (processes[i].burstTime < shortestBurst) {
          shortestBurst = processes[i].burstTime;
          selectedProcess = i;
        }
      }
    }
    
    if (selectedProcess === -1) {
      currentTime++;
      continue;
    }
    
    gantt.push({
      process: selectedProcess,
      start: currentTime,
      end: currentTime + processes[selectedProcess].burstTime
    });
    
    currentTime += processes[selectedProcess].burstTime;
    completionTime[selectedProcess] = currentTime;
    isCompleted[selectedProcess] = true;
    completed++;
  }
  
  return { completionTime, gantt };
}

// Round Robin Scheduling Algorithm
function roundRobinScheduling(processes, quantum) {
  const n = processes.length;
  const remainingTime = processes.map(p => p.burstTime);
  const completionTime = new Array(n).fill(0);
  const gantt = [];
  
  let currentTime = 0;
  let completed = 0;
  const queue = [];
  const arrived = new Array(n).fill(false);
  
  // Add initially arrived processes
  for (let i = 0; i < n; i++) {
    if (processes[i].arrivalTime <= currentTime) {
      queue.push(i);
      arrived[i] = true;
    }
  }
  
  while (completed < n) {
    if (queue.length === 0) {
      currentTime++;
      // Check for newly arrived processes
      for (let i = 0; i < n; i++) {
        if (!arrived[i] && processes[i].arrivalTime <= currentTime) {
          queue.push(i);
          arrived[i] = true;
        }
      }
      continue;
    }
    
    const processIndex = queue.shift();
    const executeTime = Math.min(quantum, remainingTime[processIndex]);
    
    gantt.push({
      process: processIndex,
      start: currentTime,
      end: currentTime + executeTime
    });
    
    currentTime += executeTime;
    remainingTime[processIndex] -= executeTime;
    
    // Check for newly arrived processes
    for (let i = 0; i < n; i++) {
      if (!arrived[i] && processes[i].arrivalTime <= currentTime) {
        queue.push(i);
        arrived[i] = true;
      }
    }
    
    if (remainingTime[processIndex] === 0) {
      completionTime[processIndex] = currentTime;
      completed++;
    } else {
      queue.push(processIndex);
    }
  }
  
  return { completionTime, gantt };
}

// Priority Scheduling Algorithm
function priorityScheduling(processes) {
  const n = processes.length;
  const gantt = [];
  const completionTime = new Array(n).fill(0);
  const isCompleted = new Array(n).fill(false);
  
  let currentTime = 0;
  let completed = 0;
  
  while (completed < n) {
    let selectedProcess = -1;
    let highestPriority = Infinity;
    
    // Find highest priority process that has arrived
    for (let i = 0; i < n; i++) {
      if (!isCompleted[i] && processes[i].arrivalTime <= currentTime) {
        if (processes[i].priority < highestPriority) {
          highestPriority = processes[i].priority;
          selectedProcess = i;
        }
      }
    }
    
    if (selectedProcess === -1) {
      currentTime++;
      continue;
    }
    
    gantt.push({
      process: selectedProcess,
      start: currentTime,
      end: currentTime + processes[selectedProcess].burstTime
    });
    
    currentTime += processes[selectedProcess].burstTime;
    completionTime[selectedProcess] = currentTime;
    isCompleted[selectedProcess] = true;
    completed++;
  }
  
  return { completionTime, gantt };
}

// Calculate waiting and turnaround times
function calculateTimes(processes, completionTime) {
  return processes.map((process, index) => {
    const turnaroundTime = completionTime[index] - process.arrivalTime;
    const waitingTime = turnaroundTime - process.burstTime;
    
    return {
      ...process,
      completionTime: completionTime[index],
      turnaroundTime,
      waitingTime
    };
  });
}

// Draw animated Gantt chart
function drawGanttChart(gantt, processes) {
  const ganttChart = document.getElementById('ganttChart');
  const ganttTime = document.getElementById('ganttTime');
  const processColorsDiv = document.getElementById('processColors');
  
  ganttChart.innerHTML = '';
  ganttTime.innerHTML = '';
  processColorsDiv.innerHTML = '';
  
  // Create color legend
  processes.forEach((process, index) => {
    const legendItem = document.createElement('div');
    legendItem.className = 'color-legend-item';
    legendItem.style.animationDelay = `${index * 0.1}s`;
    legendItem.innerHTML = `
      <div class="color-legend" style="background: ${processColors[index]}"></div>
      <strong>P${index + 1}</strong>
    `;
    processColorsDiv.appendChild(legendItem);
  });
  
  let timeLabels = [];
  
  // Create Gantt blocks
  gantt.forEach((block, index) => {
    const blockDiv = document.createElement('div');
    blockDiv.className = 'gantt-block';
    blockDiv.style.background = processColors[block.process];
    blockDiv.style.width = `${(block.end - block.start) * 40}px`;
    blockDiv.style.animationDelay = `${index * 0.2}s`;
    blockDiv.textContent = `P${block.process + 1}`;
    ganttChart.appendChild(blockDiv);
    
    timeLabels.push(block.start);
  });
  
  if (gantt.length > 0) {
    timeLabels.push(gantt[gantt.length - 1].end);
  }
  
  // Create time labels
  timeLabels.forEach((time, index) => {
    const timeSpan = document.createElement('span');
    timeSpan.style.width = '40px';
    timeSpan.style.animationDelay = `${index * 0.1}s`;
    timeSpan.textContent = time;
    ganttTime.appendChild(timeSpan);
  });
}

// Display results in table format
function displayResults(results) {
  const resultTableBody = document.querySelector('#resultTable tbody');
  const avgResult = document.getElementById('avgResult');
  
  resultTableBody.innerHTML = '';
  
  let totalWT = 0;
  let totalTAT = 0;
  
  results.forEach((result, index) => {
    const row = document.createElement('tr');
    row.style.animation = `fadeInUp 0.6s ease-out ${index * 0.1}s both`;
    row.innerHTML = `
      <td><strong>P${index + 1}</strong></td>
      <td>${result.arrivalTime}</td>
      <td>${result.burstTime}</td>
      <td>${result.completionTime}</td>
      <td>${result.waitingTime}</td>
      <td>${result.turnaroundTime}</td>
    `;
    resultTableBody.appendChild(row);
    
    totalWT += result.waitingTime;
    totalTAT += result.turnaroundTime;
  });
  
  const avgWT = (totalWT / results.length).toFixed(2);
  const avgTAT = (totalTAT / results.length).toFixed(2);
  
  avgResult.innerHTML = `
    <div class="avg-stat">
      <h4>Average Waiting Time</h4>
      <span class="stat-value">${avgWT}</span>
    </div>
    <div class="avg-stat">
      <h4>Average Turnaround Time</h4>
      <span class="stat-value">${avgTAT}</span>
    </div>
  `;
  
  // Animate average results
  setTimeout(() => {
    avgResult.style.animation = 'fadeInUp 0.6s ease-out';
  }, results.length * 100);
}

// Validate input data
function validateInput() {
  const rows = tbody.querySelectorAll('tr');
  const processes = [];
  let isValid = true;
  
  rows.forEach((row, index) => {
    const arrivalInput = row.querySelector('input[name="arrival"]');
    const burstInput = row.querySelector('input[name="burst"]');
    const priorityInput = row.querySelector('input[name="priority"]');
    
    const arrival = parseInt(arrivalInput.value);
    const burst = parseInt(burstInput.value);
    const priority = priorityInput ? parseInt(priorityInput.value) : 1;
    
    if (isNaN(arrival) || isNaN(burst) || arrival < 0 || burst < 1) {
      isValid = false;
      return;
    }
    
    processes.push({
      id: index + 1,
      arrivalTime: arrival,
      burstTime: burst,
      priority: priority
    });
  });
  
  if (!isValid) {
    errorMsg.textContent = 'Please enter valid values for all processes';
    return null;
  }
  
  if (algorithmSelect.value === 'RR') {
    const quantum = parseInt(quantumInput.value);
    if (isNaN(quantum) || quantum < 1) {
      errorMsg.textContent = 'Please enter a valid quantum time';
      return null;
    }
  }
  
  return processes;
}

// Main simulation function
function simulate() {
  const processes = validateInput();
  if (!processes) return;
  
  errorMsg.textContent = '';
  
  const algorithm = algorithmSelect.value;
  let result;
  
  try {
    switch (algorithm) {
      case 'FCFS':
        result = fcfsScheduling(processes);
        break;
      case 'SJF':
        result = sjfScheduling(processes);
        break;
      case 'RR':
        const quantum = parseInt(quantumInput.value);
        result = roundRobinScheduling(processes, quantum);
        break;
      case 'Priority':
        result = priorityScheduling(processes);
        break;
      default:
        throw new Error('Invalid algorithm selected');
    }
    
    const processResults = calculateTimes(processes, result.completionTime);
    
    // Display results with animation
    setTimeout(() => {
      document.getElementById('resultsSection').classList.remove('hidden');
      document.getElementById('resultsSection').scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }, 300);
    
    setTimeout(() => {
      drawGanttChart(result.gantt, processes);
      displayResults(processResults);
    }, 600);
    
  } catch (error) {
    errorMsg.textContent = 'An error occurred during simulation: ' + error.message;
    console.error('Simulation error:', error);
  }
}

// Reset function
function resetSimulation() {
  // Clear inputs
  processCountInput.value = '';
  algorithmSelect.value = 'FCFS';
  quantumInput.value = '';
  modeSelect.value = 'manual';
  
  // Hide elements
  table.classList.add('hidden');
  submitBtn.classList.add('hidden');
  document.getElementById('resultsSection').classList.add('hidden');
  
  // Clear error messages
  errorMsg.textContent = '';
  
  // Toggle visibility
  toggleInputs();
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Event listeners
processCountInput.addEventListener('input', generateProcessTable);
algorithmSelect.addEventListener('change', toggleInputs);
modeSelect.addEventListener('change', generateProcessTable);
submitBtn.addEventListener('click', simulate);

// Add reset button functionality if it exists
const resetBtn = document.getElementById('resetBtn');
if (resetBtn) {
  resetBtn.addEventListener('click', resetSimulation);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  toggleInputs();
  
  // Add smooth animations to form elements
  const formElements = document.querySelectorAll('input, select, button');
  formElements.forEach((element, index) => {
    element.style.animation = `fadeInUp 0.6s ease-out ${index * 0.1}s both`;
  });
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey) {
    switch (e.key) {
      case 'Enter':
        e.preventDefault();
        if (!submitBtn.classList.contains('hidden')) {
          simulate();
        }
        break;
      case 'r':
        e.preventDefault();
        resetSimulation();
        break;
    }
  }
});

// Performance optimization: debounce input changes
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function validatePositiveInteger(input, min = 0, max = Infinity) {
  const value = parseInt(input.value);
  if (isNaN(value) || value < min || value > max) {
    input.classList.add('error');
    return false;
  }
  input.classList.remove('error');
  return true;
}

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.style.display = 'block';
  setTimeout(() => errorMsg.style.opacity = 1, 10);
}

function hideError() {
  errorMsg.style.opacity = 0;
  setTimeout(() => errorMsg.style.display = 'none', 300);
}

// Apply debouncing to input generation
const debouncedGenerateTable = debounce(generateProcessTable, 300);
processCountInput.addEventListener('input', debouncedGenerateTable);


