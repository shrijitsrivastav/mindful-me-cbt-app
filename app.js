// CBT Therapy App - Main Application Logic
// IndexedDB for offline storage

const DB_NAME = 'CBTAppDB';
const DB_VERSION = 1;
const STORE_MOOD = 'moodEntries';
const STORE_THOUGHTS = 'thoughtEntries';

let db = null;
let breathingInterval = null;
let breathingState = null;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initDB();
    setupEventListeners();
    loadDashboard();
});

// IndexedDB Setup
function initDB() {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
        console.error('Database error:', event.target.error);
    };

    request.onupgradeneeded = (event) => {
        db = event.target.result;

        // Mood store
        if (!db.objectStoreNames.contains(STORE_MOOD)) {
            const moodStore = db.createObjectStore(STORE_MOOD, { keyPath: 'id', autoIncrement: true });
            moodStore.createIndex('date', 'date', { unique: false });
        }

        // Thoughts store
        if (!db.objectStoreNames.contains(STORE_THOUGHTS)) {
            const thoughtStore = db.createObjectStore(STORE_THOUGHTS, { keyPath: 'id', autoIncrement: true });
            thoughtStore.createIndex('date', 'date', { unique: false });
        }
    };

    request.onsuccess = (event) => {
        db = event.target.result;
        loadDashboard();
    };
}

// Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.dataset.section;
            showSection(section);
            
            // Update active button
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Mood buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });

    // Save mood
    document.getElementById('saveMoodBtn').addEventListener('click', saveMoodEntry);

    // Save thought
    document.getElementById('saveThoughtBtn').addEventListener('click', saveThoughtEntry);

    // Breathing exercises
    document.getElementById('startBreathing').addEventListener('click', startBreathingExercise);
    document.getElementById('stopBreathing').addEventListener('click', stopBreathingExercise);
}

// Show Section
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');

    // Load data for specific sections
    if (sectionId === 'mood') {
        loadMoodHistory();
    } else if (sectionId === 'thoughts') {
        loadThoughtHistory();
    } else if (sectionId === 'dashboard') {
        loadDashboard();
    }
}

// Save Mood Entry
function saveMoodEntry() {
    const selectedMood = document.querySelector('.mood-btn.selected');
    const notes = document.getElementById('moodNotes').value;

    if (!selectedMood) {
        alert('Please select a mood rating');
        return;
    }

    const mood = parseInt(selectedMood.dataset.mood);
    const entry = {
        date: new Date().toISOString(),
        mood: mood,
        notes: notes.trim()
    };

    const transaction = db.transaction([STORE_MOOD], 'readwrite');
    const store = transaction.objectStore(STORE_MOOD);
    const request = store.add(entry);

    request.onsuccess = () => {
        // Reset form
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
        document.getElementById('moodNotes').value = '';
        
        // Refresh displays
        loadMoodHistory();
        loadDashboard();
        alert('Mood entry saved!');
    };

    request.onerror = (event) => {
        console.error('Error saving mood:', event.target.error);
        alert('Error saving mood entry');
    };
}

// Load Mood History
function loadMoodHistory() {
    const transaction = db.transaction([STORE_MOOD], 'readonly');
    const store = transaction.objectStore(STORE_MOOD);
    const index = store.index('date');
    const request = index.openCursor(null, 'prev'); // Most recent first

    const historyList = document.getElementById('moodHistory');
    historyList.innerHTML = '';

    let entries = [];

    request.onsuccess = (event) => {
        const cursor = event.target.result;

        if (cursor) {
            entries.push(cursor.value);
            cursor.continue();
        } else {
            if (entries.length === 0) {
                historyList.innerHTML = '<p class="no-data">No mood entries yet.</p>';
                return;
            }

            entries.forEach(entry => {
                const moodEmojis = ['😢', '☹️', '😐', '😊', '🤗'];
                const date = new Date(entry.date);
                
                const entryDiv = document.createElement('div');
                entryDiv.className = 'history-item';
                entryDiv.innerHTML = `
                    <div class="header">
                        <span class="mood">${moodEmojis[entry.mood - 1]}</span>
                        <span class="date">${formatDate(date)}</span>
                    </div>
                    ${entry.notes ? `<div class="thought">${escapeHtml(entry.notes)}</div>` : ''}
                `;
                historyList.appendChild(entryDiv);
            });
        }
    };

    request.onerror = (event) => {
        console.error('Error loading mood history:', event.target.error);
    };
}

