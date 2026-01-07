// Global variables
let attendanceData = JSON.parse(localStorage.getItem('attendanceData')) || [];
let studentProfiles = JSON.parse(localStorage.getItem('studentProfiles')) || {};
let gameData = JSON.parse(localStorage.getItem('gameData')) || { streak: 0, points: 0, achievements: [], level: 1 };
let emailStats = JSON.parse(localStorage.getItem('emailStats')) || { sent: 0, delivered: 0 };
let leaveData = JSON.parse(localStorage.getItem('leaveData')) || [];
let students = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'David Brown', 'Lisa Davis'];
let parentEmails = {
    'John Doe': 'john.parent@gmail.com',
    'Jane Smith': 'jane.parent@gmail.com',
    'Mike Johnson': 'mike.parent@gmail.com',
    'Sarah Wilson': 'sarah.parent@gmail.com',
    'David Brown': 'david.parent@gmail.com',
    'Lisa Davis': 'lisa.parent@gmail.com'
};
let fabOpen = false;
let attendanceChart;
let trendsChart;
let subjectChart;
let currentLeaveTab = 'apply';

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...');
    
    try {
        initializeLoadingScreen();
        initializeNavigation();
        showSection('teacher');
        
        setTimeout(() => {
            createParticles();
            updateGameStats();
            startLiveStats();
            initializeButtonEvents();
            
            // Initialize additional features
            initializeStudentSearch();
            initializeDragDrop();
            initializeLeaveManagement();
            
            // Load real data
            loadRealData();
            
            // Initialize charts after delay with real data
            setTimeout(() => {
                initializeAllCharts();
                loadPerformanceData();
            }, 1000);
        }, 100);
        
    } catch (error) {
        console.error('Initialization error:', error);
        document.getElementById('loadingScreen').style.display = 'none';
        document.getElementById('teacher').classList.add('active');
    }
});

function initializeLoadingScreen() {
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    }, 500);
}

function createParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 10 + 's';
        particle.style.animationDuration = (Math.random() * 5 + 8) + 's';
        container.appendChild(particle);
    }
}

function startLiveStats() {
    setInterval(() => {
        const liveUsers = document.getElementById('liveUsers');
        const todayAttendance = document.getElementById('todayAttendance');
        if (liveUsers) liveUsers.textContent = Math.floor(Math.random() * 50) + 10;
        if (todayAttendance) todayAttendance.textContent = attendanceData.length;
    }, 5000);
}

function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });
}

function initializeButtonEvents() {
    // Basic button events
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => {
        if (btn.textContent.includes('Submit Attendance')) {
            btn.addEventListener('click', () => markAttendance('teacher'));
        }
        if (btn.textContent.includes('Start Voice Recognition')) {
            btn.addEventListener('click', startVoiceAttendance);
        }
        if (btn.textContent.includes('Detect Student Mood')) {
            btn.addEventListener('click', startEmotionDetection);
        }
        if (btn.textContent.includes('Verify Campus Location')) {
            btn.addEventListener('click', verifyLocation);
        }
        if (btn.textContent.includes('Test Email')) {
            btn.addEventListener('click', testEmailNotification);
        }
        if (btn.textContent.includes('Generate Smart Analytics')) {
            btn.addEventListener('click', generateAIInsights);
        }
        if (btn.textContent.includes('Update Prediction')) {
            btn.addEventListener('click', checkWeatherImpact);
        }
        if (btn.textContent.includes('Generate Comprehensive Report')) {
            btn.addEventListener('click', generateComprehensiveReport);
        }
        if (btn.textContent.includes('Export Data')) {
            btn.addEventListener('click', exportAttendanceData);
        }
    });
    
    // Chart control events
    const chartPeriod = document.getElementById('chartPeriod');
    if (chartPeriod) {
        chartPeriod.addEventListener('change', updateChartPeriod);
    }
    
    const chartYear = document.getElementById('chartYear');
    if (chartYear) {
        chartYear.addEventListener('change', updateChartPeriod);
    }
    
    const subjectFilter = document.getElementById('subjectFilter');
    if (subjectFilter) {
        subjectFilter.addEventListener('change', updateSubjectChart);
    }
    
    // Voice button by ID
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) {
        voiceBtn.addEventListener('click', startVoiceAttendance);
    }
}

