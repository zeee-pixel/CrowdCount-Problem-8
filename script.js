// script.js

// Toggle mobile burger menu
function toggleBurger() {
  const burger = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
}

// Show specific page
function showPage(pageId) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => {
    if (page.id === `page-${pageId}`) {
      page.classList.add('active');
    } else {
      page.classList.remove('active');
    }
  });
  // Update active link
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.dataset.page === pageId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Close burger menu on mobile
function closeBurger() {
  document.getElementById('burgerBtn').classList.remove('open');
  document.getElementById('mobileMenu').classList.remove('open');
}

// Set capacity
let maxCapacity = 40; // default max capacity
function setCapacity() {
  const input = document.getElementById('capacityInput');
  const value = parseInt(input.value);
  if (isNaN(value) || value <= 0) {
    showAlert('Please enter a valid capacity number.', 'warn');
    return;
  }
  maxCapacity = value;
  document.getElementById('maxDisplay').textContent = maxCapacity;
  updateOccupancy(0); // reset current count
  showAlert(`Capacity set to ${maxCapacity}`, 'ok');
}

// Reset all counters and logs
function resetAll() {
  maxCapacity = 40;
  document.getElementById('capacityInput').value = '';
  document.getElementById('maxDisplay').textContent = '—';
  updateOccupancy(0);
  document.getElementById('statEntries').textContent = '0';
  document.getElementById('statExits').textContent = '0';
  document.getElementById('statAvail').textContent = '—';
  clearLog();
  showAlert('All counters reset.', 'ok');
}

// Show alert flash message
function showAlert(message, type='warn') {
  const alertDiv = document.getElementById('alertFlash');
  alertDiv.className = 'alert-flash visible ' + type;
  alertDiv.textContent = message;
  setTimeout(() => {
    alertDiv.classList.remove('visible');
  }, 3000);
}

// Handle Entry
let currentCount = 0;
let totalEntries = 0;
let totalExits = 0;

function handleEntry() {
  if (currentCount < maxCapacity) {
    currentCount++;
    totalEntries++;
    updateOccupancy(currentCount);
    addLog('entry');
  } else {
    showAlert('Venue is full! Cannot enter.', 'fire');
  }
}

// Handle Exit
function handleExit() {
  if (currentCount > 0) {
    currentCount--;
    totalExits++;
    updateOccupancy(currentCount);
    addLog('exit');
  }
}

// Update occupancy display and status
function updateOccupancy(count) {
  document.getElementById('currentCount').textContent = count;
  document.getElementById('statEntries').textContent = totalEntries;
  document.getElementById('statExits').textContent = totalExits;

  // Calculate percentage
  const percent = maxCapacity ? Math.round((count / maxCapacity) * 100) : 0;
  document.getElementById('pctBadge').textContent = percent + '%';

  // Update progress fill
  const fill = document.getElementById('progressFill');
  fill.style.width = percent + '%';

  // Change color/status based on occupancy
  const statusColor = getStatusColor(percent);
  document.documentElement.style.setProperty('--status-color', statusColor);
  document.querySelector('.counter-glow').style.background = `radial-gradient(circle, ${statusColor} 0%, transparent 70%)`;
  document.getElementById('countDisplay').style.color = statusColor;
  document.getElementById('pctBadge').style.color = statusColor;

  // Update status banner
  const statusText = document.getElementById('statusText');
  const banner = document.getElementById('statusBanner');
  if (percent >= 100) {
    statusText.textContent = 'Full Capacity Reached!';
    banner.style.background = 'rgba(184,64,64,0.1)';
    banner.style.borderColor = 'rgba(184,64,64,0.25)';
    document.getElementById('countDisplay').classList.add('shake');
  } else if (percent >= 85) {
    statusText.textContent = 'Warning: Approaching Limit!';
    banner.style.background = 'rgba(200,168,74,0.1)';
    banner.style.borderColor = 'rgba(200,168,74,0.25)';
  } else {
    statusText.textContent = 'Set your max capacity below to begin';
    banner.style.background = 'rgba(90,158,111,0.1)';
    banner.style.borderColor = 'rgba(90,158,111,0.25)';
  }

  // Enable/disable entry buttons
  document.getElementById('btnEntry').disabled = count >= maxCapacity;
  document.getElementById('btnExit').disabled = count <= 0;
}

function getStatusColor(percent) {
  if (percent >= 100) return 'var(--danger)';
  if (percent >= 85) return 'var(--warn)';
  return 'var(--ok)';
}

// Add log entry
function addLog(type) {
  const logList = document.getElementById('logList');
  const entryDiv = document.createElement('div');
  entryDiv.className = 'log-item ' + type;
  
  const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  entryDiv.innerHTML = `
    <div class="log-time">${time}</div>
    <div class="log-msg">${type === 'entry' ? 'Customer entered' : 'Customer left'}</div>
    <div class="log-count">${currentCount}</div>
  `;
  logList.appendChild(entryDiv);

  // Remove "No activity yet" message if present
  const emptyMsg = document.querySelector('.log-empty');
  if (emptyMsg) {
    emptyMsg.style.display = 'none';
  }
}

// Clear activity log
function clearLog() {
  const logList = document.getElementById('logList');
  logList.innerHTML = '<div class="log-empty">No activity yet</div>';
}

// Feedback form
let starRating = 0;

function selectMood(button) {
  document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
  button.classList.add('selected');
  selectedMood = button.dataset.mood;
}

function setRating(val) {
  starRating = val;
  document.querySelectorAll('#starRow .star').forEach(star => {
    star.classList.toggle('lit', parseInt(star.dataset.val) <= val);
  });
}

function submitFeedback() {
  const name = document.getElementById('fbName').value.trim();
  const role = document.getElementById('fbRole').value;
  const category = document.getElementById('fbCategory').value;
  const message = document.getElementById('fbMessage').value.trim();
  const rating = starRating;

  if (!message) {
    alert('Please enter your message.');
    return;
  }

  // Save feedback (here, just show in recent list)
  const feedbackItem = document.createElement('div');
  feedbackItem.className = 'fb-entry';

  feedbackItem.innerHTML = `
    <div class="fb-entry-top">
      <div class="fb-entry-name">${name || 'Anonymous'}</div>
      <div class="fb-entry-role">${role || 'N/A'}</div>
      <div class="fb-entry-time">${new Date().toLocaleString()}</div>
    </div>
    <div class="fb-entry-cat">${category || 'General'}</div>
    <div class="fb-entry-msg">${message}</div>
    <div class="fb-stars">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</div>
  `;
  const list = document.getElementById('fbList');
  list.insertBefore(feedbackItem, list.firstChild);

  // Show success message
  document.getElementById('fbFormCard').style.display = 'none';
  document.getElementById('fbSuccess').style.display = 'block';

  // Reset form
  resetFeedbackForm();
}

function resetFeedbackForm() {
  document.getElementById('fbName').value = '';
  document.getElementById('fbRole').value = '';
  document.getElementById('fbCategory').value = '';
  document.getElementById('fbMessage').value = '';
  document.getElementById('charCount').textContent = '0 / 300';
  starRating = 0;
  document.querySelectorAll('#starRow .star').forEach(star => star.classList.remove('lit'));
  selectedMood = '';
  document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
  document.getElementById('fbFormCard').style.display = 'flex';
  document.getElementById('fbSuccess').style.display = 'none';
}

// Update character count
document.getElementById('fbMessage').addEventListener('input', () => {
  const msg = document.getElementById('fbMessage').value;
  const countSpan = document.getElementById('charCount');
  countSpan.textContent = `${msg.length} / 300`;
});