// Save Thought Entry
function saveThoughtEntry() {
    const trigger = document.getElementById('thoughtTrigger').value.trim();
    const automatic = document.getElementById('thoughtAutomatic').value.trim();
    const challengeText = document.getElementById('thoughtChallenge').value.trim();
    const reframe = document.getElementById('thoughtReframe').value.trim();
    const moodAfter = document.getElementById('thoughtMoodAfter').value;

    // Get checked challenges
    const challenges = [];
    if (document.getElementById('challenge1').checked) challenges.push('Evidence against');
    if (document.getElementById('challenge2').checked) challenges.push('Friend perspective');
    if (document.getElementById('challenge3').checked) challenges.push('Making assumptions');
    if (document.getElementById('challenge4').checked) challenges.push('Helpful/harmful');

    if (!trigger || !automatic || !reframe) {
        alert('Please fill in all required fields');
        return;
    }

    const entry = {
        date: new Date().toISOString(),
        trigger: trigger,
        automatic: automatic,
        challenges: challenges,
        challengeText: challengeText,
        reframe: reframe,
        moodAfter: moodAfter ? parseInt(moodAfter) : null
    };

    const transaction = db.transaction([STORE_THOUGHTS], 'readwrite');
    const store = transaction.objectStore(STORE_THOUGHTS);
    const request = store.add(entry);

    request.onsuccess = () => {
        // Reset form
        document.getElementById('thoughtTrigger').value = '';
        document.getElementById('thoughtAutomatic').value = '';
        document.getElementById('thoughtChallenge').value = '';
        document.getElementById('thoughtReframe').value = '';
        document.getElementById('thoughtMoodAfter').value = '';
        document.querySelectorAll('.challenge-chk').forEach(chk => chk.checked = false);

        // Refresh displays
        loadThoughtHistory();
        loadDashboard();
        alert('Thought record saved!');
    };

    request.onerror = (event) => {
        console.error('Error saving thought:', event.target.error);
        alert('Error saving thought record');
    };
}

// Load Thought History
function loadThoughtHistory() {
    const transaction = db.transaction([STORE_THOUGHTS], 'readonly');
    const store = transaction.objectStore(STORE_THOUGHTS);
    const index = store.index('date');
    const request = index.openCursor(null, 'prev');

    const historyList = document.getElementById('thoughtHistory');
    historyList.innerHTML = '';

    let entries = [];

    request.onsuccess = (event) => {
        const cursor = event.target.result;

        if (cursor) {
            entries.push(cursor.value);
            cursor.continue();
        } else {
            if (entries.length === 0) {
                historyList.innerHTML = '<p class="no-data">No thought records yet.</p>';
                return;
            }

            entries.forEach(entry => {
                const date = new Date(entry.date);
                const moodEmojis = ['😢', '☹️', '😐', '😊', '🤗'];
                
                const entryDiv = document.createElement('div');
                entryDiv.className = 'history-item';
                entryDiv.innerHTML = `
                    <div class="header">
                        <span class="date">${formatDate(date)}</span>
                        ${entry.moodAfter ? `<span class="mood">${moodEmojis[entry.moodAfter - 1]}</span>` : ''}
                    </div>
                    <div class="thought"><strong>Trigger:</strong> ${escapeHtml(entry.trigger)}</div>
                    <div class="thought"><strong>Automatic Thought:</strong> ${escapeHtml(entry.automatic)}</div>
                    ${entry.reframe ? `<div class="reframe"><strong>Reframed:</strong> ${escapeHtml(entry.reframe)}</div>` : ''}
                `;
                historyList.appendChild(entryDiv);
            });
        }
    };

    request.onerror = (event) => {
        console.error('Error loading thought history:', event.target.error);
    };
}

