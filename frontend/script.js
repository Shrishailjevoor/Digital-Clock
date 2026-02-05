/* ===== CHRONO NEXUS - Next-Gen Digital Clock ===== */
/* Advanced time visualization with energy theme and cinematic effects */

// DOM Elements
const hourTens = document.getElementById('hour-tens');
const hourOnes = document.getElementById('hour-ones');
const minuteTens = document.getElementById('minute-tens');
const minuteOnes = document.getElementById('minute-ones');
const secondTens = document.getElementById('second-tens');
const secondOnes = document.getElementById('second-ones');
const ampmElement = document.getElementById('ampm');
const dayNameElement = document.getElementById('day-name');
const dateElement = document.getElementById('date');
const energyLevelElement = document.getElementById('energy-level');
const liveSecondsElement = document.getElementById('live-seconds');
const timeZoneElement = document.getElementById('time-zone');

// Control buttons
const modeToggle = document.getElementById('mode-toggle');
const formatToggle = document.getElementById('format-toggle');
const pulseControl = document.getElementById('pulse-control');

// App state
const state = {
    is24HourFormat: false,
    isDarkMode: true,
    isPulseActive: true,
    lastSecond: -1,
    energyLevel: 100,
    timeZone: 'Local'
};

// Initialize timezone display
function detectTimeZone() {
    try {
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const parts = timeZone.split('/');
        state.timeZone = parts.length > 1 ? parts[1].replace(/_/g, ' ') : timeZone;
        timeZoneElement.textContent = state.timeZone;
    } catch (error) {
        console.warn('Could not detect timezone:', error);
        timeZoneElement.textContent = 'Local';
    }
}

// Format number to two digits
function formatTwoDigits(num) {
    return num < 10 ? `0${num}` : `${num}`;
}

// Get day name
function getDayName(dayIndex) {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    return days[dayIndex];
}

// Get month name
function getMonthName(monthIndex) {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return months[monthIndex];
}

// Update date display
function updateDate(now) {
    const dayName = getDayName(now.getDay());
    const month = getMonthName(now.getMonth());
    const date = now.getDate();
    const year = now.getFullYear();
    
    dayNameElement.textContent = dayName;
    dateElement.textContent = `${month} ${formatTwoDigits(date)}, ${year}`;
}

// Update energy visualization based on time
function updateEnergyVisualization(now) {
    const seconds = now.getSeconds();
    const minutes = now.getMinutes();
    const hours = now.getHours();
    
    // Calculate energy level based on time
    const energyFromSeconds = (seconds / 59) * 30;
    const energyFromMinutes = (minutes / 59) * 40;
    const energyFromHours = (hours / 23) * 30;
    
    state.energyLevel = Math.round(energyFromSeconds + energyFromMinutes + energyFromHours);
    energyLevelElement.textContent = `${state.energyLevel}%`;
    
    // Update live seconds counter
    liveSecondsElement.textContent = formatTwoDigits(seconds);
    
    // Update background color based on hour (subtle shift)
    if (state.isDarkMode) {
        const hue = (hours * 15) % 360;
        document.documentElement.style.setProperty('--primary-bg', `hsl(${hue}, 70%, 6%)`);
    } else {
        const hue = (hours * 15) % 360;
        document.documentElement.style.setProperty('--primary-bg', `hsl(${hue}, 30%, 95%)`);
    }
    
    // Update core pulse animation speed based on seconds
    const coreInner = document.querySelector('.core-inner');
    const pulseSpeed = 2 - (seconds / 59); // Speed varies from 1s to 2s
    coreInner.style.animationDuration = `${pulseSpeed}s`;
}

// Animate digit transition
function animateDigit(digitElement, newValue) {
    // Add active class for transition effect
    digitElement.classList.add('active');
    
    // Update digit value after a brief delay for smooth transition
    setTimeout(() => {
        digitElement.textContent = newValue;
        digitElement.classList.remove('active');
    }, 150);
}