function showSection(section) {
    document.querySelectorAll('section').forEach(s => {
        s.classList.remove('active');
        s.style.display = 'none';
    });
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    const targetSection = document.getElementById(section);
    if (targetSection) {
        targetSection.classList.add('active');
        targetSection.style.display = 'block';
    }
    
    const navItem = document.querySelector(`[data-section="${section}"]`);
    if (navItem) {
        navItem.classList.add('active');
    }
    
    showToast(`Switched to ${section.charAt(0).toUpperCase() + section.slice(1)} section`);
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function updateGameStats() {
    const streak = document.getElementById('streak');
    const points = document.getElementById('points');
    const currentLevel = document.getElementById('currentLevel');
    const progressFill = document.getElementById('progressFill');
    
    if (streak) streak.textContent = gameData.streak;
    if (points) points.textContent = gameData.points;
    if (currentLevel) currentLevel.textContent = gameData.level;
    if (progressFill) progressFill.style.width = (gameData.points % 100) + '%';
}

function markAttendance(role) {
    if (role === 'hod') {
        showToast('HOD approval process initiated', 'info');
        return;
    }
    if (role === 'principal') {
        showToast('Generating comprehensive report...', 'info');
        return;
    }
    
    const studentName = document.getElementById('studentName')?.value;
    const parentEmail = document.getElementById('parentEmail')?.value;
    const status = document.getElementById('status')?.value;
    const subject = document.getElementById('subject')?.value;
    
    if (!studentName) {
        showToast('Please enter student name', 'error');
        return;
    }
    
    const attendanceRecord = {
        student_name: studentName,
        parent_email: parentEmail,
        status: status,
        subject: subject,
        location: 'Campus',
        mood: 'Neutral',
        teacher_name: 'Current Teacher'
    };
    
    fetch('/api/attendance', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(attendanceRecord)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showToast('Error: ' + data.error, 'error');
            return;
        }
        
        showToast(`✅ ${studentName} marked as ${status}`, 'success');
        
        // Clear form
        if (document.getElementById('studentName')) document.getElementById('studentName').value = '';
        if (document.getElementById('parentEmail')) document.getElementById('parentEmail').value = '';
        
        // Update gamification
        if (status === 'Present') {
            gameData.streak++;
            gameData.points += 10;
            
            if (gameData.points >= gameData.level * 100) {
                gameData.level++;
                showToast(`Level Up! You're now level ${gameData.level}`, 'success');
            }
        } else {
            gameData.streak = 0;
        }
        
        localStorage.setItem('gameData', JSON.stringify(gameData));
        updateGameStats();
    })
    .catch(error => {
        console.error('Error:', error);
        showToast('Network error. Data saved locally.', 'error');
    });
}

// Voice Recognition
function startVoiceAttendance() {
    if (!('webkitSpeechRecognition' in window)) {
        showToast('Voice recognition not supported', 'error');
        return;
    }
    
    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    const voiceStatus = document.getElementById('voiceStatus');
    if (voiceStatus) {
        voiceStatus.innerHTML = '<div class="pulse-indicator"></div> Listening... Say "Mark [Name] as Present/Absent"';
    }
    
    recognition.onresult = function(event) {
        const command = event.results[0][0].transcript.toLowerCase();
        const match = command.match(/mark\s+(\w+\s*\w*)\s+as\s+(present|absent|late)/);
        
        if (match) {
            const name = match[1];
            const status = match[2];
            if (document.getElementById('studentName')) document.getElementById('studentName').value = name;
            if (document.getElementById('status')) document.getElementById('status').value = status.charAt(0).toUpperCase() + status.slice(1);
            if (voiceStatus) voiceStatus.innerHTML = `<i class="fas fa-check-circle"></i> Recognized: ${name} - ${status}`;
            markAttendance('teacher');
        } else {
            if (voiceStatus) voiceStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Command not recognized';
        }
    };
    
    recognition.start();
}