// Breathing Exercise
function startBreathingExercise() {
    const circle = document.getElementById('breathCircle');
    const instruction = document.getElementById('breathInstruction');
    const timer = document.getElementById('breathTimer');

    document.getElementById('startBreathing').disabled = true;
    document.getElementById('stopBreathing').disabled = false;

    let cycles = 0;
    const maxCycles = 8;

    const breathingCycle = () => {
        if (cycles >= maxCycles) {
            stopBreathingExercise();
            return;
        }

        // Inhale (4 seconds)
        cyclePhase('inhale', 4, 'Inhale...', () => {
            // Hold (7 seconds)
            cyclePhase('hold', 7, 'Hold...', () => {
                // Exhale (8 seconds)
                cyclePhase('exhale', 8, 'Exhale...', () => {
                    cycles++;
                    if (cycles < maxCycles) {
                        setTimeout(breathingCycle, 100); // Small pause between cycles
                    } else {
                        stopBreathingExercise();
                    }
                });
            });
        });
    };

    const cyclePhase = (phase, seconds, text, callback) => {
        circle.className = `breath-circle ${phase}`;
        instruction.textContent = text;
        
        let timeLeft = seconds;
        timer.textContent = timeLeft.toString().padStart(2, '0');

        const countdown = setInterval(() => {
            timeLeft--;
            timer.textContent = timeLeft.toString().padStart(2, '0');

            if (timeLeft <= 0) {
                clearInterval(countdown);
                callback();
            }
        }, 1000);
    };

    breathingCycle();
}

function stopBreathingExercise() {
    if (breathingInterval) {
        clearInterval(breathingInterval);
        breathingInterval = null;
    }

    const circle = document.getElementById('breathCircle');
    const instruction = document.getElementById('breathInstruction');
    const timer = document.getElementById('breathTimer');

    circle.className = 'breath-circle';
    instruction.textContent = 'Exercise Complete';
    timer.textContent = '00:00';

    document.getElementById('startBreathing').disabled = false;
    document.getElementById('stopBreathing').disabled = true;
}

// Dashboard
function loadDashboard() {
    // Get today's mood
    const today = new Date().toDateString();
    const moodTransaction = db.transaction([STORE_MOOD], 'readonly');
    const moodStore = moodTransaction.objectStore(STORE_MOOD);
    const moodIndex = moodStore.index('date');
    const moodRequest = moodIndex.openCursor(IDBKeyRange.lowerBound(new Date(today)), 'prev');

    moodRequest.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
            const moodEmojis = ['😢', '☹️', '😐', '😊', '🤗'];
            document.getElementById('todayMood').textContent = moodEmojis[cursor.value.mood - 1];
        } else {
            document.getElementById('todayMood').textContent = 'No entry';
        }
    };

    // Total entries
    const countMood = countEntries(STORE_MOOD);
    const countThoughts = countEntries(STORE_THOUGHTS);
    
    Promise.all([countMood, countThoughts]).then(([moodCount, thoughtCount]) => {
        document.getElementById('totalEntries').textContent = moodCount + thoughtCount;
    });

    // Streak (simplified)
    const streak = calculateStreak();
    document.getElementById('streak').textContent = `${streak} days`;

    // Recent activity
    loadRecentActivity();
}

