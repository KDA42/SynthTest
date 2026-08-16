// ---------- AUDIO ENGINE ----------
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Master gain
const masterGain = audioCtx.createGain();
masterGain.gain.value = 0.8;
masterGain.connect(audioCtx.destination);

// ---------- TRACK DEFINITIONS ----------
const TRACKS = [
    { name: 'Kick',  color: '#f44336' },
    { name: 'Snare', color: '#e91e63' },
    { name: 'HiHat', color: '#9c27b0' },
    { name: 'Clap',  color: '#3f51b5' },
    { name: 'Synth', color: '#2196f3' },
    { name: 'Bass',  color: '#009688' },
    { name: 'Pad',   color: '#4caf50' },
    { name: 'FX',    color: '#ff9800' }
];

const NUM_TRACKS = TRACKS.length;
const NUM_STEPS = 16;

// Pattern: 2D array [track][step] (boolean)
let pattern = Array.from({ length: NUM_TRACKS }, () => Array(NUM_STEPS).fill(false));

// ---------- DOM REFS ----------
const container = document.getElementById('sequencerContainer');
const playBtn = document.getElementById('playBtn');
const stopBtn = document.getElementById('stopBtn');
const bpmSlider = document.getElementById('bpmSlider');
const bpmDisplay = document.getElementById('bpmDisplay');
const volumeSlider = document.getElementById('volumeSlider');
const clearBtn = document.getElementById('clearBtn');
const randomBtn = document.getElementById('randomBtn');
const statusText = document.getElementById('statusText');
const statusIndicator = document.getElementById('statusIndicator');
const currentStepDisplay = document.getElementById('currentStepDisplay');
const trackCountDisplay = document.getElementById('trackCountDisplay');

trackCountDisplay.textContent = `${NUM_TRACKS} tracks`;

// ---------- STATE ----------
let isPlaying = false;
let currentStep = 0;
let bpm = 120;
let stepInterval = null;
let nextStepTime = 0;