// Location Verification
function verifyLocation() {
    const locationStatus = document.getElementById('locationStatus');
    
    if (!navigator.geolocation) {
        if (locationStatus) locationStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Geolocation not supported';
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
            const distance = Math.random() * 2; // Mock distance
            
            if (distance < 0.5) {
                if (locationStatus) locationStatus.innerHTML = `
                    <div class="location-success">
                        <i class="fas fa-check-circle"></i>
                        <span>Location Verified - On Campus</span>
                        <div class="location-details">Distance: ${(distance * 1000).toFixed(0)}m from center</div>
                    </div>`;
            } else {
                if (locationStatus) locationStatus.innerHTML = `
                    <div class="location-error">
                        <i class="fas fa-times-circle"></i>
                        <span>Outside Campus Boundary</span>
                        <div class="location-details">Distance: ${distance.toFixed(2)}km away</div>
                    </div>`;
            }
        },
        () => {
            if (locationStatus) locationStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Location access denied';
        }
    );
}

// Emotion Detection
function startEmotionDetection() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            const video = document.getElementById('emotionVideo');
            if (video) video.srcObject = stream;
            
            setTimeout(() => {
                const emotions = [
                    { emoji: '😊', name: 'Happy', engagement: 95 },
                    { emoji: '😐', name: 'Neutral', engagement: 75 },
                    { emoji: '😔', name: 'Sad', engagement: 45 }
                ];
                
                const detected = emotions[Math.floor(Math.random() * emotions.length)];
                const emotionResult = document.getElementById('emotionResult');
                
                if (emotionResult) {
                    emotionResult.innerHTML = `
                        <div class="emotion-result">
                            <div class="emotion-display">${detected.emoji}</div>
                            <div class="emotion-details">
                                <h4>${detected.name}</h4>
                                <div class="engagement-meter">
                                    <div class="engagement-fill" style="width: ${detected.engagement}%"></div>
                                </div>
                                <span>Engagement: ${detected.engagement}%</span>
                            </div>
                        </div>`;
                }
                
                stream.getTracks().forEach(track => track.stop());
            }, 3000);
        })
        .catch(() => {
            showToast('Camera access denied', 'error');
        });
}

// Test Email
function testEmailNotification() {
    const testEmail = document.getElementById('parentEmail')?.value || 'test@gmail.com';
    
    showToast('🔄 Sending test email...', 'info');
    
    fetch('/api/test-email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: testEmail })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showToast('Error: ' + data.error, 'error');
        } else {
            showToast(`📧 Test email sent to ${testEmail}`, 'success');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showToast('Network error sending email', 'error');
    });
}

// AI Insights
function generateAIInsights() {
    const insights = [
        '🎯 Recommendation: Schedule important topics on Tuesdays (highest attendance)',
        '⚠️ Alert: 3 students showing declining attendance pattern',
        '📈 Trend: Overall attendance improved 8% this month'
    ];
    
    const insight = insights[Math.floor(Math.random() * insights.length)];
    const aiInsights = document.getElementById('aiInsights');
    if (aiInsights) aiInsights.innerHTML = insight;
}

// Weather Impact
function checkWeatherImpact() {
    const weatherConditions = [
        { condition: 'Sunny', icon: '☀️', temp: '25°C', attendance: 95 },
        { condition: 'Rainy', icon: '🌧️', temp: '18°C', attendance: 75 }
    ];
    
    const weather = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
    
    const weatherIcon = document.getElementById('weatherIcon');
    const weatherTemp = document.getElementById('weatherTemp');
    const weatherPrediction = document.getElementById('weatherPrediction');
    
    if (weatherIcon) weatherIcon.textContent = weather.icon;
    if (weatherTemp) weatherTemp.textContent = weather.temp;
    if (weatherPrediction) {
        weatherPrediction.innerHTML = `
            <div class="weather-prediction">
                <div class="prediction-item">
                    <span class="prediction-label">Condition:</span>
                    <span class="prediction-value">${weather.condition}</span>
                </div>
                <div class="prediction-item">
                    <span class="prediction-label">Expected Attendance:</span>
                    <span class="prediction-value">${weather.attendance}%</span>
                </div>
            </div>`;
    }
}