function countEntries(storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.count();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function calculateStreak() {
    // Simplified streak calculation - in production, this would be more robust
    // For now, return 0 as placeholder
    return 0;
}

function loadRecentActivity() {
    const recentList = document.getElementById('recentList');
    recentList.innerHTML = '';

    // Get recent moods
    const moodTransaction = db.transaction([STORE_MOOD], 'readonly');
    const moodStore = moodTransaction.objectStore(STORE_MOOD);
    const moodIndex = moodStore.index('date');
    const moodRequest = moodIndex.openCursor(null, 'prev');

    let entries = [];
    let moodCount = 0;

    moodRequest.onsuccess = (event) => {
        const cursor = event.target.result;

        if (cursor && moodCount < 5) {
            entries.push({
                type: 'mood',
                date: cursor.value.date,
                mood: cursor.value.mood,
                notes: cursor.value.notes
            });
            moodCount++;
            cursor.continue();
        } else {
            // Get recent thoughts
            loadRecentThoughts(entries);
        }
    };

    moodRequest.onerror = (event) => {
        console.error('Error loading recent moods:', event.target.error);
        loadRecentThoughts(entries);
    };
}

function loadRecentThoughts(entries) {
    const thoughtTransaction = db.transaction([STORE_THOUGHTS], 'readonly');
    const thoughtStore = thoughtTransaction.objectStore(STORE_THOUGHTS);
    const thoughtIndex = thoughtStore.index('date');
    const thoughtRequest = thoughtIndex.openCursor(null, 'prev');

    let thoughtCount = 0;

    thoughtRequest.onsuccess = (event) => {
        const cursor = event.target.result;

        if (cursor && thoughtCount < 5) {
            entries.push({
                type: 'thought',
                date: cursor.value.date,
                trigger: cursor.value.trigger
            });
            thoughtCount++;
            cursor.continue();
        } else {
            // Sort by date and display
            displayRecentEntries(entries);
        }
    };

    thoughtRequest.onerror = (event) => {
        console.error('Error loading recent thoughts:', event.target.error);
        displayRecentEntries(entries);
    };
}

function displayRecentEntries(entries) {
    const recentList = document.getElementById('recentList');

    // Sort by date (most recent first)
    entries.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Take top 5
    const top5 = entries.slice(0, 5);

    if (top5.length === 0) {
        recentList.innerHTML = '<p class="no-data">No entries yet. Start tracking your mood or thoughts!</p>';
        return;
    }

    const moodEmojis = ['😢', '☹️', '😐', '😊', '🤗'];

    top5.forEach(entry => {
        const date = new Date(entry.date);
        const entryDiv = document.createElement('div');
        entryDiv.className = 'entry-item';

        if (entry.type === 'mood') {
            entryDiv.innerHTML = `
                <div class="emoji">${moodEmojis[entry.mood - 1]}</div>
                <div class="content">
                    <div class="date">${formatDate(date)} • Mood Entry</div>
                    ${entry.notes ? `<div class="notes">${escapeHtml(entry.notes.substring(0, 100))}${entry.notes.length > 100 ? '...' : ''}</div>` : ''}
                </div>
            `;
        } else {
            entryDiv.innerHTML = `
                <div class="emoji">🧠</div>
                <div class="content">
                    <div class="date">${formatDate(date)} • Thought Record</div>
                    <div class="notes">${escapeHtml(entry.trigger.substring(0, 100))}${entry.trigger.length > 100 ? '...' : ''}</div>
                </div>
            `;
        }

        recentList.appendChild(entryDiv);
    });
}

// Export Functions
async function exportToJSON() {
    const moods = await getAllEntries(STORE_MOOD);
    const thoughts = await getAllEntries(STORE_THOUGHTS);

    const data = {
        exportDate: new Date().toISOString(),
        moods: moods,
        thoughts: thoughts
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadFile(blob, `cbt-app-export-${new Date().toISOString().split('T')[0]}.json`);
}

async function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const moods = await getAllEntries(STORE_MOOD);
    const thoughts = await getAllEntries(STORE_THOUGHTS);

    // Title
    doc.setFontSize(24);
    doc.setTextColor(99, 102, 241);
    doc.text('CBT Therapy App Report', 20, 20);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);

    // Mood Entries
    doc.setFontSize(16);
    doc.text('Mood Entries', 20, 50);

    doc.setFontSize(10);
    const moodEmojis = ['😢', '☹️', '😐', '😊', '🤗'];
    let y = 60;

    if (moods.length === 0) {
        doc.text('No mood entries.', 20, y);
        y += 10;
    } else {
        moods.slice(0, 10).forEach((entry, index) => {
            if (y > 250) {
                doc.addPage();
                y = 20;
            }
            const date = new Date(entry.date);
            doc.text(`${index + 1}. ${moodEmojis[entry.mood - 1]} ${formatDate(date)}`, 20, y);
            y += 7;
            if (entry.notes) {
                doc.text(`   Notes: ${entry.notes.substring(0, 80)}${entry.notes.length > 80 ? '...' : ''}`, 20, y);
                y += 7;
            }
            y += 3;
        });
    }

    // Thought Records
    doc.addPage();
    doc.setFontSize(16);
    doc.text('Thought Records', 20, 20);

    doc.setFontSize(10);
    y = 30;

    if (thoughts.length === 0) {
        doc.text('No thought records.', 20, y);
    } else {
        thoughts.slice(0, 10).forEach((entry, index) => {
            if (y > 250) {
                doc.addPage();
                y = 20;
            }
            doc.text(`${index + 1}. ${new Date(entry.date).toLocaleDateString()}`, 20, y);
            y += 7;
            doc.text(`   Trigger: ${entry.trigger.substring(0, 60)}...`, 20, y);
            y += 7;
            doc.text(`   Reframed: ${entry.reframe.substring(0, 60)}...`, 20, y);
            y += 10;
        });
    }

    doc.save(`cbt-app-report-${new Date().toISOString().split('T')[0]}.pdf`);
}