// Update time display with smooth transitions
function updateTime(now) {
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();
    
    // Handle 12/24 hour format
    let displayHours = hours;
    let ampm = 'AM';
    
    if (!state.is24HourFormat) {
        ampm = hours >= 12 ? 'PM' : 'AM';
        displayHours = hours % 12;
        displayHours = displayHours === 0 ? 12 : displayHours;
    }
    
    // Format hours to two digits
    const hoursStr = formatTwoDigits(displayHours);
    const minutesStr = formatTwoDigits(minutes);
    const secondsStr = formatTwoDigits(seconds);
    
    // Update hour digits with animation if changed
    if (hourTens.textContent !== hoursStr[0]) {
        animateDigit(hourTens, hoursStr[0]);
    }
    if (hourOnes.textContent !== hoursStr[1]) {
        animateDigit(hourOnes, hoursStr[1]);
    }
    
    // Update minute digits with animation if changed
    if (minuteTens.textContent !== minutesStr[0]) {
        animateDigit(minuteTens, minutesStr[0]);
    }
    if (minuteOnes.textContent !== minutesStr[1]) {
        animateDigit(minuteOnes, minutesStr[1]);
    }
    
    // Always update second digits (they change every second)
    animateDigit(secondTens, secondsStr[0]);
    animateDigit(secondOnes, secondsStr[1]);
    
    // Update AM/PM indicator
    if (!state.is24HourFormat) {
        ampmElement.textContent = ampm;
        ampmElement.style.display = 'block';
    } else {
        ampmElement.style.display = 'none';
    }
    
    // Trigger energy ripple animation on second change
    if (seconds !== state.lastSecond) {
        if (state.isPulseActive) {
            const ripple = document.querySelector('.energy-ripple');
            ripple.style.animation = 'none';
            void ripple.offsetWidth; // Trigger reflow
            ripple.style.animation = 'rippleEffect 4s linear infinite';
        }
        state.lastSecond = seconds;
    }
    
    // Update date and energy visualization
    updateDate(now);
    updateEnergyVisualization(now);
}

// Toggle between 12/24 hour format
function toggleTimeFormat() {
    state.is24HourFormat = !state.is24HourFormat;
    formatToggle.classList.toggle('active', state.is24HourFormat);
    
    // Update current time immediately
    const now = new Date();
    updateTime(now);
}

// Toggle dark/light mode
function toggleColorMode() {
    state.isDarkMode = !state.isDarkMode;
    
    if (state.isDarkMode) {
        document.documentElement.classList.add('dark-mode');
        document.documentElement.classList.remove('light-mode');
    } else {
        document.documentElement.classList.add('light-mode');
        document.documentElement.classList.remove('dark-mode');
    }
    
    // Update energy visualization for new color mode
    const now = new Date();
    updateEnergyVisualization(now);
}

// Toggle energy pulse animation
function togglePulseAnimation() {
    state.isPulseActive = !state.isPulseActive;
    pulseControl.classList.toggle('active', state.isPulseActive);
    
    const coreInner = document.querySelector('.core-inner');
    const coreGlow = document.querySelector('.core-glow');
    const energyRipple = document.querySelector('.energy-ripple');
    
    if (state.isPulseActive) {
        coreInner.style.animationPlayState = 'running';
        coreGlow.style.animationPlayState = 'running';
        energyRipple.style.animationPlayState = 'running';
    } else {
        coreInner.style.animationPlayState = 'paused';
        coreGlow.style.animationPlayState = 'paused';
        energyRipple.style.animationPlayState = 'paused';
    }
}

// High-performance time updating with requestAnimationFrame
let lastUpdateTime = 0;
function updateClock(timestamp) {
    // Limit updates to approximately once per second for efficiency
    if (timestamp - lastUpdateTime >= 1000) {
        const now = new Date();
        updateTime(now);
        lastUpdateTime = timestamp;
    }
    
    // Continue the animation loop
    requestAnimationFrame(updateClock);
}

// Initialize the application
function init() {
    // Set up event listeners
    modeToggle.addEventListener('click', toggleColorMode);
    formatToggle.addEventListener('click', toggleTimeFormat);
    pulseControl.addEventListener('click', togglePulseAnimation);
    
    // Initialize timezone
    detectTimeZone();
    
    // Set initial time
    const now = new Date();
    updateTime(now);
    
    // Start the animation loop
    requestAnimationFrame(updateClock);
    
    // Add keyboard shortcuts for accessibility
    document.addEventListener('keydown', (e) => {
        // Toggle dark/light mode with 'd' key
        if (e.key === 'd' || e.key === 'D') {
            toggleColorMode();
        }
        // Toggle time format with 'f' key
        if (e.key === 'f' || e.key === 'F') {
            toggleTimeFormat();
        }
        // Toggle pulse animation with 'p' key
        if (e.key === 'p' || e.key === 'P') {
            togglePulseAnimation();
        }
    });
    
    // Log initialization
    console.log('Chrono Nexus initialized - Next-gen time visualization active');
    console.log('Controls: D - Toggle theme, F - Toggle format, P - Toggle pulse');
}

// Initialize the app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);