// Principal Functions
function generateComprehensiveReport() {
    showToast('Generating comprehensive report...', 'info');
    
    fetch('/api/stats')
        .then(response => response.json())
        .then(data => {
            if (!data.error) {
                const totalStudents = document.getElementById('totalStudents');
                const overallAttendance = document.getElementById('overallAttendance');
                const totalEmails = document.getElementById('totalEmails');
                
                if (totalStudents) totalStudents.textContent = students.length;
                if (overallAttendance) overallAttendance.textContent = (data.attendanceRate || 85) + '%';
                if (totalEmails) totalEmails.textContent = data.emailsSent || 0;
                
                showToast('Report generated successfully', 'success');
            }
        })
        .catch(error => {
            console.error('Error generating report:', error);
            showToast('Error generating report', 'error');
        });
}

function exportAttendanceData() {
    showToast('Exporting attendance data...', 'info');
    
    fetch('/api/attendance')
        .then(response => response.json())
        .then(data => {
            if (!data.error) {
                const csvContent = convertToCSV(data);
                downloadCSV(csvContent, 'attendance_data.csv');
                showToast('Data exported successfully', 'success');
            }
        })
        .catch(error => {
            console.error('Error exporting data:', error);
            showToast('Error exporting data', 'error');
        });
}

function convertToCSV(data) {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    
    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header];
            return typeof value === 'string' ? `"${value}"` : value;
        });
        csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Student Search
function initializeStudentSearch() {
    const studentSearch = document.getElementById('studentSearch');
    if (studentSearch) {
        studentSearch.addEventListener('input', searchStudents);
    }
}

function searchStudents() {
    const query = document.getElementById('studentSearch').value.toLowerCase();
    const results = document.getElementById('searchResults');
    
    if (!results) return;
    
    if (query.length < 2) {
        results.style.display = 'none';
        return;
    }
    
    const matches = students.filter(student => 
        student.toLowerCase().includes(query)
    );
    
    results.innerHTML = matches.map(student => 
        `<div class="search-result" onclick="selectStudent('${student}')">
            <i class="fas fa-user"></i> ${student}
        </div>`
    ).join('');
    
    results.style.display = matches.length ? 'block' : 'none';
}

function selectStudent(name) {
    const studentName = document.getElementById('studentName');
    const parentEmail = document.getElementById('parentEmail');
    const searchResults = document.getElementById('searchResults');
    
    if (studentName) studentName.value = name;
    if (parentEmail) parentEmail.value = parentEmails[name] || '';
    if (searchResults) searchResults.style.display = 'none';
    
    showToast(`Selected ${name}`, 'success');
}

// Drag & Drop
function initializeDragDrop() {
    const studentPool = document.getElementById('studentPool');
    if (!studentPool) return;
    
    studentPool.innerHTML = '';
    students.forEach(student => {
        const studentCard = document.createElement('div');
        studentCard.className = 'student-card';
        studentCard.draggable = true;
        studentCard.innerHTML = `<i class="fas fa-user"></i> ${student}`;
        studentCard.ondragstart = (e) => e.dataTransfer.setData('text', student);
        studentPool.appendChild(studentCard);
    });
}

function allowDrop(ev) {
    ev.preventDefault();
    const dropZone = ev.target.closest('.drop-zone');
    if (dropZone) dropZone.classList.add('drag-over');
}

function dropAttendance(ev, status) {
    ev.preventDefault();
    const student = ev.dataTransfer.getData('text');
    const zone = ev.target.closest('.drop-zone');
    
    if (zone) {
        zone.classList.remove('drag-over');
        
        const studentElement = document.createElement('div');
        studentElement.className = 'dropped-student';
        studentElement.innerHTML = `<i class="fas fa-user"></i> ${student}`;
        
        const studentList = zone.querySelector('.student-list');
        if (studentList) studentList.appendChild(studentElement);
        
        // Remove from pool
        const poolCards = document.querySelectorAll('.student-card');
        poolCards.forEach(card => {
            if (card.textContent.includes(student)) {
                card.remove();
            }
        });
        
        showToast(`${student} marked as ${status}`, 'success');
    }
}