async function exportProgressForTherapist() {
    const moods = await getAllEntries(STORE_MOOD);
    const thoughts = await getAllEntries(STORE_THOUGHTS);

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Professional header
    doc.setFontSize(18);
    doc.setTextColor(99, 102, 241);
    doc.text('CBT Therapy Progress Report', 20, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 20, 28);
    doc.text('Confidential - For Therapist Review Only', 20, 34);

    let y = 50;

    // Summary Statistics
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Summary Statistics', 20, y);
    y += 10;

    doc.setFontSize(10);
    
    const totalMoods = moods.length;
    const avgMood = totalMoods > 0 ? (moods.reduce((sum, m) => sum + m.mood, 0) / totalMoods).toFixed(1) : 'N/A';
    const totalThoughts = thoughts.length;

    doc.text(`• Total Mood Entries: ${totalMoods}`, 20, y);
    y += 7;
    doc.text(`• Average Mood: ${avgMood} / 5`, 20, y);
    y += 7;
    doc.text(`• Total Thought Records: ${totalThoughts}`, 20, y);
    y += 7;
    doc.text(`• Date Range: ${moods.length > 0 ? formatDate(new Date(moods[moods.length - 1].date)) + ' to ' + formatDate(new Date(moods[0].date)) : 'N/A'}`, 20, y);

    y += 20;

    // Mood Trends
    doc.setFontSize(14);
    doc.text('Mood Trends', 20, y);
    y += 10;

    doc.setFontSize(10);
    
    if (moods.length === 0) {
        doc.text('No mood data available.', 20, y);
        y += 10;
    } else {
        const moodCounts = [0, 0, 0, 0, 0];
        moods.forEach(m => moodCounts[m.mood - 1]++);
        const moodLabels = ['Very Bad', 'Bad', 'Okay', 'Good', 'Excellent'];
        const moodEmojis = ['😢', '☹️', '😐', '😊', '🤗'];

        moodCounts.forEach((count, i) => {
            if (count > 0) {
                doc.text(`${moodEmojis[i]} ${moodLabels[i]}: ${count} entries (${((count / totalMoods) * 100).toFixed(1)}%)`, 25, y);
                y += 7;
            }
        });
    }

    // Recent Thought Records
    if (thoughts.length > 0 && y < 150) {
        y += 10;
        doc.setFontSize(14);
        doc.text('Recent Thought Records', 20, y);
        y += 10;

        doc.setFontSize(9);
        thoughts.slice(0, 5).forEach((entry, index) => {
            if (y > 250) {
                doc.addPage();
                y = 20;
            }
            doc.text(`${index + 1}. Date: ${new Date(entry.date).toLocaleDateString()}`, 20, y);
            y += 7;
            doc.text(`   Trigger: ${entry.trigger.substring(0, 70)}...`, 20, y);
            y += 7;
            doc.text(`   Automatic Thought: ${entry.automatic.substring(0, 70)}...`, 20, y);
            y += 7;
            doc.text(`   Reframed Thought: ${entry.reframe.substring(0, 70)}...`, 20, y);
            y += 10;
        });
    }

    // Notes section
    doc.addPage();
    doc.setFontSize(14);
    doc.text('Therapist Notes', 20, 20);
    y += 10;

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(20, y, 190, y);
    y += 10;

    doc.setFontSize(10);
    doc.text('Add notes below:', 20, y);
    y += 10;

    for (let i = 0; i < 20; i++) {
        if (y > 270) {
            doc.addPage();
            y = 20;
        }
        doc.line(20, y, 190, y);
        y += 7;
    }

    doc.save(`cbt-therapist-report-${new Date().toISOString().split('T')[0]}.pdf`);
}

// Helper Functions
function getAllEntries(storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
