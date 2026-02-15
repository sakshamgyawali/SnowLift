/**
 * SnowLift AI - "Arctic Human" Logic
 * Refined Reset & Clock Animation
 */

const App = {
    state: {
        xp: 0,
        streak: 1,
        lastStudyDate: null,
        recentSessions: [], // History
        decks: [],
        session: { active: false, deck: null, index: 0 },
        timer: { time: 1500, max: 1500, interval: null, running: false },
        isDark: false
    },

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.loadState();
        this.applyTheme();
        this.render.dashboard();
        this.render.library();
        lucide.createIcons();
    },

    cacheDOM() {
        this.dom = {
            nav: document.querySelectorAll('.nav-item'),
            views: document.querySelectorAll('.view-section'),
            toggleBtn: document.getElementById('sidebar-toggle'),
            themeBtn: document.getElementById('theme-btn'),
            createInput: document.getElementById('create-notes'),
            createTitle: document.getElementById('create-title'),
            createBtn: document.getElementById('generate-action'),
            // Timer UI
            timerDisplay: document.querySelector('.time-digits'),
            timerStatus: document.querySelector('.time-status'),
            timerRing: document.getElementById('timer-ring'),
            timerStart: document.getElementById('timer-start'),
            timerReset: document.getElementById('timer-reset'),
            // Stats & Session
            xp: document.getElementById('xp-display'),
            streak: document.getElementById('streak-display'),
            due: document.getElementById('due-display'),
            libraryGrid: document.getElementById('library-grid'),
            sessionUI: document.getElementById('active-session-ui'),
            flashcardMount: document.getElementById('flashcard-mount')
        };
    },

    bindEvents() {
        this.dom.nav.forEach(n => {
            n.addEventListener('click', (e) => {
                e.preventDefault();
                const view = n.getAttribute('data-view');
                if (view) this.switchView(view);
            });
        });

        this.dom.toggleBtn.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('collapsed');
            lucide.createIcons();
        });

        this.dom.themeBtn.addEventListener('click', () => this.toggleTheme());
        this.dom.createBtn.addEventListener('click', () => this.generateDeck());
        this.dom.timerStart.addEventListener('click', () => this.toggleTimer());
        this.dom.timerReset.addEventListener('click', () => this.resetTimer());

        window.addEventListener('beforeunload', () => this.saveState());
    },

    loadState() {
        const d = localStorage.getItem('snowlift-human-v2');
        if (d) this.state = { ...this.state, ...JSON.parse(d) };

        // Ensure accurate restart state
        this.state.timer.running = false;
        if (this.state.timer.interval) clearInterval(this.state.timer.interval);
        this.renderTimer(); // Update UI to match loaded state
    },

    saveState() {
        localStorage.setItem('snowlift-human-v2', JSON.stringify(this.state));
    },

    toggleTheme() {
        this.state.isDark = !this.state.isDark;
        this.applyTheme();
        this.saveState();
    },

    applyTheme() {
        if (this.state.isDark) {
            document.body.classList.add('dark-mode');
            this.dom.themeBtn.innerHTML = '<i data-lucide="sun"></i><span class="nav-text">Light Mode</span>';
        } else {
            document.body.classList.remove('dark-mode');
            this.dom.themeBtn.innerHTML = '<i data-lucide="moon"></i><span class="nav-text">Dark Mode</span>';
        }
        lucide.createIcons();
    },

    switchView(id) {
        this.dom.views.forEach(v => {
            v.style.opacity = 0;
            v.style.transform = 'translateY(10px)';
            setTimeout(() => { v.classList.remove('active'); }, 200);
        });

        setTimeout(() => {
            const target = document.getElementById(`${id}-view`);
            target.classList.add('active');
            requestAnimationFrame(() => {
                target.style.opacity = 1;
                target.style.transform = 'translateY(0)';
            });
        }, 200);

        this.dom.nav.forEach(n => n.classList.remove('active'));
        const activeNav = Array.from(this.dom.nav).find(n => n.getAttribute('data-view') === id);
        if (activeNav) activeNav.classList.add('active');

        if (id === 'dashboard') this.render.dashboard();
    },

    getLevel() {
        return Math.floor(this.state.xp / 100) + 1;
    },

    render: {
        dashboard() {
            // XP
            if (App.dom.xp) App.dom.xp.innerText = App.state.xp;

            // Level
            const level = App.getLevel();
            const levelEl = document.getElementById('level-display');
            if (levelEl) levelEl.innerText = `Level ${level}`;

            // Streak
            if (App.dom.streak) App.dom.streak.innerText = App.state.streak;

            // Cards Due
            const dueCount = App.state.decks.reduce((total, deck) => total + deck.cards.length, 0);
            if (App.dom.due) App.dom.due.innerText = dueCount;

            // Recent Activity
            const recentContainer = document.getElementById('recent-container');
            if (recentContainer) {
                if (!App.state.recentSessions || App.state.recentSessions.length === 0) {
                    recentContainer.innerHTML = `
                    <div style="text-align: center; color: var(--text-muted); padding: 2rem;">
                        <i data-lucide="ghost" width="48" style="opacity: 0.2; margin-bottom: 1rem;"></i>
                        <p>No recent sessions found.</p>
                    </div>`;
                } else {
                    recentContainer.innerHTML = '';
                    App.state.recentSessions.slice().reverse().slice(0, 3).forEach(session => {
                        const item = document.createElement('div');
                        item.style.padding = '1rem';
                        item.style.borderBottom = '1px solid rgba(0,0,0,0.05)';
                        item.style.display = 'flex';
                        item.style.justifyContent = 'space-between';
                        item.style.alignItems = 'center';
                        item.innerHTML = `
                        <div>
                            <div style="font-weight: 600; color: var(--text-main);">${session.deckName}</div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">${session.date}</div>
                        </div>
                        <div style="font-weight: 700; color: var(--primary);">+${session.xp} XP</div>
                    `;
                        recentContainer.appendChild(item);
                    });
                }
                lucide.createIcons();
            }
        },
        library() {
            const grid = App.dom.libraryGrid;
            if (!grid) return;
            grid.innerHTML = '';
            if (!App.state.decks.length) {
                grid.innerHTML = '<div style="opacity:0.6; text-align:center;">No decks found.</div>';
                return;
            }
            App.state.decks.forEach(deck => {
                const el = document.createElement('div');
                el.className = 'card';
                el.style.display = 'flex'; el.style.justifyContent = 'space-between'; el.style.alignItems = 'center';
                el.innerHTML = `
                    <div><strong>${deck.name}</strong><br><span style="font-size:0.8rem; opacity:0.7;">${deck.cards.length} cards</span></div>
                    <button class="btn btn-primary" onclick="App.startSession(${deck.id})">Play</button>
                `;
                grid.appendChild(el);
            });
        }
    },

    generateDeck() {
        const text = this.dom.createInput.value;
        if (!text) return alert("Please add some notes first!");

        this.dom.createBtn.innerText = "Thinking...";
        setTimeout(() => {
            const cards = text.split('.').filter(s => s.length > 20).map((s, i) => ({
                id: Date.now() + i, q: s.trim() + '?', a: s.trim()
            })).slice(0, 8);

            const deck = {
                id: Date.now(),
                name: this.dom.createTitle.value || "New Idea " + new Date().toLocaleDateString(),
                cards
            };

            this.state.decks.push(deck);
            this.saveState();
            this.render.library();
            this.render.dashboard(); // Update stats immediately
            this.switchView('library');
            this.dom.createBtn.innerText = "Generate";
            this.dom.createInput.value = "";
        }, 800);
    },

    startSession(id) {
        const deck = this.state.decks.find(d => d.id === id);
        this.state.session = { deck, index: 0 };
        this.switchView('focus');
        this.dom.sessionUI.style.display = 'block';
        setTimeout(() => {
            this.dom.sessionUI.style.opacity = 1;
            this.dom.sessionUI.style.transform = 'translateY(0)';
        }, 100);
        this.renderCard();
    },

    renderCard() {
        const { deck, index } = this.state.session;
        if (index >= deck.cards.length) {
            this.dom.flashcardMount.innerHTML = `
                <div class="card" style="text-align:center; padding:3rem;">
                    <h2>Session Complete!</h2>
                    <p>+50 XP</p>
                    <button class="btn btn-primary" onclick="App.switchView('dashboard')">Home</button>
                </div>
            `;
            this.state.xp += 50;

            // Streak Logic
            const today = new Date().toDateString();
            if (this.state.lastStudyDate !== today) {
                this.state.streak++;
                this.state.streak++;
                this.state.lastStudyDate = today;
            }

            // Add to Recent Activity
            if (!this.state.recentSessions) this.state.recentSessions = [];
            this.state.recentSessions.push({
                deckName: deck.name,
                date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                xp: 50
            });

            this.saveState();
            return;
        }

        const card = deck.cards[index];
        this.dom.flashcardMount.innerHTML = `
            <div class="flashcard-container" onclick="this.querySelector('.flashcard').classList.toggle('is-flipped')">
                <div class="flashcard">
                    <div class="card-face">
                        <span style="font-size:0.8rem; text-transform:uppercase; color:gray; margin-bottom:1rem;">Question</span>
                        <h3 style="padding:0 2rem;">${card.q}</h3>
                        <p style="margin-top:auto; font-size:0.8rem; opacity:0.5;">Tap to reveal</p>
                    </div>
                    <div class="card-face card-back">
                        <span style="font-size:0.8rem; text-transform:uppercase; color:gray; margin-bottom:1rem;">Answer</span>
                        <p style="font-size:1.1rem; padding:0 2rem; margin-bottom:2rem;">${card.a}</p>
                        <button class="btn btn-secondary" onclick="event.stopPropagation(); App.nextCard()">Next Card</button>
                    </div>
                </div>
            </div>
            <div style="text-align:center; opacity:0.6; margin-top:1rem;">${index + 1} / ${deck.cards.length}</div>
        `;
    },

    nextCard() {
        const cardEl = document.querySelector('.flashcard');
        cardEl.style.transform = 'translateX(-120%) rotate(-10deg)';
        cardEl.style.opacity = '0';
        setTimeout(() => {
            this.state.session.index++;
            this.renderCard();
        }, 300);
    },

    // --- Core Timer Logic ---
    toggleTimer() {
        if (this.state.timer.running) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    },

    startTimer() {
        this.state.timer.running = true;
        this.state.timer.interval = setInterval(() => {
            this.state.timer.time--;
            this.renderTimer();
            if (this.state.timer.time <= 0) {
                this.pauseTimer();
                alert("Focus Session Complete!");
            }
        }, 1000);
        this.dom.timerStart.innerHTML = '<i data-lucide="pause"></i> Pause';
        this.dom.timerStatus.innerText = "Focusing";
        lucide.createIcons();
    },

    pauseTimer() {
        this.state.timer.running = false;
        clearInterval(this.state.timer.interval);
        this.dom.timerStart.innerHTML = '<i data-lucide="play"></i> Resume';
        this.dom.timerStatus.innerText = "Paused";
        lucide.createIcons();
    },

    resetTimer() {
        this.pauseTimer();
        this.state.timer.time = 1500;
        this.dom.timerStart.innerHTML = '<i data-lucide="play"></i> Start';
        this.dom.timerStatus.innerText = "Ready to Focus";
        this.renderTimer(); // Force visual reset immediately
        lucide.createIcons();
    },

    renderTimer() {
        // Digital
        const m = Math.floor(this.state.timer.time / 60);
        const s = this.state.timer.time % 60;
        this.dom.timerDisplay.innerText = `${m}:${s < 10 ? '0' + s : s}`;

        // Ring
        const circumference = 880; // 2 * PI * 140
        const percentage = this.state.timer.time / this.state.timer.max;
        const offset = circumference - (percentage * circumference);
        this.dom.timerRing.style.strokeDashoffset = offset;
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