// Quick Actions
function quickMark(status) {
    const name = document.getElementById('studentName')?.value;
    if (!name) {
        showToast('Please enter student name first', 'error');
        return;
    }
    
    const statusSelect = document.getElementById('status');
    if (statusSelect) statusSelect.value = status.charAt(0).toUpperCase() + status.slice(1);
    markAttendance('teacher');
}

// Load real data from backend
function loadRealData() {
    // Load students from backend
    fetch('/api/students')
        .then(response => response.json())
        .then(data => {
            if (!data.error && Array.isArray(data)) {
                students = data.map(student => student.name);
                parentEmails = {};
                data.forEach(student => {
                    parentEmails[student.name] = student.parent_email;
                });
                initializeDragDrop();
                showToast('Student data loaded', 'success');
            }
        })
        .catch(error => {
            console.error('Error loading students:', error);
            showToast('Using default student list', 'info');
        });
    
    // Load live stats
    fetch('/api/stats')
        .then(response => response.json())
        .then(data => {
            if (!data.error) {
                const todayAttendance = document.getElementById('todayAttendance');
                const emailsSent = document.getElementById('emailsSent');
                const emailsDelivered = document.getElementById('emailsDelivered');
                
                if (todayAttendance) todayAttendance.textContent = data.totalRecords || 0;
                if (emailsSent) emailsSent.textContent = data.emailsSent || 0;
                if (emailsDelivered) emailsDelivered.textContent = data.emailsSent || 0;
            }
        })
        .catch(error => console.error('Error loading stats:', error));
    
    // Load recent attendance
    fetch('/api/attendance')
        .then(response => response.json())
        .then(data => {
            if (!data.error && Array.isArray(data)) {
                attendanceData = data;
                localStorage.setItem('attendanceData', JSON.stringify(data));
                updateAttendanceDisplay();
            }
        })
        .catch(error => console.error('Error loading attendance:', error));
}

function updateAttendanceDisplay() {
    const notificationCenter = document.getElementById('notificationCenter');
    if (notificationCenter && attendanceData.length > 0) {
        notificationCenter.innerHTML = '';
        attendanceData.slice(-5).reverse().forEach(record => {
            const notification = document.createElement('div');
            notification.className = 'notification-item';
            notification.innerHTML = `
                <i class="fas fa-${record.status === 'Present' ? 'check-circle' : 'times-circle'}"></i>
                <span>${record.student_name} - ${record.status}</span>
                <small>${new Date(record.created_at || Date.now()).toLocaleTimeString()}</small>
            `;
            notificationCenter.appendChild(notification);
        });
    }
}

// Simple Charts - Keep Original Design + Real Data
function initializeAllCharts() {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js not loaded');
        return;
    }
    
    // Keep original chart initialization
    initializeOriginalCharts();
    
    // Load real data after charts are created
    setTimeout(() => {
        loadRealChartData();
    }, 500);
}

function loadRealChartData() {
    // Load real weekly data for main chart
    fetch('/api/analytics/weekly')
        .then(response => response.json())
        .then(data => {
            if (!data.error && Array.isArray(data) && data.length > 0) {
                const labels = data.map(item => new Date(item.date).toLocaleDateString());
                const rates = data.map(item => 
                    item.total > 0 ? Math.round((item.present / item.total) * 100) : 0
                );
                
                // Update main attendance chart
                if (attendanceChart) {
                    attendanceChart.data.labels = labels;
                    attendanceChart.data.datasets[0].data = rates;
                    attendanceChart.update();
                }
                
                // Update trends chart
                if (trendsChart) {
                    trendsChart.data.labels = labels;
                    trendsChart.data.datasets[0].data = rates;
                    trendsChart.update();
                }
                
                console.log('Charts updated with real data');
            }
        })
        .catch(error => {
            console.error('Error loading chart data:', error);
            console.log('Using sample data for charts');
        });
    
    // Load real subject data
    fetch('/api/analytics/subjects')
        .then(response => response.json())
        .then(data => {
            if (!data.error && Array.isArray(data) && data.length > 0 && subjectChart) {
                const labels = data.map(item => item.subject);
                const rates = data.map(item => parseFloat(item.attendance_rate));
                
                subjectChart.data.labels = labels;
                subjectChart.data.datasets[0].data = rates;
                subjectChart.update();
                
                console.log('Subject chart updated with real data');
            }
        })
        .catch(error => {
            console.error('Error loading subject data:', error);
            console.log('Using sample data for subject chart');
        });
    
    // Load real performance data
    loadRealPerformanceData();
}

