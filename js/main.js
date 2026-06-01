// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // System Boot Sequence
    // ==========================================
    const bootScreen = document.getElementById('boot-screen');
    const bootText = document.getElementById('boot-text');

    if (bootScreen && bootText) {
        // Prevent scrolling while booting
        document.body.style.overflow = 'hidden';

        const bootLines = [
            "BIOS Date 05/31/26 09:13:44 Ver 08.00.16",
            "CPU: Skeuomorphic Quantum Processor @ 4.2 GHz",
            "Memory Test : 65536K OK",
            "",
            "Initializing USB Controllers .. Done.",
            "Mounting Storage Drives ....... Done.",
            "Loading OS Kernel ............. OK",
            "",
            "Starting Subsystems:",
            "[ OK ] Network Interface",
            "[ OK ] Audio Synthesizer",
            "[ OK ] Graphics Display Adapter",
            "",
            "Welcome to SYSTEM-MUKUL.",
            "Boot sequence complete. Engaging primary interface..."
        ];

        let lineIndex = 0;
        
        function printBootLine() {
            if (lineIndex < bootLines.length) {
                bootText.innerHTML += bootLines[lineIndex] + "<br>";
                lineIndex++;
                setTimeout(printBootLine, 40 + Math.random() * 120);
            } else {
                setTimeout(() => {
                    bootScreen.classList.add('hidden');
                    document.body.style.overflow = '';
                }, 900);
            }
        }
        
        // Start boot sequence after a tiny delay
        setTimeout(printBootLine, 300);
    }

    // ==========================================
    // Core State Variables
    // ==========================================
    let isAudioEnabled = false;
    let isCrtPowerOn = true;

    // ==========================================
    // Audio Synthesis Engine (Web Audio API)
    // ==========================================
    let audioCtx = null;
    let humOsc = null;
    let humGain = null;
    let whineOsc = null;
    let whineGain = null;

    // Initialize Audio Context on user interaction
    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Dynamic Sound Synthesis: Satisfying Physical Clicks
    function playClickSound(pitch = 1) {
        if (!isAudioEnabled) return;
        initAudio();
        if (!audioCtx) return;

        const now = audioCtx.currentTime;

        // 1. Lower body click (triangle wave for wood/plastic contact)
        const bodyOsc = audioCtx.createOscillator();
        const bodyGain = audioCtx.createGain();
        bodyOsc.connect(bodyGain);
        bodyGain.connect(audioCtx.destination);

        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(260 * pitch, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(70 * pitch, now + 0.04);

        bodyGain.gain.setValueAtTime(0.25, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        bodyOsc.start(now);
        bodyOsc.stop(now + 0.05);

        // 2. Higher metallic click snap (sine wave for switch release)
        const snapOsc = audioCtx.createOscillator();
        const snapGain = audioCtx.createGain();
        snapOsc.connect(snapGain);
        snapGain.connect(audioCtx.destination);

        snapOsc.type = 'sine';
        snapOsc.frequency.setValueAtTime(1400 * pitch, now);
        snapOsc.frequency.exponentialRampToValueAtTime(750 * pitch, now + 0.012);

        snapGain.gain.setValueAtTime(0.12, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

        snapOsc.start(now);
        snapOsc.stop(now + 0.015);
    }

    // Dynamic Sound Synthesis: CRT Tube Power Down Sweep
    function playPowerDownSound() {
        if (!isAudioEnabled) return;
        initAudio();
        if (!audioCtx) return;

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);

        gainNode.gain.setValueAtTime(0.18, now);
        gainNode.gain.linearRampToValueAtTime(0.001, now + 0.35);

        osc.start(now);
        osc.stop(now + 0.4);
    }

    // Dynamic Sound Synthesis: CRT Tube Power Up Sweep
    function playPowerUpSound() {
        if (!isAudioEnabled) return;
        initAudio();
        if (!audioCtx) return;

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.linearRampToValueAtTime(750, now + 0.28);

        gainNode.gain.setValueAtTime(0.001, now);
        gainNode.gain.linearRampToValueAtTime(0.12, now + 0.08);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc.start(now);
        osc.stop(now + 0.3);
    }

    // Continuous CRT Scanline Hum
    function startCrtHum() {
        if (!isAudioEnabled || !isCrtPowerOn || humOsc) return;
        initAudio();
        if (!audioCtx) return;

            // 1. Mains electrical hum (Rich 60Hz transformer sound)
        humOsc = audioCtx.createOscillator();
            humOsc.type = 'sawtooth'; // Sawtooth provides richer, audible harmonics
            humOsc.frequency.value = 60; 
            
            // Use a lowpass filter to muffle the harsh sawtooth into a warm hum
            const humFilter = audioCtx.createBiquadFilter();
            humFilter.type = 'lowpass';
            humFilter.frequency.value = 200; 

            humGain = audioCtx.createGain();
            humGain.gain.value = 0.015; // Ambient volume

            humOsc.connect(humFilter);
            humFilter.connect(humGain);
        humGain.connect(audioCtx.destination);
        humOsc.start();

            // 2. High-pitched CRT flyback transformer whine (~15kHz)
            whineOsc = audioCtx.createOscillator();
            whineOsc.type = 'sine';
            whineOsc.frequency.value = 15000;
            
            whineGain = audioCtx.createGain();
            whineGain.gain.value = 0.005; // Very faint background texture

            whineOsc.connect(whineGain);
            whineGain.connect(audioCtx.destination);
            whineOsc.start();
    }

    function stopCrtHum() {
        if (humOsc) {
                try { humOsc.stop(); } catch (e) {}
            humOsc.disconnect();
            humOsc = null;
        }
            if (whineOsc) {
                try { whineOsc.stop(); } catch (e) {}
                whineOsc.disconnect();
                whineOsc = null;
            }
    }

    // Initialize audio listeners on click buttons
    document.querySelectorAll('.push-button, .folder-tab, .toggle-switch-wrapper').forEach(btn => {
        btn.addEventListener('click', () => {
            playClickSound(1.0);
        });
        btn.addEventListener('mouseenter', () => {
            if (isAudioEnabled) playClickSound(1.4); // Subtle tick sound on hover
        });
    });

    // ==========================================
    // System Hardware Toggle Controllers
    // ==========================================
    const pwrCheckbox = document.getElementById('crt-power-checkbox');
    const audioCheckbox = document.getElementById('audio-toggle-checkbox');
    const pwrLed = document.getElementById('pwr-led');
    const audioLed = document.getElementById('audio-led');
    const crtScreen = document.getElementById('crt-screen-container');

    // CRT Power Toggle Lever
    if (pwrCheckbox && crtScreen) {
        pwrCheckbox.addEventListener('change', (e) => {
            isCrtPowerOn = e.target.checked;
            if (isCrtPowerOn) {
                // Power ON sequence
                crtScreen.classList.remove('power-off', 'power-off-animating');
                if (pwrLed) pwrLed.classList.add('active');
                playPowerUpSound();
                setTimeout(startCrtHum, 300);
            } else {
                // Power OFF sequence
                crtScreen.classList.add('power-off-animating');
                if (pwrLed) pwrLed.classList.remove('active');
                playPowerDownSound();
                stopCrtHum();
                setTimeout(() => {
                    if (!isCrtPowerOn) crtScreen.classList.add('power-off');
                }, 400);
            }
        });
    }

    // Audio Synth Toggle Lever
    if (audioCheckbox) {
        audioCheckbox.addEventListener('change', (e) => {
            isAudioEnabled = e.target.checked;
            if (isAudioEnabled) {
                if (audioLed) audioLed.classList.add('active');
                initAudio();
                startCrtHum();
            } else {
                if (audioLed) audioLed.classList.remove('active');
                stopCrtHum();
            }
        });
    }

    // ==========================================
    // Manila Folder Tab Switching Logic
    // ==========================================
    const tabs = document.querySelectorAll('.folder-tab');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-tab');

            // Set active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Switch panel text
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === target) {
                    pane.classList.add('active');
                }
            });
        });
    });

    // ==========================================
    // CRT Terminal Text Simulation (Typing)
    // ==========================================
    const terminalText = document.getElementById('typewriter-subtext');
    if (terminalText && !terminalText.dataset.modified) {
        terminalText.innerHTML = "> Loading system credentials... Done.<br>> Mukul Vyas database: ONLINE.<br>> Welcome, operator.";
        terminalText.dataset.modified = "true";
    }

    function typeOutHTML(element, speed = 8) {
        if (element.typingTimeout) {
            clearTimeout(element.typingTimeout);
        }

        if (!element.dataset.originalHtml) {
            element.dataset.originalHtml = element.innerHTML;
        }

        const originalHtml = element.dataset.originalHtml;
        element.innerHTML = '';
        
        const tokens = [];
        const regex = /(<[^>]+>)|([^<]+)/g;
        let match;
        while ((match = regex.exec(originalHtml)) !== null) {
            if (match[1]) tokens.push({ type: 'tag', content: match[1] });
            else if (match[2]) tokens.push({ type: 'text', content: match[2] });
        }

        let tokenIndex = 0;
        let charIndex = 0;
        let currentHtml = '';
        
        function typeNext() {
            if (tokenIndex >= tokens.length) {
                element.innerHTML = currentHtml + '<span class="crt-cursor"></span>';
                element.typingTimeout = setTimeout(() => {
                    const cursor = element.querySelector('.crt-cursor');
                    if (cursor) cursor.remove();
                }, 2500);
                return;
            }

            const token = tokens[tokenIndex];
            if (token.type === 'tag') {
                currentHtml += token.content;
                tokenIndex++;
                typeNext();
            } else {
                if (charIndex < token.content.length) {
                    currentHtml += token.content.charAt(charIndex);
                    charIndex++;
                    element.innerHTML = currentHtml + '<span class="crt-cursor"></span>';
                    
                    // Audio feedback
                    if (isAudioEnabled && Math.random() > 0.6) {
                        playClickSound(1.6 + Math.random() * 0.4);
                    }
                    
                    element.typingTimeout = setTimeout(typeNext, speed + Math.random() * (speed * 1.5));
                } else {
                    charIndex = 0;
                    tokenIndex++;
                    typeNext();
                }
            }
        }
        
        element.typingTimeout = setTimeout(typeNext, 50);
    }

    // ==========================================
    // Rotary Dial Needle Gauge Controllers
    // ==========================================
    const projectsNeedle = document.getElementById('gauge-needle-projects');
    const deployNeedle = document.getElementById('gauge-needle-deploy');
    const valProjects = document.getElementById('val-projects');
    const valDeploy = document.getElementById('val-deploy');

    let dialsAnimated = false;

    function animateGauges() {
        if (dialsAnimated) return;
        dialsAnimated = true;

        // Needle calculations: scale of 240 deg range (-120deg to +120deg)
        // 1. Projects Gauge (Target: 50, Max Scale: 100)
        // Angle = -120 + (50 / 100) * 240 = 0deg (center)
        if (projectsNeedle) {
            projectsNeedle.style.transform = 'rotate(0deg)';
        }
        animateCounter(valProjects, 0, 50, 1500);

        // 2. Deployments Gauge (Target: 20, Max Scale: 50)
        // Angle = -120 + (20 / 50) * 240 = -120 + 96 = -24deg
        if (deployNeedle) {
            deployNeedle.style.transform = 'rotate(-24deg)';
        }
        animateCounter(valDeploy, 0, 20, 1500);
    }

    // Counter value transition helper
    function animateCounter(element, start, end, duration) {
        if (!element) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            element.textContent = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                element.textContent = end + '+';
            }
        };
        window.requestAnimationFrame(step);
    }

    // click & drag dial rotation logic
    function makeGaugeInteractive(needle, label, maxVal) {
        if (!needle || !label) return;

        let isDragging = false;
        const gauge = needle.closest('.rotary-gauge');
        if (!gauge) return;

        gauge.style.cursor = 'pointer';

        function handleDrag(clientX, clientY) {
            const rect = gauge.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const dx = clientX - centerX;
            const dy = clientY - centerY;

            const angleRad = Math.atan2(dy, dx);
            let angleDeg = angleRad * (180 / Math.PI);

            let needleAngle = angleDeg + 90;
            
            if (needleAngle > 180) needleAngle -= 360;
            if (needleAngle < -180) needleAngle += 360;

            if (needleAngle < -120 && needleAngle >= -180) needleAngle = -120;
            if (needleAngle > 120 || needleAngle < -180) needleAngle = 120;

            needle.style.transition = 'none';
            needle.style.transform = `rotate(${needleAngle}deg)`;

            const percentage = (needleAngle + 120) / 240;
            const currentVal = Math.round(percentage * maxVal);

            label.textContent = currentVal + '+';

            if (isAudioEnabled && Math.random() > 0.8) {
                playClickSound(1.4 + Math.random() * 0.4);
            }
        }

        function onMouseDown(e) {
            dialsAnimated = true;
            isDragging = true;
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
            handleDrag(e.clientX, e.clientY);
        }

        function onMouseMove(e) {
            if (!isDragging) return;
            handleDrag(e.clientX, e.clientY);
        }

        function onMouseUp() {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            needle.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';
        }

        function onTouchStart(e) {
            dialsAnimated = true;
            isDragging = true;
            document.addEventListener('touchmove', onTouchMove, { passive: false });
            document.addEventListener('touchend', onTouchEnd);
            handleDrag(e.touches[0].clientX, e.touches[0].clientY);
        }

        function onTouchMove(e) {
            if (!isDragging) return;
            e.preventDefault();
            handleDrag(e.touches[0].clientX, e.touches[0].clientY);
        }

        function onTouchEnd() {
            isDragging = false;
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);
            needle.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';
        }

        gauge.addEventListener('mousedown', onMouseDown);
        gauge.addEventListener('touchstart', onTouchStart);
    }

    if (projectsNeedle && valProjects) {
        makeGaugeInteractive(projectsNeedle, valProjects, 100);
    }
    if (deployNeedle && valDeploy) {
        makeGaugeInteractive(deployNeedle, valDeploy, 50);
    }

    // Intersection Observer to fire gauges when visible
    const gaugeSection = document.querySelector('.gauges-row');
    if (gaugeSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateGauges();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        observer.observe(gaugeSection);
    }

    // ==========================================
    // Polaroid Gallery & Lightbox
    // ==========================================
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');

    window.openLightbox = function(imagePath, captionText) {
        if (lightbox && lightboxImage && lightboxCaption) {
            lightboxImage.src = imagePath;
            lightboxCaption.textContent = captionText;
            lightbox.classList.add('active');
            playClickSound(1.2);
        }
    };

    // Keyboard support for polaroid cards
    document.querySelectorAll('.polaroid-card').forEach(card => {
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });

    window.closeLightbox = function() {
        if (lightbox) {
            lightbox.classList.remove('active');
            playClickSound(0.85);
        }
    };

    // Close lightbox on clicking backdrop
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    // Close lightbox on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });

    // ==========================================
    // Typewriter Printout Contact Form
    // ==========================================
    const contactForm = document.getElementById('contactForm');
    const paperSheet = document.getElementById('contact-paper');
    const submitBtn = document.getElementById('submit-btn');

    if (contactForm && paperSheet && submitBtn) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Store original btn label and show sending state
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'TRANSMITTING MEMO...';
            submitBtn.disabled = true;

            const formData = new FormData(contactForm);
            
            // Web3Forms Access Key replacement
            formData.append("access_key", "YOUR_ACCESS_KEY_HERE");
            formData.append("from_name", "Skeuomorphic Portfolio Lead");

            const userName = formData.get("name") || "Inquirer";
            const userSubject = formData.get("subject") || "General Inquire";
            formData.set("subject", `Skeuo Lead: ${userSubject} - from ${userName}`);

            try {
                // Send form request
                const response = await fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    body: formData
                });

                if (response.ok) {
                    submitBtn.textContent = 'TELE-MEMO DELIVERED!';
                    
                    // Synthesize Typewriter Paper Feed sound sequence
                    if (isAudioEnabled) {
                        let feedSoundInterval = setInterval(() => {
                            playClickSound(2.2); // Multiple rapid high pitch clicks
                        }, 80);
                        setTimeout(() => clearInterval(feedSoundInterval), 1000);
                    }

                    // Feed paper sheet out of typewriter
                    paperSheet.classList.add('fed-out');

                    // Reset form fields after feed animation
                    setTimeout(() => {
                        contactForm.reset();
                        paperSheet.classList.remove('fed-out');
                        submitBtn.textContent = originalBtnText;
                        submitBtn.disabled = false;
                    }, 2500);

                } else {
                    throw new Error("Transference error");
                }
            } catch (error) {
                submitBtn.textContent = 'LINE FAULT! TRY AGAIN';
                submitBtn.style.backgroundColor = '#991b1b';
                
                setTimeout(() => {
                    submitBtn.textContent = originalBtnText;
                    submitBtn.style.backgroundColor = '';
                    submitBtn.disabled = false;
                }, 3000);
            }
        });
    }

    // ==========================================
    // SPA Scroll Spy & Active Nav Highlighting
    // ==========================================
    const sections = document.querySelectorAll('#home, #about, #services, #projects, #experience, #contact');
    const navButtons = document.querySelectorAll('.button-grid .push-button');
    const crtContents = document.querySelectorAll('.crt-content');

    const observerOptions = {
        root: null,
        rootMargin: '-10% 0px -60% 0px',
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const targetId = entry.target.id;

                // Update active button
                navButtons.forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.getAttribute('data-target') === targetId) {
                        btn.classList.add('active');
                    }
                });

                // Update CRT Screen
                crtContents.forEach(content => {
                    const isTarget = content.id === `crt-${targetId}` || content.id === `sec-${targetId}`;
                    if (isTarget) {
                        if (!content.classList.contains('active') || !content.dataset.typedOnce) {
                            content.classList.add('active');
                            content.dataset.typedOnce = "true";
                            typeOutHTML(content);
                        }
                    } else {
                        content.classList.remove('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(sec => sectionObserver.observe(sec));

    // ==========================================
    // Social Network Uplink Logic
    // ==========================================
    const socialBtns = document.querySelectorAll('.social-btn');
    const uplinkLed = document.getElementById('uplink-led');
    const uplinkStatusText = document.getElementById('uplink-status-text');

    socialBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (btn.classList.contains('processing')) return; // Prevent double clicks
            
            const url = btn.getAttribute('data-url');
            const originalHtml = btn.innerHTML;
            const btnTextElement = btn.querySelector('.btn-text');
            const platformName = btnTextElement ? btnTextElement.innerText : "TARGET";
            
            // Set processing state
            btn.classList.add('processing', 'active');
            if (btnTextElement) btnTextElement.innerText = "HANDSHAKE...";
            if (uplinkLed) {
                uplinkLed.classList.remove('led-amber', 'blinking');
                uplinkLed.classList.add('led-green', 'active');
            }
            if (uplinkStatusText) uplinkStatusText.innerText = `CONNECTING TO ${platformName}...`;
            
            // Rapid clicking sounds for "processing" data
            let synthInterval;
            if (isAudioEnabled) {
                synthInterval = setInterval(() => {
                    playClickSound(1.8 + Math.random() * 0.5);
                }, 100);
            }

            // Simulate connection delay
            setTimeout(() => {
                if (synthInterval) clearInterval(synthInterval);
                
                // Success State
                if (btnTextElement) btnTextElement.innerText = "UPLINK ESTABLISHED";
                if (isAudioEnabled) playClickSound(0.5); // Deep confirmation click

                // Open the link after brief success message
                setTimeout(() => {
                    window.open(url, '_blank');
                    
                    // Reset Button
                    btn.classList.remove('processing', 'active');
                    btn.innerHTML = originalHtml;
                    if (uplinkLed) {
                        uplinkLed.classList.remove('led-green', 'active');
                        uplinkLed.classList.add('led-amber', 'blinking');
                    }
                    if (uplinkStatusText) uplinkStatusText.innerText = "AWAITING TARGET";
                }, 800);
            }, 1500); // 1.5s simulated processing time
        });
    });

    // ==========================================
    // Interactive CRT CLI Terminal & Matrix Rain
    // ==========================================
    const terminalInput = document.getElementById('crt-terminal-input');
    const crtHistory = document.getElementById('crt-history');
    const matrixCanvas = document.getElementById('matrix-canvas');

    if (terminalInput && crtHistory) {
        // Focus input on click anywhere inside the screen
        const screenEl = document.getElementById('crt-screen');
        if (screenEl) {
            screenEl.addEventListener('click', () => {
                terminalInput.focus();
            });
        }

        // Add custom terminal message helper
        function printToTerminal(text, type = 'output') {
            const line = document.createElement('p');
            line.className = 'crt-p';
            if (type === 'command') {
                line.innerHTML = `<span class="crt-prompt">guest@mukul-sysop:~#</span> ${text}`;
            } else if (type === 'error') {
                line.style.color = '#ff5f56';
                line.innerHTML = `> ERROR: ${text}`;
            } else {
                line.innerHTML = text;
            }
            crtHistory.appendChild(line);
            crtHistory.scrollTop = crtHistory.scrollHeight;
        }

        // Available command details
        const commands = {
            'help': 'Display list of available commands.',
            'about': 'Execute ABOUT_ME.EXE bio memo details.',
            'services': 'Run SERVICES.SYS industrial rack modules.',
            'projects': 'Mount PROJECT_ARCHIVE.DAT polaroid snapshot gallery.',
            'experience': 'Open TIMELINE.LOG circuit trace.',
            'contact': 'Launch COMM_LINK.SH typewriter encrypted transmission.',
            'matrix': 'ENGAGE MATRIX DIGITAL GREEN RAIN WATERFALL RAIN.',
            'clear': 'Clear screen logs history.',
            'shutdown': 'Power down monitor primary cathode tube.'
        };

        // Listen for enter key
        terminalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmdString = terminalInput.value.trim().toLowerCase();
                terminalInput.value = '';

                if (!cmdString) return;

                // Stop Matrix rain if active on any command or typing
                if (matrixActive) {
                    stopMatrixRain();
                    printToTerminal(cmdString, 'command');
                    printToTerminal('> MATRIX RAIN TERMINATED. RE-ENGAGING CORE TERMINAL.');
                    return;
                }

                printToTerminal(cmdString, 'command');

                if (cmdString === 'help') {
                    printToTerminal('> AVAILABLE DIRECT SYSTEM COMMANDS:');
                    for (const [name, desc] of Object.entries(commands)) {
                        printToTerminal(`  <span style="color: var(--crt-text); font-weight: bold;">${name}</span> - ${desc}`);
                    }
                } else if (cmdString === 'about' || cmdString === 'services' || cmdString === 'projects' || cmdString === 'experience' || cmdString === 'contact') {
                    const targetSection = document.getElementById(cmdString);
                    if (targetSection) {
                        printToTerminal(`> EXECUTING ${cmdString.toUpperCase()} SEC_LOAD PROTOCOLS...`);
                        targetSection.scrollIntoView({ behavior: 'smooth' });
                    } else {
                        printToTerminal(`Target section not found.`, 'error');
                    }
                } else if (cmdString === 'clear') {
                    crtHistory.innerHTML = '';
                    printToTerminal('> Screen cache wiped successfully. System status: READY.');
                } else if (cmdString === 'shutdown') {
                    printToTerminal('> INIT SHUTDOWN COMMAND. SHUTTING DOWN CATHODE TUBE...');
                    setTimeout(() => {
                        const pwrCheckbox = document.getElementById('crt-power-checkbox');
                        if (pwrCheckbox) {
                            pwrCheckbox.checked = false;
                            pwrCheckbox.dispatchEvent(new Event('change'));
                        }
                    }, 500);
                } else if (cmdString === 'matrix') {
                    startMatrixRain();
                } else {
                    printToTerminal(`Command not recognized: '${cmdString}'. Type 'help' for manual.`, 'error');
                }
            }
        });
    }

    // ==========================================
    // Matrix Rain Animation Engine
    // ==========================================
    let matrixActive = false;
    let matrixInterval = null;

    function startMatrixRain() {
        if (!matrixCanvas) return;
        matrixActive = true;
        matrixCanvas.classList.add('active');
        crtHistory.style.opacity = '0.15';

        const ctx = matrixCanvas.getContext('2d');
        
        matrixCanvas.width = matrixCanvas.offsetWidth;
        matrixCanvas.height = matrixCanvas.offsetHeight;

        const katakana = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const alphabet = katakana.split("");

        const fontSize = 14;
        const columns = matrixCanvas.width / fontSize;

        const rainDrops = [];
        for (let x = 0; x < columns; x++) {
            rainDrops[x] = 1;
        }

        function draw() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);

            ctx.fillStyle = '#0f0';
            ctx.font = fontSize + 'px monospace';

            for (let i = 0; i < rainDrops.length; i++) {
                const text = alphabet[Math.floor(Math.random() * alphabet.length)];
                ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);

                if (rainDrops[i] * fontSize > matrixCanvas.height && Math.random() > 0.975) {
                    rainDrops[i] = 0;
                }
                rainDrops[i]++;
            }
        }

        matrixInterval = setInterval(draw, 33);
        printToTerminal('> MATRIX SYSTEM EMULATION RUNNING. CLICK SCREEN OR TYPE ANY KEY TO EXIT.');
    }

    function stopMatrixRain() {
        matrixActive = false;
        if (matrixInterval) {
            clearInterval(matrixInterval);
            matrixInterval = null;
        }
        if (matrixCanvas) {
            matrixCanvas.classList.remove('active');
            const ctx = matrixCanvas.getContext('2d');
            ctx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        }
        crtHistory.style.opacity = '';
    }

    if (matrixCanvas) {
        matrixCanvas.addEventListener('click', () => {
            if (matrixActive) {
                stopMatrixRain();
                printToTerminal('> MATRIX SYSTEM EMULATION SUSPENDED.');
            }
        });
    }

});