// ---------- AUDIO SYNTHESIS FUNCTIONS ----------
function playSound(trackIndex, volume = 0.8) {
    const now = audioCtx.currentTime;
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(volume * masterGain.gain.value, now);
    gainNode.connect(masterGain);

    const osc = audioCtx.createOscillator();
    const noise = audioCtx.createBufferSource();
    const bufferSize = audioCtx.sampleRate * 0.05; // 50ms

    switch (trackIndex) {
        case 0: // Kick
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.connect(gainNode);
            osc.start(now);
            osc.stop(now + 0.1);
            break;
        case 1: // Snare
            // noise + tone
            const buf = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
            noise.buffer = buf;
            const ng = audioCtx.createGain();
            ng.gain.setValueAtTime(0.7 * volume, now);
            ng.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            noise.connect(ng);
            ng.connect(masterGain);
            noise.start(now);
            noise.stop(now + 0.1);
            // tone
            const osc2 = audioCtx.createOscillator();
            osc2.type = 'square';
            osc2.frequency.setValueAtTime(200, now);
            osc2.frequency.exponentialRampToValueAtTime(100, now + 0.05);
            const g2 = audioCtx.createGain();
            g2.gain.setValueAtTime(0.3 * volume, now);
            g2.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            osc2.connect(g2);
            g2.connect(masterGain);
            osc2.start(now);
            osc2.stop(now + 0.05);
            break;
        case 2: // HiHat
            const buf2 = audioCtx.createBuffer(1, bufferSize * 0.5, audioCtx.sampleRate);
            const d2 = buf2.getChannelData(0);
            for (let i = 0; i < d2.length; i++) d2[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d2.length * 0.1));
            noise.buffer = buf2;
            const ng2 = audioCtx.createGain();
            ng2.gain.setValueAtTime(0.4 * volume, now);
            ng2.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
            noise.connect(ng2);
            ng2.connect(masterGain);
            noise.start(now);
            noise.stop(now + 0.03);
            break;
        case 3: // Clap
            const buf3 = audioCtx.createBuffer(1, bufferSize * 0.8, audioCtx.sampleRate);
            const d3 = buf3.getChannelData(0);
            for (let i = 0; i < d3.length; i++) d3[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d3.length * 0.2));
            noise.buffer = buf3;
            const ng3 = audioCtx.createGain();
            ng3.gain.setValueAtTime(0.6 * volume, now);
            ng3.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            noise.connect(ng3);
            ng3.connect(masterGain);
            noise.start(now);
            noise.stop(now + 0.06);
            break;
        case 4: // Synth (melody)
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(440 + Math.random() * 200, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
            gainNode.gain.setValueAtTime(0.3 * volume, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.connect(gainNode);
            osc.start(now);
            osc.stop(now + 0.15);
            break;
        case 5: // Bass
            osc.type = 'square';
            osc.frequency.setValueAtTime(80, now);
            osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);
            gainNode.gain.setValueAtTime(0.5 * volume, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.connect(gainNode);
            osc.start(now);
            osc.stop(now + 0.15);
            break;
        case 6: // Pad
            osc.type = 'sine';
            osc.frequency.setValueAtTime(220 + Math.random() * 100, now);
            gainNode.gain.setValueAtTime(0.25 * volume, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.connect(gainNode);
            osc.start(now);
            osc.stop(now + 0.3);
            break;
        case 7: // FX
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08);
            gainNode.gain.setValueAtTime(0.2 * volume, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.connect(gainNode);
            osc.start(now);
            osc.stop(now + 0.08);
            break;
        default:
            break;
    }
}

// ---------- RENDER SEQUENCER GRID ----------
function renderGrid() {
    container.innerHTML = '';

    // Step numbers (top row)
    for (let step = 0; step < NUM_STEPS; step++) {
        const div = document.createElement('div');
        div.className = 'step-number';
        div.textContent = step + 1;
        div.style.gridColumn = step + 2;
        div.style.gridRow = 1;
        container.appendChild(div);
    }

    // Tracks and cells
    TRACKS.forEach((track, trackIdx) => {
        // Track header
        const header = document.createElement('div');
        header.className = 'track-header';
        header.textContent = track.name;
        header.style.color = track.color;
        header.style.gridRow = trackIdx + 2;
        header.style.gridColumn = 1;
        container.appendChild(header);

        // Cells
        for (let step = 0; step < NUM_STEPS; step++) {
            const cell = document.createElement('div');
            cell.className = `cell track-${trackIdx}`;
            cell.dataset.track = trackIdx;
            cell.dataset.step = step;
            cell.style.gridRow = trackIdx + 2;
            cell.style.gridColumn = step + 2;

            if (pattern[trackIdx][step]) {
                cell.classList.add('active');
            }

            cell.addEventListener('click', () => {
                toggleCell(trackIdx, step);
            });

            container.appendChild(cell);
        }
    });

    updateCurrentStepHighlight();
}

function toggleCell(track, step) {
    pattern[track][step] = !pattern[track][step];
    const cell = getCellElement(track, step);
    if (cell) {
        cell.classList.toggle('active');
    }
    // If playing and step is current, play sound immediately for feedback
    if (isPlaying && step === currentStep) {
        playSound(track, 0.6);
    }
}

function getCellElement(track, step) {
    return container.querySelector(`.cell.track-${track}[data-step="${step}"]`);
}

function updateCurrentStepHighlight() {
    // Remove current-step from all cells
    document.querySelectorAll('.cell.current-step').forEach(el => el.classList.remove('current-step'));
    // Add to current step for all tracks
    for (let t = 0; t < NUM_TRACKS; t++) {
        const cell = getCellElement(t, currentStep);
        if (cell) cell.classList.add('current-step');
    }
    currentStepDisplay.textContent = currentStep + 1;
}

// ---------- PLAYBACK ENGINE ----------
function playStep(step) {
    currentStep = step;
    updateCurrentStepHighlight();

    // Play active sounds for this step
    const volume = masterGain.gain.value;
    for (let t = 0; t < NUM_TRACKS; t++) {
        if (pattern[t][step]) {
            playSound(t, volume);
        }
    }
}

function startPlayback() {
    if (isPlaying) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    isPlaying = true;
    playBtn.textContent = '⏸';
    playBtn.classList.add('playing');
    statusText.textContent = 'Playing';
    statusIndicator.className = 'status-indicator playing';

    // Start from current step (or 0 if not set)
    if (currentStep >= NUM_STEPS) currentStep = 0;

    // Calculate interval in ms
    const intervalMs = (60000 / bpm) / 4; // 16th note

    // Schedule first step immediately
    playStep(currentStep);

    // Increment step for next
    let nextStep = (currentStep + 1) % NUM_STEPS;
    // Use setTimeout loop
    let timeoutId = setTimeout(function tick() {
        if (!isPlaying) return;
        playStep(nextStep);
        nextStep = (nextStep + 1) % NUM_STEPS;
        // Schedule next tick
        timeoutId = setTimeout(tick, intervalMs);
    }, intervalMs);

    // Store timeout ID to clear on stop
    window._playTimeout = timeoutId;
}

function stopPlayback() {
    if (!isPlaying) return;
    isPlaying = false;
    playBtn.textContent = '▶';
    playBtn.classList.remove('playing');
    statusText.textContent = 'Stopped';
    statusIndicator.className = 'status-indicator stopped';

    if (window._playTimeout) {
        clearTimeout(window._playTimeout);
        window._playTimeout = null;
    }

    // Reset step highlight to current (but keep step position)
    // We don't reset to 0, but keep current for visual
    updateCurrentStepHighlight();
}

function clearPattern() {
    if (isPlaying) stopPlayback();
    for (let t = 0; t < NUM_TRACKS; t++) {
        for (let s = 0; s < NUM_STEPS; s++) {
            pattern[t][s] = false;
        }
    }
    // Update UI
    document.querySelectorAll('.cell.active').forEach(cell => cell.classList.remove('active'));
    currentStep = 0;
    updateCurrentStepHighlight();
    statusText.textContent = 'Cleared';
}

function randomPattern() {
    if (isPlaying) stopPlayback();
    for (let t = 0; t < NUM_TRACKS; t++) {
        for (let s = 0; s < NUM_STEPS; s++) {
            pattern[t][s] = Math.random() < 0.3; // 30% chance
        }
    }
    // Re-render UI
    document.querySelectorAll('.cell').forEach(cell => {
        const t = parseInt(cell.dataset.track);
        const s = parseInt(cell.dataset.step);
        if (pattern[t][s]) cell.classList.add('active');
        else cell.classList.remove('active');
    });
    statusText.textContent = 'Random pattern generated';
}

// ---------- EVENT LISTENERS ----------
playBtn.addEventListener('click', () => {
    if (isPlaying) {
        stopPlayback();
    } else {
        startPlayback();
    }
});

stopBtn.addEventListener('click', () => {
    stopPlayback();
    currentStep = 0;
    updateCurrentStepHighlight();
    statusText.textContent = 'Stopped (reset)';
});

bpmSlider.addEventListener('input', (e) => {
    bpm = parseInt(e.target.value);
    bpmDisplay.textContent = bpm;
    // If playing, restart with new BPM
    if (isPlaying) {
        stopPlayback();
        startPlayback();
    }
});

volumeSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value) / 100;
    masterGain.gain.value = val;
});

clearBtn.addEventListener('click', clearPattern);
randomBtn.addEventListener('click', randomPattern);

// ---------- INIT ----------
renderGrid();
currentStep = 0;
updateCurrentStepHighlight();
statusText.textContent = 'Ready';
statusIndicator.className = 'status-indicator stopped';

// Handle window unload - stop audio
window.addEventListener('beforeunload', () => {
    if (isPlaying) stopPlayback();
    audioCtx.close();
});