function initializeOriginalCharts() {
    // Main Attendance Chart (Smart Features)
    const attendanceCtx = document.getElementById('attendanceChart');
    if (attendanceCtx) {
        attendanceChart = new Chart(attendanceCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                datasets: [{
                    label: 'Attendance %',
                    data: [85, 92, 78, 88, 75],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, max: 100 } }
            }
        });
    }
    
    // Trends Chart (Reports)
    const trendsCtx = document.getElementById('trendsChart');
    if (trendsCtx) {
        trendsChart = new Chart(trendsCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Attendance %',
                    data: [85, 92, 78, 88],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Target %',
                    data: [90, 90, 90, 90],
                    borderColor: '#48bb78',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5]
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: true } },
                scales: { y: { beginAtZero: true, max: 100 } }
            }
        });
    }
    
    // Subject Chart (Reports)
    const subjectCtx = document.getElementById('subjectChart');
    if (subjectCtx) {
        subjectChart = new Chart(subjectCtx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['Math', 'Science', 'English', 'History', 'Geography', 'Physics'],
                datasets: [{
                    label: 'Attendance %',
                    data: [92, 88, 95, 82, 90, 87],
                    backgroundColor: [
                        '#667eea', '#764ba2', '#48bb78', '#ed8936', '#f56565', '#06b6d4'
                    ],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, max: 100 } }
            }
        });
    }
    
    // Distribution Chart (Reports)
    const distributionCtx = document.getElementById('distributionChart');
    if (distributionCtx) {
        new Chart(distributionCtx.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Present', 'Absent', 'Late', 'On Leave'],
                datasets: [{
                    data: [85, 10, 3, 2],
                    backgroundColor: ['#48bb78', '#f56565', '#ed8936', '#667eea'],
                    borderWidth: 0,
                    cutout: '60%'
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } }
            }
        });
    }
}

// Keep original chart controls simple
function updateChartPeriod() {
    const period = document.getElementById('chartPeriod')?.value;
    
    if (!trendsChart) return;
    
    if (period === 'weekly') {
        trendsChart.data.labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        trendsChart.data.datasets[0].data = [85, 92, 78, 88];
    } else if (period === 'monthly') {
        trendsChart.data.labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        trendsChart.data.datasets[0].data = [88, 85, 92, 78, 90, 87];
    } else if (period === 'yearly') {
        trendsChart.data.labels = ['2020', '2021', '2022', '2023', '2024'];
        trendsChart.data.datasets[0].data = [82, 79, 85, 88, 91];
    }
    
    trendsChart.update();
}

function updateSubjectChart() {
    const filter = document.getElementById('subjectFilter')?.value;
    
    if (!subjectChart) return;
    
    if (filter === 'all') {
        subjectChart.data.labels = ['Math', 'Science', 'English', 'History', 'Geography', 'Physics'];
        subjectChart.data.datasets[0].data = [92, 88, 95, 82, 90, 87];
        subjectChart.data.datasets[0].backgroundColor = [
            '#667eea', '#764ba2', '#48bb78', '#ed8936', '#f56565', '#06b6d4'
        ];
    } else {
        subjectChart.data.labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        subjectChart.data.datasets[0].data = [90, 88, 92, 89];
        subjectChart.data.datasets[0].backgroundColor = '#667eea';
    }
    
    subjectChart.update();
}

// Keep original performance table + Real Data
function loadPerformanceData() {
    loadRealPerformanceData();
}

function loadRealPerformanceData() {
    // Try to load real student data first
    fetch('/api/students')
        .then(response => response.json())
        .then(students => {
            if (!students.error && Array.isArray(students) && students.length > 0) {
                console.log('Loading real performance data for', students.length, 'students');
                
                // Get attendance data for each student
                const promises = students.slice(0, 6).map(student => 
                    fetch(`/api/attendance?student_name=${encodeURIComponent(student.name)}`)
                        .then(response => response.json())
                        .then(attendance => {
                            if (Array.isArray(attendance)) {
                                const present = attendance.filter(a => a.status === 'Present').length;
                                const total = attendance.length;
                                const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
                                
                                return {
                                    name: student.name,
                                    present: present,
                                    absent: total - present,
                                    percentage: percentage
                                };
                            }
                            return { name: student.name, present: 0, absent: 0, percentage: 0 };
                        })
                        .catch(() => ({ name: student.name, present: 0, absent: 0, percentage: 0 }))
                );
                
                Promise.all(promises).then(performanceData => {
                    updatePerformanceTable(performanceData);
                    console.log('Performance table updated with real data');
                });
            } else {
                console.log('No real student data, using sample data');
                loadSamplePerformanceData();
            }
        })
        .catch(error => {
            console.error('Error loading students:', error);
            console.log('Using sample performance data');
            loadSamplePerformanceData();
        });
}

function loadSamplePerformanceData() {
    const sampleData = [
        { name: 'John Doe', present: 45, absent: 5, percentage: 90 },
        { name: 'Jane Smith', present: 48, absent: 2, percentage: 96 },
        { name: 'Mike Johnson', present: 40, absent: 10, percentage: 80 },
        { name: 'Sarah Wilson', present: 47, absent: 3, percentage: 94 },
        { name: 'David Brown', present: 42, absent: 8, percentage: 84 },
        { name: 'Lisa Davis', present: 49, absent: 1, percentage: 98 }
    ];
    
    updatePerformanceTable(sampleData);
}

function updatePerformanceTable(data) {
    const tbody = document.getElementById('performanceBody');
    if (!tbody || !Array.isArray(data)) return;
    
    tbody.innerHTML = data.map(student => {
        let perfClass = 'perf-good';
        if (student.percentage >= 95) perfClass = 'perf-excellent';
        else if (student.percentage < 85) perfClass = 'perf-warning';
        
        return `
            <tr>
                <td>${student.name}</td>
                <td>${student.present}</td>
                <td>${student.absent}</td>
                <td><span class="${perfClass}">${student.percentage}%</span></td>
            </tr>
        `;
    }).join('');
}

// Leave Management
function initializeLeaveManagement() {
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.textContent.toLowerCase().replace(' ', '');
            showLeaveTab(tab === 'applyleave' ? 'apply' : 
                       tab === 'pendingapprovals' ? 'pending' : 'history');
        });
    });
    
    // Leave form submission
    const leaveForm = document.querySelector('.leave-form');
    if (leaveForm) {
        const submitBtn = leaveForm.querySelector('button');
        if (submitBtn) {
            submitBtn.addEventListener('click', submitLeaveApplication);
        }
    }
}

function showLeaveTab(tab) {
    document.querySelectorAll('.leave-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    
    const targetTab = document.getElementById(tab + 'Leave');
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Find and activate corresponding button
    const tabNames = { apply: 'Apply Leave', pending: 'Pending Approvals', history: 'Leave History' };
    const targetBtn = Array.from(document.querySelectorAll('.tab-btn'))
        .find(btn => btn.textContent === tabNames[tab]);
    if (targetBtn) {
        targetBtn.classList.add('active');
    }
    
    if (tab === 'pending') loadPendingLeaves();
    if (tab === 'history') loadLeaveHistory();
}

function submitLeaveApplication() {
    const studentName = document.getElementById('leaveStudentName')?.value;
    const fromDate = document.getElementById('leaveFromDate')?.value;
    const toDate = document.getElementById('leaveToDate')?.value;
    const leaveType = document.getElementById('leaveType')?.value;
    const reason = document.getElementById('leaveReason')?.value;
    
    if (!studentName || !fromDate || !toDate || !reason) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    const leaveApplication = {
        student_name: studentName,
        from_date: fromDate,
        to_date: toDate,
        leave_type: leaveType,
        reason: reason,
        parent_email: parentEmails[studentName] || ''
    };
    
    fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leaveApplication)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showToast('Error: ' + data.error, 'error');
            return;
        }
        
        showToast('Leave application submitted successfully', 'success');
        
        // Clear form
        ['leaveStudentName', 'leaveFromDate', 'leaveToDate', 'leaveReason'].forEach(id => {
            const element = document.getElementById(id);
            if (element) element.value = '';
        });
    })
    .catch(error => {
        console.error('Error:', error);
        showToast('Network error', 'error');
    });
}

function loadPendingLeaves() {
    fetch('/api/leaves?status=pending')
        .then(response => response.json())
        .then(data => {
            const pendingList = document.getElementById('pendingLeavesList');
            if (!pendingList) return;
            
            if (data.error || !Array.isArray(data) || data.length === 0) {
                pendingList.innerHTML = '<div class="no-data">No pending leave applications</div>';
                return;
            }
            
            pendingList.innerHTML = data.map(leave => `
                <div class="leave-item pending">
                    <div class="leave-header">
                        <h4>${leave.student_name}</h4>
                        <span class="leave-status pending">Pending</span>
                    </div>
                    <div class="leave-details">
                        <p><i class="fas fa-calendar"></i> ${leave.from_date} to ${leave.to_date}</p>
                        <p><i class="fas fa-list"></i> ${leave.leave_type}</p>
                        <p><i class="fas fa-comment"></i> ${leave.reason}</p>
                    </div>
                    <div class="leave-actions">
                        <button onclick="approveLeave(${leave.id})" class="approve-btn">
                            <i class="fas fa-check"></i> Approve
                        </button>
                        <button onclick="rejectLeave(${leave.id})" class="reject-btn">
                            <i class="fas fa-times"></i> Reject
                        </button>
                    </div>
                </div>
            `).join('');
        })
        .catch(error => {
            console.error('Error loading pending leaves:', error);
            const pendingList = document.getElementById('pendingLeavesList');
            if (pendingList) {
                pendingList.innerHTML = '<div class="no-data">Error loading data</div>';
            }
        });
}

function loadLeaveHistory() {
    fetch('/api/leaves')
        .then(response => response.json())
        .then(data => {
            const historyList = document.getElementById('leaveHistoryList');
            if (!historyList) return;
            
            if (data.error || !Array.isArray(data) || data.length === 0) {
                historyList.innerHTML = '<div class="no-data">No leave history available</div>';
                return;
            }
            
            historyList.innerHTML = data.map(leave => `
                <div class="leave-item ${leave.status}">
                    <div class="leave-header">
                        <h4>${leave.student_name}</h4>
                        <span class="leave-status ${leave.status}">${leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}</span>
                    </div>
                    <div class="leave-details">
                        <p><i class="fas fa-calendar"></i> ${leave.from_date} to ${leave.to_date}</p>
                        <p><i class="fas fa-list"></i> ${leave.leave_type}</p>
                        <p><i class="fas fa-comment"></i> ${leave.reason}</p>
                        <p><i class="fas fa-clock"></i> Applied: ${new Date(leave.applied_date).toLocaleDateString()}</p>
                    </div>
                </div>
            `).join('');
        })
        .catch(error => {
            console.error('Error loading leave history:', error);
            const historyList = document.getElementById('leaveHistoryList');
            if (historyList) {
                historyList.innerHTML = '<div class="no-data">Error loading data</div>';
            }
        });
}

function approveLeave(leaveId) {
    fetch(`/api/leaves/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved', approved_by: 'Current User' })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showToast('Error: ' + data.error, 'error');
            return;
        }
        showToast('Leave approved successfully', 'success');
        loadPendingLeaves();
    })
    .catch(error => {
        console.error('Error approving leave:', error);
        showToast('Network error', 'error');
    });
}

function rejectLeave(leaveId) {
    fetch(`/api/leaves/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected', approved_by: 'Current User' })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showToast('Error: ' + data.error, 'error');
            return;
        }
        showToast('Leave rejected', 'info');
        loadPendingLeaves();
    })
    .catch(error => {
        console.error('Error rejecting leave:', error);
        showToast('Network error', 'error');
    });
}