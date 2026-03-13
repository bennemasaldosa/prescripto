document.addEventListener('DOMContentLoaded', () => {
    // Mobile Sidebar Toggle
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // --- Theme System ---
    const setTheme = (theme) => {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            localStorage.setItem('prescripto_theme', 'dark');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('prescripto_theme', 'light');
        }
    };

    // Initialize Theme
    const savedTheme = localStorage.getItem('prescripto_theme') || 'light';
    setTheme(savedTheme);

    // --- Dynamic Suggestions Logic ---
    const helpSuggestions = [
        { icon: 'fa-droplet', text: 'Stay hydrated! Aim for at least 8 glasses of water today.' },
        { icon: 'fa-apple-whole', text: 'Eating a balanced diet helps your body recover faster.' },
        { icon: 'fa-walking', text: 'A short 10-minute walk can boost your mood and circulation.' },
        { icon: 'fa-moon', text: 'Prioritize 7-8 hours of sleep for optimal cognitive health.' },
        { icon: 'fa-heart-pulse', text: 'Regular exercise is key to long-term cardiovascular health.' }
    ];

    const updateSuggestions = () => {
        const suggestList = document.getElementById('suggestions-content');
        if (!suggestList) return;

        const random = helpSuggestions[Math.floor(Math.random() * helpSuggestions.length)];
        
        suggestList.innerHTML = `
            <div class="suggestion-item active">
                <i class="fa-solid ${random.icon}"></i>
                <p>${random.text}</p>
            </div>
        `;
    };

    // Initialize Suggestions
    updateSuggestions();
    setInterval(updateSuggestions, 10000); // Rotate every 10 seconds

    // Identify current page based on URL to apply correct active state logic
    const currentPath = window.location.pathname;

    // Hide chart and top stats if not on dashboard page
    const statsGrid = document.querySelector('.stats-grid');
    const chartPanel = document.querySelector('.chart-panel');

    if (currentPath !== '/' && currentPath !== '/dashboard' && currentPath !== '/index.html') {
        if (statsGrid) statsGrid.style.display = 'none';
        if (chartPanel) chartPanel.style.display = 'none';

        // Hide generator if not on dashboard
        const schedulePanel = document.querySelector('.schedule-panel');
        if (schedulePanel) schedulePanel.style.display = 'none';
    }

    // Handle Upload Simulation
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const uploadResult = document.getElementById('upload-result');
    const extractedList = document.getElementById('extracted-medicines');

    if (uploadArea) {
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                handleUpload(e.dataTransfer.files[0]);
            }
        });
    }

    function handleUpload(file) {
        if (!uploadArea) return;
        uploadArea.innerHTML = '<i class="fa-solid fa-spinner fa-spin upload-icon"></i><p>Extracting medicines...</p>';

        const formData = new FormData();
        formData.append('file', file);

        fetch('/upload_prescription', {
            method: 'POST',
            body: formData
        })
        .then(async response => {
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to process image');
            }
            return data;
        })
        .then(data => {
            const results = data.medicines;

            if (!results || results.length === 0) {
                throw new Error("The picture does not contain any prescription or medicine in it.");
            }

            uploadArea.classList.add('hidden');
            if (uploadResult) uploadResult.classList.remove('hidden');

            if (extractedList) {
                extractedList.innerHTML = results.map(item =>
                    `<li>
                        <span><strong>${item.name}</strong> - ${item.purpose}</span>
                        <span class="badge-time">${item.time}</span>
                    </li>`
                ).join('');
            }

            // Allow resetting
            const resetBtn = document.createElement('button');
            resetBtn.className = 'btn-primary';
            resetBtn.style.marginTop = '1rem';
            resetBtn.textContent = 'Upload Another';
            resetBtn.onclick = () => {
                uploadArea.classList.remove('hidden');
                if (uploadResult) uploadResult.classList.add('hidden');
                uploadArea.innerHTML = '<i class="fa-solid fa-cloud-arrow-up upload-icon"></i><p>Click or drag image to upload and extract medicines</p>';
                if (fileInput) fileInput.value = '';
            };
            if (uploadResult) uploadResult.appendChild(resetBtn);
            
            // Auto populate the prompt with the extracted medicines to make generating the schedule easier
            if (instructionInput) {
                const names = results.map(r => r.name).join(', ');
                instructionInput.value = `Please create a schedule for: ${names}`;
            }
        })
        .catch(err => {
            console.error("Upload error: ", err);
            // Revert the upload area and show an error alert
            uploadArea.innerHTML = '<i class="fa-solid fa-cloud-arrow-up upload-icon"></i><p>Click or drag image to upload and extract medicines</p>';
            if (fileInput) fileInput.value = '';
            alert(err.message || 'An error occurred while reading the document.');
        });
    }


    if (fileInput) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                handleUpload(fileInput.files[0]);
            }
        });
    }

    // Voice Input Simulation
    const voiceBtn = document.getElementById('voice-btn');
    const instructionInput = document.getElementById('instruction-input');

    if (voiceBtn && instructionInput) {
        voiceBtn.addEventListener('click', () => {
            if (voiceBtn.classList.contains('recording')) {
                voiceBtn.classList.remove('recording');
                voiceBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
            } else {
                voiceBtn.classList.add('recording');
                voiceBtn.innerHTML = '<i class="fa-solid fa-stop"></i>';
                instructionInput.placeholder = "Listening...";

                // Simulating speech to text
                setTimeout(() => {
                    if (voiceBtn.classList.contains('recording')) {
                        voiceBtn.classList.remove('recording');
                        voiceBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
                        instructionInput.value = "Take Paracetamol in the morning, Amoxicillin in the afternoon, and Vitamin D at night before bed.";
                    }
                }, 3000);
            }
        });
    }

    // Generate Schedule Simulation
    const generateBtn = document.getElementById('generate-btn');
    const generatedSchedule = document.getElementById('generated-schedule');
    const morningList = document.getElementById('morning-list');
    const afternoonList = document.getElementById('afternoon-list');
    const nightList = document.getElementById('night-list');
    const scheduleLang = document.getElementById('schedule-lang');

    const scheduleTranslations = {
        en: {
            morning: "Paracetamol (500mg) after breakfast",
            afternoon: "Amoxicillin (250mg) after lunch",
            night: "Vitamin D (1000 IU) before sleep"
        },
        hi: {
            morning: "नाश्ते के बाद पैरासिटामोल (500mg)",
            afternoon: "दोपहर के खाने के बाद अमोक्सिसिलिन (250mg)",
            night: "सोने से पहले विटामिन डी (1000 IU)"
        },
        kn: {
            morning: "ತಿಂಡಿಯ ನಂತರ ಪ್ಯಾರೆಸಿಟಮಾಲ್ (500mg)",
            afternoon: "ಊಟದ ನಂತರ ಅಮಾಕ್ಸಿಸಿಲಿನ್ (250mg)",
            night: "ಮಲಗುವ ಮುನ್ನ ವಿಟಮಿನ್ ಡಿ (1000 IU)"
        }
    };

    const refreshMedicineData = () => {
        fetch('/get_medicines')
            .then(res => res.json())
            .then(medicines => {
                updateIntakeTracker(medicines);
                updateMedicineHistory(medicines);
                updateMissedDoses(medicines);
            })
            .catch(console.error);
    };

    const getMedicinePurpose = (name) => {
        const lowerName = name.toLowerCase();
        if (lowerName.includes('paracetamol')) return 'taken for fever and body pain';
        if (lowerName.includes('amoxicillin')) return 'taken for bacterial infections';
        if (lowerName.includes('vitamin d')) return 'taken for bone health and immunity';
        if (lowerName.includes('dolo')) return 'taken for fever and pain relief';
        if (lowerName.includes('ibuprofen')) return 'taken for pain and inflammation';
        if (lowerName.includes('cetirizine')) return 'taken for allergy relief';
        if (lowerName.includes('pantoprazole')) return 'taken for acidity and gas';
        return 'taken as prescribed';
    };

    const cleanupMedicineName = (name) => {
        // Extract core name (usually first word or two, before "in the morning" etc)
        const parts = name.split(' ');
        const commonNames = ['paracetamol', 'amoxicillin', 'vitamin', 'dolo', 'ibuprofen', 'cetirizine', 'pantoprazole'];
        
        for (let part of parts) {
            if (commonNames.includes(part.toLowerCase())) {
                if (part.toLowerCase() === 'vitamin') return 'Vitamin D';
                return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
            }
        }
        return parts[0]; // Fallback to first word
    };

    const getTimeSlotThresholds = () => {
        return {
            'morning': 11,   // Until 11 AM
            'afternoon': 16, // Until 4 PM
            'evening': 20,   // Until 8 PM
            'night': 24      // Until midnight
        };
    };

    const getDoseStatus = (timeOfDay, isTaken, currentHour) => {
        const thresholds = getTimeSlotThresholds();
        const threshold = thresholds[timeOfDay] || 24;

        if (isTaken) return 'taken';
        if (currentHour >= threshold) return 'missed';
        return 'today';
    };

    const updateIntakeTracker = (medicines) => {
        const trackerList = document.querySelector('.tracker-list');
        if (!trackerList) return;

        // Check if we are on the dashboard or medicines page
        const isMedicinesPage = window.location.pathname.includes('medicines');
        const showActions = isMedicinesPage;

        if (!medicines || medicines.length === 0) {
            trackerList.innerHTML = '<div class="empty-state" style="padding: 2rem; text-align: center; color: var(--clr-slate); width: 100%;"><i class="fa-solid fa-pills" style="font-size: 2rem; margin-bottom: 1rem; display: block; opacity: 0.5;"></i><p>No medicines scheduled for today.</p></div>';
            return;
        }

        const now = new Date();
        const currentHour = now.getHours();
        const todayStr = now.toISOString().split('T')[0];
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];

        const categorized = {
            missed: [],
            today: [],
            tomorrow: []
        };

        medicines.forEach(item => {
            const todayKey = `taken_${item.id}_${todayStr}`;
            const isTakenToday = localStorage.getItem(todayKey) === 'true';
            
            const thresholds = getTimeSlotThresholds();
            const threshold = thresholds[item.time_of_day] || 24;

            if (isTakenToday) {
                categorized.today.push({ ...item, status: 'taken', isTomorrow: false });
            } else if (currentHour >= threshold) {
                // If the time is past 11:14pm (as user example), everything unticked for today is "Missed"
                // OR it's already "Tomorrow's" if it's very late.
                // The user said: "if the time is yet to come, keep it in todays schedule, if not put it into tomorrows schedule or if it is missed, create another tab"
                // Actually, if it's 11 PM, Morning/Afternoon/Evening are "Missed", Night is "Today" (if before 12).
                // If it's 11 PM, a Morning dose for "Tomorrow" is also relevant.
                
                categorized.missed.push({ ...item, status: 'missed', isTomorrow: false });
                // Also add to tomorrow's list because it recurs
                categorized.tomorrow.push({ ...item, status: 'pending', isTomorrow: true });
            } else {
                categorized.today.push({ ...item, status: 'pending', isTomorrow: false });
            }
        });

        // Special case: If it's very late (e.g. 11 PM), make tomorrow's doses visible
        if (currentHour >= 20) { // After 8 PM
            medicines.forEach(item => {
                if (!categorized.tomorrow.find(t => t.id === item.id)) {
                    categorized.tomorrow.push({ ...item, status: 'pending', isTomorrow: true });
                }
            });
        }

        const renderItems = (items, title, datePrefix) => {
            if (items.length === 0) return;
            
            const header = document.createElement('h5');
            header.style = 'margin: 1rem 0 0.5rem; font-size: 0.85rem; text-transform: uppercase; color: var(--clr-slate); letter-spacing: 0.05em;';
            header.innerText = title;
            trackerList.appendChild(header);

            items.forEach(item => {
                const storageKey = `taken_${item.id}_${datePrefix}`;
                const isTaken = localStorage.getItem(storageKey) === 'true';
                
                const timeSlot = (item.time_of_day || 'morning').toLowerCase();
                const timeColors = {
                    'morning': 'bg-primary-soft text-primary',
                    'afternoon': 'bg-amber-100 text-amber-700',
                    'evening': 'bg-orange-100 text-orange-700',
                    'night': 'bg-emerald-100 text-emerald-700'
                };
                const colorClass = timeColors[timeSlot] || 'bg-gray-100 text-gray-700';
                
                const cleanName = cleanupMedicineName(item.medicine_name);
                
                const itemDiv = document.createElement('div');
                itemDiv.className = 'tracker-item slide-up';
                itemDiv.style = isTaken ? 'opacity: 0.6;' : '';
                itemDiv.innerHTML = `
                    ${showActions ? `
                    <div class="mgt-actions">
                        <button class="mgt-btn edit" title="Move Time" data-id="${item.id}" data-current="${timeSlot}">
                            <i class="fa-solid fa-clock"></i>
                        </button>
                        <button class="mgt-btn delete" title="Remove Medicine" data-id="${item.id}" data-name="${cleanName}">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>` : ''}
                    <div class="tracker-info">
                        <h4 style="${isTaken ? 'text-decoration: line-through;' : ''}">${cleanName}</h4>
                        <p>${item.isTomorrow ? 'Tomorrow' : 'Scheduled'} for ${timeSlot}</p>
                    </div>
                    <div class="tracker-status">
                        <span class="badge ${colorClass}">${timeSlot}</span>
                        <label class="custom-checkbox">
                            <input type="checkbox" class="intake-checkbox" data-id="${item.id}" data-date="${datePrefix}" ${isTaken ? 'checked' : ''}>
                            <span class="checkmark"></span>
                        </label>
                    </div>
                `;
                trackerList.appendChild(itemDiv);

                // Attach management event listeners if visible
                if (showActions) {
                    const deleteBtn = itemDiv.querySelector('.mgt-btn.delete');
                    const editBtn = itemDiv.querySelector('.mgt-btn.edit');

                    deleteBtn.addEventListener('click', () => {
                        const medId = deleteBtn.dataset.id;
                        const medName = deleteBtn.dataset.name;
                        showDeleteModal(medId, medName);
                    });

                    editBtn.addEventListener('click', () => {
                       const medId = editBtn.dataset.id;
                       const currentSlot = editBtn.dataset.current;
                       toggleTimeEdit(itemDiv, medId, currentSlot);
                    });
                }
            });
        };

        trackerList.innerHTML = '';
        renderItems(categorized.missed, 'Missed from Today', todayStr);
        renderItems(categorized.today, 'Today', todayStr);
        if (currentHour >= 20) {
            renderItems(categorized.tomorrow, 'For Tomorrow', tomorrowStr);
        }

        let currentDeleteId = null;

        const showDeleteModal = (id, name) => {
            const modal = document.getElementById('mgt-modal');
            const confirmBtn = document.getElementById('modal-confirm');
            const cancelBtn = document.getElementById('modal-cancel');

            currentDeleteId = id;
            modal.classList.add('active');

            const closeModal = () => {
                modal.classList.remove('active');
                currentDeleteId = null;
            };

            // Remove existing listeners by cloning (safest way to clear anonymous/accumulated listeners)
            const newConfirmBtn = confirmBtn.cloneNode(true);
            const newCancelBtn = cancelBtn.cloneNode(true);
            confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
            cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

            newConfirmBtn.addEventListener('click', () => {
                if (!currentDeleteId) return;
                fetch(`/delete_medicine/${currentDeleteId}`, { method: 'DELETE' })
                    .then(res => res.json())
                    .then(data => {
                        if (data.success) {
                            refreshMedicineData();
                            closeModal();
                        }
                    })
                    .catch(err => {
                        console.error('Delete failed:', err);
                        closeModal();
                    });
            });

            newCancelBtn.addEventListener('click', closeModal);
            
            // Close on backdrop click
            modal.onclick = (e) => {
                if (e.target === modal) closeModal();
            };
        };

        const toggleTimeEdit = (container, id, current) => {
            const statusDiv = container.querySelector('.tracker-status');
            const slots = ['morning', 'afternoon', 'evening', 'night'];
            
            const select = document.createElement('select');
            select.className = 'time-selector';
            slots.forEach(slot => {
                const opt = document.createElement('option');
                opt.value = slot;
                opt.textContent = slot.charAt(0).toUpperCase() + slot.slice(1);
                opt.selected = slot === current;
                select.appendChild(opt);
            });

            const originalContent = statusDiv.innerHTML;
            statusDiv.innerHTML = '';
            statusDiv.appendChild(select);

            select.focus();
            select.addEventListener('change', () => {
                const newTime = select.value;
                fetch(`/update_medicine/${id}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ time_of_day: newTime })
                })
                .then(res => res.json())
                .then(data => {
                    if (data.success) refreshMedicineData();
                })
                .catch(() => {
                    statusDiv.innerHTML = originalContent;
                });
            });

            select.addEventListener('blur', () => {
                setTimeout(() => {
                    if (statusDiv.contains(select)) statusDiv.innerHTML = originalContent;
                }, 200);
            });
        };

        let allTodayTaken = categorized.today.every(item => {
             const key = `taken_${item.id}_${todayStr}`;
             return localStorage.getItem(key) === 'true';
        });

        if (allTodayTaken && categorized.today.length > 0) {
            const completionMsg = document.createElement('div');
            completionMsg.className = 'completion-card slide-up';
            completionMsg.style = 'margin-top: 1.5rem; padding: 1.5rem; background: var(--clr-bg-success); color: var(--clr-success); border-radius: 12px; text-align: center; font-weight: 600; border: 1px solid var(--clr-success-soft);';
            completionMsg.innerHTML = '<i class="fa-solid fa-cloud-sun" style="font-size: 2rem; display: block; margin-bottom: 0.5rem; opacity: 0.8;"></i><p>All medicines taken for today!</p><span style="font-size: 0.85rem; font-weight: 400; opacity: 0.8;">Focusing on tomorrow\'s schedule now.</span>';
            trackerList.appendChild(completionMsg);
        }

        // Reattach checkbox logic
        trackerList.querySelectorAll('.intake-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const medId = e.target.dataset.id;
                const targetDate = e.target.dataset.date;
                const isChecked = e.target.checked;
                
                localStorage.setItem(`taken_${medId}_${targetDate}`, isChecked);
                refreshMedicineData();
            });
        });
    };

    const updateMissedDoses = (medicines) => {
        const panel = document.getElementById('missed-doses-panel');
        const list = document.getElementById('missed-list');
        if (!panel || !list) return;

        const now = new Date();
        const currentHour = now.getHours();
        const datePrefix = now.toISOString().split('T')[0];

        const slotsOrder = { 'morning': 12, 'afternoon': 17, 'evening': 21, 'night': 24 };
        
        const missed = medicines.filter(item => {
            const isTaken = localStorage.getItem(`taken_${item.id}_${datePrefix}`) === 'true';
            const deadline = slotsOrder[item.time_of_day.toLowerCase()] || 0;
            return !isTaken && currentHour >= deadline;
        });

        if (missed.length > 0) {
            panel.classList.remove('hidden');
            panel.classList.add('active');
            list.innerHTML = missed.map(item => `
                <div class="missed-item">
                    <div>
                        <h4>${cleanupMedicineName(item.medicine_name)}</h4>
                        <p>Missed ${item.time_of_day} dosage</p>
                    </div>
                </div>
            `).join('');
        } else {
            panel.classList.add('hidden');
            panel.classList.remove('active');
        }
    };

    const updateMedicineHistory = (medicines) => {
        const historyTable = document.querySelector('.medicine-table tbody');
        if (!historyTable) return;

        if (!medicines || medicines.length === 0) {
            historyTable.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--clr-slate);">No prescription history available.</td></tr>';
            return;
        }

        historyTable.innerHTML = '';
        const isMedicinesPage = window.location.pathname.includes('medicines') || window.location.pathname.includes('history');

        medicines.forEach(item => {
            const cleanName = cleanupMedicineName(item.medicine_name);
            const purpose = getMedicinePurpose(item.medicine_name);
            const addedDate = item.created_at ? new Date(item.created_at).toLocaleDateString() : new Date().toLocaleDateString();
            
            historyTable.innerHTML += `
                <tr>
                    <td><strong>${cleanName}</strong></td>
                    <td>${purpose}</td>
                    <td>${addedDate}</td>
                    <td style="display: flex; gap: 10px; align-items: center;">
                        <span class="status-badge active" data-i18n="statusActive">Active</span>
                        ${isMedicinesPage ? `
                        <button class="mgt-btn delete table-action" data-id="${item.id}" data-name="${cleanName}" style="padding: 2px 8px; font-size: 0.7rem; display: flex;">
                            <i class="fa-solid fa-trash"></i>
                        </button>` : ''}
                    </td>
                </tr>
            `;
        });

        if (isMedicinesPage) {
            historyTable.querySelectorAll('.table-action.delete').forEach(btn => {
                btn.onclick = () => showDeleteModal(btn.dataset.id, btn.dataset.name);
            });
        }
    };

    if (generateBtn) {
        generateBtn.addEventListener('click', () => {
            if (!instructionInput.value.trim()) {
                instructionInput.value = "Take Paracetamol in the morning, Amoxicillin in the afternoon, and Vitamin D at night.";
            }

            const btnOriginalText = generateBtn.innerHTML;
            generateBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating...';

            fetch('/generate_schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ instructions: instructionInput.value })
            })
                .then(response => response.json())
                .then(data => {
                    const formatList = (arr) => {
                        if (arr && arr.length > 0) {
                            return arr.map(item => `
                                <li class="schedule-med-item" style="display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--clr-border-light);">
                                    <i class="fa-solid fa-circle-check" style="color: var(--clr-success); font-size: 0.9rem;"></i>
                                    <span>${item}</span>
                                </li>
                            `).join('');
                        } else {
                            return '<li style="color:#94a3b8; font-style: italic; list-style: none; padding: 8px 0;">None scheduled</li>';
                        }
                    };

                    morningList.innerHTML = formatList(data.morning);
                    afternoonList.innerHTML = formatList(data.afternoon || []);
                    nightList.innerHTML = formatList(data.night || []);

                    generatedSchedule.classList.remove('hidden');
                    // Smooth scroll to generated schedule
                    generatedSchedule.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    
                    generateBtn.innerHTML = btnOriginalText;

                    const savePromises = [];
                    Object.keys(data).forEach(timeOfDay => {
                        if (data[timeOfDay]) {
                            data[timeOfDay].forEach(med => {
                                const p = fetch('/save_medicine', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        medicine_name: med,
                                        time_of_day: timeOfDay,
                                        instructions: instructionInput.value
                                    })
                                });
                                savePromises.push(p);
                            });
                        }
                    });

                    Promise.all(savePromises).then(() => {
                        console.log("DEBUG: All medicines saved, refreshing data");
                        // Important: Reset instructions to prevent multi-save on refresh
                        // instructionInput.value = ''; 
                        refreshMedicineData();
                        if ("Notification" in window && Notification.permission === "granted") {
                            new Notification("Prescripto", {
                                body: "Your medicine schedule has been updated!",
                                icon: "assets/logo.png"
                            });
                        }
                    }).catch(err => {
                        console.error("DEBUG: Save promised failed", err);
                        refreshMedicineData(); // Refresh anyway to show what we have
                    });
                })
                .catch(err => {
                    console.error(err);
                    generateBtn.innerHTML = btnOriginalText;
                });
        });
    }

    // Initial load
    refreshMedicineData();
    // Intake Tracker Strike-through
    const checkboxes = document.querySelectorAll('.intake-checkbox');
    checkboxes.forEach(cb => {
        cb.addEventListener('change', (e) => {
            const trackerItem = e.target.closest('.tracker-item');
            if (e.target.checked) {
                trackerItem.style.opacity = '0.6';
                trackerItem.querySelector('h4').style.textDecoration = 'line-through';
            } else {
                trackerItem.style.opacity = '1';
                trackerItem.querySelector('h4').style.textDecoration = 'none';
            }
        });
    });

    // Update Date
    const dateSpan = document.getElementById('current-date');
    if (dateSpan) {
        const today = new Date();
        dateSpan.textContent = today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    // Search Bar filtering
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();

            // Filter History Table
            const rows = document.querySelectorAll('.medicine-table tbody tr');
            rows.forEach(row => {
                const medNameTd = row.querySelector('td:first-child');
                const descTd = row.querySelector('td:nth-child(2)');
                if (!medNameTd || !descTd) return;
                
                const medName = medNameTd.textContent.toLowerCase();
                const desc = descTd.textContent.toLowerCase();
                if (medName.includes(query) || desc.includes(query)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });

            // Filter Intake Tracker
            const trackerItems = document.querySelectorAll('.tracker-item');
            trackerItems.forEach(item => {
                const header = item.querySelector('h4');
                const p = item.querySelector('p');
                if (!header || !p) return;
                
                const itemName = header.textContent.toLowerCase();
                const itemDesc = p.textContent.toLowerCase();
                if (itemName.includes(query) || itemDesc.includes(query)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });

            // Filter Upload Extracted Medicines
            const extractedItems = document.querySelectorAll('#extracted-medicines li');
            extractedItems.forEach(item => {
                const text = item.textContent.toLowerCase();
                if (text.includes(query)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });

            // Filter Schedule Generator Lists
            const scheduleItems = document.querySelectorAll('.time-block ul li');
            scheduleItems.forEach(item => {
                const text = item.textContent.toLowerCase();
                // Avoid hiding the "None" placeholder
                if (text.trim() === 'none') {
                    item.style.display = '';
                    return;
                }
                
                if (text.includes(query)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }

    // Sidebar Active State handling (Now just closes the menu on mobile)
    const navLinks = document.querySelectorAll('.nav-links li');
    navLinks.forEach(item => {
        item.addEventListener('click', (e) => {
            // On mobile, close sidebar after clicking a link
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
            }
        });
    });

    // BMI Calculator Logic
    const calculateBmiBtn = document.getElementById('calculate-bmi-btn');
    if (calculateBmiBtn) {
        calculateBmiBtn.addEventListener('click', () => {
            const heightInput = document.getElementById('bmi-height').value;
            const weightInput = document.getElementById('bmi-weight').value;
            
            if (!heightInput || !weightInput) {
                alert("Please enter both height and weight to calculate BMI.");
                return;
            }
            
            // Height is expected in cm, convert to meters for formula
            const heightInMeters = parseFloat(heightInput) / 100;
            const weightInKg = parseFloat(weightInput);
            
            if (heightInMeters <= 0 || weightInKg <= 0) {
                alert("Please enter valid positive numbers.");
                return;
            }
            
            const bmi = weightInKg / (heightInMeters * heightInMeters);
            const roundedBmi = bmi.toFixed(1);
            
            let status = "";
            let color = "";
            let bgColor = "";
            
            if (bmi < 18.5) {
                status = "Underweight";
                color = "#0284c7"; // Blue
                bgColor = "#e0f2fe";
            } else if (bmi >= 18.5 && bmi < 24.9) {
                status = "Normal Weight";
                color = "#16a34a"; // Green
                bgColor = "#dcfce7";
            } else if (bmi >= 25 && bmi < 29.9) {
                status = "Overweight";
                color = "#ea580c"; // Orange
                bgColor = "#ffedd5";
            } else {
                status = "Obese";
                color = "#dc2626"; // Red
                bgColor = "#fee2e2";
            }
            
            // Update UI
            document.getElementById('bmi-placeholder').classList.add('hidden');
            const resultArea = document.getElementById('bmi-result');
            resultArea.classList.remove('hidden');
            
            document.getElementById('bmi-score').style.color = color;
            
            const statusBadge = document.getElementById('bmi-status');
            statusBadge.textContent = trans[status === "Normal Weight" ? "bmiStatusNormal" : "statusActive"]; // Simplified for now
            statusBadge.style.color = color;
            statusBadge.style.backgroundColor = bgColor;
        });
    }

    // UI Translation Dictionary
    const uiTranslations = {
        en: {
            // Settings Page
            settingsTitle: "Localization & Language Settings",
            displayLangLabel: "Display Language",
            displayLangDesc: "Choose the primary language for the application interface.",
            voiceLangLabel: "Voice Output Language",
            voiceLangDesc: "Select the language to be used for Text-to-Speech schedule reading.",
            testBtn: "Test",
            saveBtn: "Save Settings",
            // Sidebar Navigation
            navDashboard: "Dashboard",
            navUpload: "Upload Prescription",
            navMedicine: "Medicine List",
            navHistory: "Prescription History",
            navProfile: "Profile",
            navSettings: "Language Settings",
            // Dashboard & Global
            searchPlaceholder: "Search medicines, reminders...",
            dashboardTitle: "Healthcare Dashboard",
            statsPrescriptions: "Prescriptions Uploaded",
            statsMedicines: "Medicines Detected",
            statsCompliance: "Medicine Compliance",
            statsReminders: "Active Reminders",
            chartTitle: "Compliance & Upload Trends",
            chartDay: "Day",
            chartWeek: "Week",
            chartMonth: "Month",
            // Profile Page
            profileTitle: "Patient Profile Configuration",
            labelAge: "Age",
            labelGender: "Gender",
            labelBloodGroup: "Blood Group",
            labelHeightWeight: "Height / Weight",
            labelConditions: "Known Conditions",
            labelEmergency: "Emergency Contact",
            btnEditProfile: "Edit Profile Information",
            linkAccount: "Link Account",
            linkedAccount: "Linked Account",
            signInGoogle: "Sign in with Google",
            unitYears: "Years",
            // BMI Calculator
            bmiTitle: "BMI Calculator",
            labelHeight: "Height (cm)",
            labelWeight: "Weight (kg)",
            placeholderHeight: "e.g., 175",
            placeholderWeight: "e.g., 70",
            btnCalculateBmi: "Calculate BMI",
            bmiStatusNormal: "Normal Weight",
            bmiPlaceholderText: "Enter your height and weight to calculate your Body Mass Index.",
            // Schedule & Upload
            scheduleTitle: "Schedule Generator",
            scheduleDesc: "Type or speak your doctor's instructions to generate a schedule.",
            placeholderInstructions: "E.g., Take Paracetamol after breakfast and Vitamin D before bed...",
            btnGenerate: "Generate Medicine Schedule",
            yourSchedule: "Your Schedule",
            timeMorning: "Morning",
            timeAfternoon: "Afternoon",
            timeEvening: "Evening",
            timeNight: "Night",
            uploadTitle: "Upload Prescription",
            uploadDesc: "Click or drag image to upload and extract medicines",
            uploadFormats: "Supported formats: JPG, PNG, PDF (Max 10MB)",
            extractResult: "Extraction Result",
            btnUploadAnother: "Upload Another",
            // Intake Tracker
            trackerTitle: "Today's Intake Tracker",
            historyTitle: "Medicine History & Details",
            colMedicine: "Medicine",
            colDescription: "Description",
            colDate: "Date Added",
            colStatus: "Status",
            statusActive: "Active",
            statusPast: "Past",
            themeText: "Dark Mode",
            switchAccount: "Switch Account",
            helpText: "Help Center",
            feedbackText: "Feedback",
            logoutText: "Log Out"
        },
        hi: {
            settingsTitle: "स्थानीयकरण और भाषा सेटिंग्स",
            displayLangLabel: "प्रदर्शन भाषा",
            displayLangDesc: "एप्लिकेशन इंटरफ़ेस के लिए प्राथमिक भाषा चुनें।",
            voiceLangLabel: "आवाज़ आउटपुट भाषा",
            voiceLangDesc: "टेक्स्ट-टू-स्पीच शेड्यूल पढ़ने के लिए इस्तेमाल होने वाली भाषा चुनें।",
            testBtn: "परीक्षण",
            saveBtn: "सेटिंग्स सहेजें",
            navDashboard: "डैशबोर्ड",
            navUpload: "प्रिस्क्रिप्शन अपलोड करें",
            navMedicine: "दवाओं की सूची",
            navHistory: "प्रिस्क्रिप्शन का इतिहास",
            navProfile: "प्रोफ़ाइल",
            navSettings: "भाषा सेटिंग्स",
            searchPlaceholder: "दवाएं, रिमाइंडर खोजें...",
            dashboardTitle: "हेल्थकेयर डैशबोर्ड",
            statsPrescriptions: "अपलोड किए गए प्रिस्क्रिप्शन",
            statsMedicines: "मिली हुई दवाएं",
            statsCompliance: "दवा अनुपालन",
            statsReminders: "सक्रिय रिमाइंडर",
            chartTitle: "अनुपालन और अपलोड रुझान",
            chartDay: "दिन",
            chartWeek: "सप्ताह",
            chartMonth: "महीना",
            profileTitle: "रोगी प्रोफ़ाइल कॉन्फ़िगरेशन",
            labelAge: "आयु",
            labelGender: "लिंग",
            labelBloodGroup: "रक्त समूह",
            labelHeightWeight: "ऊंचाई / वजन",
            labelConditions: "ज्ञात स्थितियां",
            labelEmergency: "आपातकालीन संपर्क",
            btnEditProfile: "प्रोफ़ाइल जानकारी संपादित करें",
            linkAccount: "खाता लिंक करें",
            linkedAccount: "लिंक किया गया खाता",
            signInGoogle: "गूगल के साथ साइन इन करें",
            unitYears: "वर्ष",
            bmiTitle: "बीएमआई कैलकुलेटर",
            labelHeight: "ऊंचाई (सेमी)",
            labelWeight: "वजन (किलो)",
            placeholderHeight: "जैसे, 175",
            placeholderWeight: "जैसे, 70",
            btnCalculateBmi: "बीएमआई गणना करें",
            bmiStatusNormal: "सामान्य वजन",
            bmiPlaceholderText: "अपना बॉडी मास इंडेक्स गणना करने के लिए अपनी ऊंचाई और वजन दर्ज करें।",
            scheduleTitle: "शेड्यूल जनरेटर",
            scheduleDesc: "शेड्यूल बनाने के लिए अपने डॉक्टर के निर्देश टाइप करें या बोलें।",
            placeholderInstructions: "जैसे, नाश्ते के बाद पैरासिटामोल और सोने से पहले विटामिन डी लें...",
            btnGenerate: "दवा शेड्यूल बनाएं",
            yourSchedule: "आपका शेड्यूल",
            timeMorning: "सुबह",
            timeAfternoon: "दोपहर",
            timeEvening: "शाम",
            timeNight: "रात",
            uploadTitle: "प्रिस्क्रिप्शन अपलोड करें",
            uploadDesc: "दवाएं निकालने के लिए छवि अपलोड करें या खींचें",
            uploadFormats: "समर्थित प्रारूप: JPG, PNG, PDF (अधिकतम 10MB)",
            extractResult: "निकालने का परिणाम",
            btnUploadAnother: "दूसरा अपलोड करें",
            trackerTitle: "आज का सेवन ट्रैकर",
            historyTitle: "दवा इतिहास और विवरण",
            colMedicine: "दवा",
            colDescription: "विवरण",
            colDate: "जोड़ने की तारीख",
            colStatus: "स्थिति",
            statusActive: "सक्रिय",
            statusPast: "पुराना",
            themeText: "डार्क मोड",
            switchAccount: "खाता बदलें",
            helpText: "सहायता केंद्र",
            feedbackText: "प्रतिक्रिया",
            logoutText: "लॉग आउट"
        },
        kn: {
            settingsTitle: "ಸ್ಥಳೀಕರಣ ಮತ್ತು ಭಾಷಾ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
            displayLangLabel: "ಪ್ರದರ್ಶನ ಭಾಷೆ",
            displayLangDesc: "ಅಪ್ಲಿಕೇಶನ್ ಇಂಟರ್‌ಫೇಸ್‌ಗಾಗಿ ಪ್ರಾಥಮಿಕ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
            voiceLangLabel: "ಧ್ವನಿ ಔಟ್‌ಪುಟ್ ಭಾಷೆ",
            voiceLangDesc: "ಪಠ್ಯದಿಂದ-ಧ್ವನಿಗೆ ವೇಳಾಪಟ್ಟಿ ಓದುವಿಕೆಗಾಗಿ ಬಳಸಬೇಕಾದ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
            testBtn: "ಪರೀಕ್ಷೆ",
            saveBtn: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ",
            navDashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
            navUpload: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
            navMedicine: "ಔಷಧಿಗಳ ಪಟ್ಟಿ",
            navHistory: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಇತಿಹಾಸ",
            navProfile: "ಪ್ರೊಫೈಲ್",
            navSettings: "ಭಾಷಾ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
            searchPlaceholder: "ಔಷಧಿಗಳು, ಜ್ಞಾಪನೆಗಳನ್ನು ಹುಡುಕಿ...",
            dashboardTitle: "ಆರೋಗ್ಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
            statsPrescriptions: "ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ಗಳು",
            statsMedicines: "ಪತ್ತೆಯಾದ ಔಷಧಿಗಳು",
            statsCompliance: "ಔಷಧಿ ಪಾಲನೆ",
            statsReminders: "ಸಕ್ರಿಯ ಜ್ಞಾಪನೆಗಳು",
            chartTitle: "ಪಾಲನೆ ಮತ್ತು ಅಪ್‌ಲೋಡ್ ಪ್ರವೃತ್ತಿಗಳು",
            chartDay: "ದಿನ",
            chartWeek: "ವಾರ",
            chartMonth: "ತಿಂಗಳು",
            profileTitle: "ರೋಗಿಯ ಪ್ರೊಫೈಲ್ ಸಂರಚನೆ",
            labelAge: "ವಯಸ್ಸು",
            labelGender: "ಲಿಂಗ",
            labelBloodGroup: "ರಕ್ತದ ಗುಂಪು",
            labelHeightWeight: "ಎತ್ತರ / ತೂಕ",
            labelConditions: "ತಿಳಿದಿರುವ ಪರಿಸ್ಥಿತಿಗಳು",
            labelEmergency: "ತುರ್ತು ಸಂಪರ್ಕ",
            btnEditProfile: "ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿ ತಿದ್ದುಪಡಿ",
            linkAccount: "ಖಾತೆ ಸಂಪರ್ಕಿಸಿ",
            linkedAccount: "ಸಂಪರ್ಕಿತ ಖಾತೆ",
            signInGoogle: "ಗೂಗಲ್ ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ",
            unitYears: "ವರ್ಷಗಳು",
            bmiTitle: "ಬಿಎಂಐ ಕ್ಯಾಲ್ಕುಲೇಟರ್",
            labelHeight: "ಎತ್ತರ (ಸೆಂ.ಮೀ)",
            labelWeight: "ತೂಕ (ಕೆ.ಜಿ)",
            placeholderHeight: "ಉದಾ: 175",
            placeholderWeight: "ಉದಾ: 70",
            btnCalculateBmi: "ಬಿಎಂಐ ಲೆಕ್ಕಾಚಾರ ಮಾಡಿ",
            bmiStatusNormal: "ಸಾಮಾನ್ಯ ತೂಕ",
            bmiPlaceholderText: "ನಿಮ್ಮ ಬಾಡಿ ಮಾಸ್ ಇಂಡೆಕ್ಸ್ ಲೆಕ್ಕಾಚಾರ ಮಾಡಲು ನಿಮ್ಮ ಎತ್ತರ ಮತ್ತು ತೂಕವನ್ನು ನಮೂದಿಸಿ.",
            scheduleTitle: "ವೇಳಾಪಟ್ಟಿ ಜನರೇಟರ್",
            scheduleDesc: "ವೇಳಾಪಟ್ಟಿಯನ್ನು ರಚಿಸಲು ನಿಮ್ಮ ವೈದ್ಯರ ಸೂಚನೆಗಳನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ.",
            placeholderInstructions: "ಉದಾ: ತಿಂಡಿಯ ನಂತರ ಪ್ಯಾರಸಿಟಮಾಲ್ ಮತ್ತು ಮಲಗುವ ಮುನ್ನ ವಿಟಮಿನ್ ಡಿ ತೆಗೆದುಕೊಳ್ಳಿ...",
            btnGenerate: "ಔಷಧಿ ವೇಳಾಪಟ್ಟಿ ರಚಿಸಿ",
            yourSchedule: "ನಿಮ್ಮ ವೇಳಾಪಟ್ಟಿ",
            timeMorning: "ಬೆಳಿಗ್ಗೆ",
            timeAfternoon: "ಮಧ್ಯಾಹ್ನ",
            timeEvening: "ಸಂಜೆ",
            timeNight: "ರಾತ್ರಿ",
            uploadTitle: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
            uploadDesc: "ಔಷಧಿಗಳನ್ನು ಹೊರತೆಗೆಯಲು ಚಿತ್ರವನ್ನು ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಎಳೆಯಿರಿ",
            uploadFormats: "ಬೆಂಬಲಿತ ಸ್ವರೂಪಗಳು: JPG, PNG, PDF (ಗರಿಷ್ಠ 10MB)",
            extractResult: "ಹೊರತೆಗೆದ ಫಲಿತಾಂಶ",
            btnUploadAnother: "ಮತ್ತೊಂದು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
            trackerTitle: "ಇಂದಿನ ಸೇವನೆ ಟ್ರ್ಯಾಕರ್",
            historyTitle: "ಔಷಧಿ ಇತಿಹಾಸ ಮತ್ತು ವಿವರಗಳು",
            colMedicine: "ಔಷಧಿ",
            colDescription: "ವಿವರಣೆ",
            colDate: "ಸೇರಿಸಲಾದ ದಿನಾಂಕ",
            colStatus: "ಸ್ಥಿತಿ",
            statusActive: "ಸಕ್ರಿಯ",
            statusPast: "ಹಳೆಯದು",
            themeText: "ಡಾರ್ಕ್ ಮೋಡ್",
            switchAccount: "ಖಾತೆ ಬದಲಿಸಿ",
            helpText: "ಸಹಾಯ ಕೇಂದ್ರ",
            feedbackText: "ಅಭಿಪ್ರಾಯ",
            logoutText: "ಲಾಗ್ ಔಟ್"
        },
        ta: {
            settingsTitle: "உள்ளூர்மயமாக்கல் மற்றும் மொழி அமைப்புகள்",
            displayLangLabel: "காட்சி மொழி",
            displayLangDesc: "பயன்பாட்டு இடைமுகத்திற்கான முதன்மை மொழியைத் தேர்வுசெய்க.",
            voiceLangLabel: "குரல் வெளியீட்டு மொழி",
            voiceLangDesc: "உரை-க்கு-குரல் அட்டவணை வாசிப்புக்கு பயன்படுத்த வேண்டிய மொழியைத் தேர்ந்தெடுக்கவும்.",
            testBtn: "சோதனை",
            saveBtn: "அமைப்புகளைச் சேமி",
            navDashboard: "டாஷ்போர்டு",
            navUpload: "மருந்து சீட்டை பதிவேற்றவும்",
            navMedicine: "மருந்துகளின் பட்டியல்",
            navHistory: "மருந்து சீட்டு வரலாறு",
            navProfile: "சுயவிவரம்",
            navSettings: "மொழி அமைப்புகள்",
            searchPlaceholder: "மருந்துகள், நினைவூட்டல்களைத் தேடுங்கள்...",
            dashboardTitle: "சுகாதார டாஷ்போர்டு",
            statsPrescriptions: "பதிவேற்றப்பட்ட மருந்து சீட்டுகள்",
            statsMedicines: "கண்டறியப்பட்ட மருந்துகள்",
            statsCompliance: "மருந்து இணக்கம்",
            statsReminders: "செயலில் உள்ள நினைவூட்டல்கள்",
            chartTitle: "இணக்கம் மற்றும் பதிவேற்ற போக்குகள்",
            chartDay: "நாள்",
            chartWeek: "வாரம்",
            chartMonth: "மாதம்",
            profileTitle: "நோயாளி சுயவிவர கட்டமைப்பு",
            labelAge: "வயது",
            labelGender: "பாலினம்",
            labelBloodGroup: "இரத்த வகை",
            labelHeightWeight: "உயரம் / எடை",
            labelConditions: "அறிந்த பாதிப்புகள்",
            labelEmergency: "அவசர தொடர்பு",
            btnEditProfile: "சுயவிவர தகவலைத் திருத்தவும்",
            linkAccount: "கணக்கை இணைக்கவும்",
            linkedAccount: "இணைக்கப்பட்ட கணக்கு",
            signInGoogle: "கூகிள் மூலம் உள்நுழைக",
            unitYears: "ஆண்டுகள்",
            bmiTitle: "பிஎம்ஐ கால்குலேட்டர்",
            labelHeight: "உயரம் (செ.மீ)",
            labelWeight: "எடை (கி.கி)",
            placeholderHeight: "உதாரணம்: 175",
            placeholderWeight: "உதாரணம்: 70",
            btnCalculateBmi: "பிஎம்ஐ கணக்கிடுங்கள்",
            bmiStatusNormal: "சாதாரண எடை",
            bmiPlaceholderText: "உங்கள் உடல் நிறை குறியீட்டைக் கணக்கிட உங்கள் உயரம் மற்றும் எடையை உள்ளிடவும்.",
            scheduleTitle: "அட்டவணை உருவாக்கி",
            scheduleDesc: "அட்டவணையை உருவாக்க உங்கள் மருத்துவரின் வழிமுறைகளைத் தட்டச்சு செய்யவும் அல்லது பேசவும்.",
            placeholderInstructions: "உதாரணம்: காலை உணவிற்குப் பிறகு பாராசிட்டமால் மற்றும் தூங்குவதற்கு முன் வைட்டமின் ಡಿ ತೆಗೆದುಕೊಳ್ಳಿ...",
            btnGenerate: "மருந்து அட்டவணையை உருவாக்கு",
            yourSchedule: "உங்கள் அட்டவணை",
            timeMorning: "காலை",
            timeAfternoon: "மதியம்",
            timeEvening: "மாலை",
            timeNight: "இரவு",
            uploadTitle: "மருந்து சீட்டை பதிவேற்றவும்",
            uploadDesc: "மருந்துகளை பிரித்தெடுக்க படத்தை அப்லோட் செய்யவும் அல்லது இழுக்கவும்",
            uploadFormats: "ஆதரிக்கப்படும் வடிவங்கள்: JPG, PNG, PDF (அதிகபட்சம் 10MB)",
            extractResult: "பிரித்தெடுத்த முடிவு",
            btnUploadAnother: "மற்றொன்றை பதிவேற்றவும்",
            trackerTitle: "இன்றைய உட்கொள்ளல் டிராக்கர்",
            historyTitle: "மருந்து வரலாறு மற்றும் விவரங்கள்",
            colMedicine: "மருந்து",
            colDescription: "விளக்கம்",
            colDate: "சேர்க்கப்பட்ட தேதி",
            colStatus: "நிலை",
            statusActive: "செயலில்",
            statusPast: "கடந்த காலம்",
            themeText: "டார்க் பயன்முறை",
            switchAccount: "கணக்கை மாற்றவும்",
            helpText: "உதவி மையம்",
            feedbackText: "கருத்து",
            logoutText: "வெளியேறு"
        },
        te: {
            settingsTitle: "స్థానికీకరణ మరియు భాషా సెట్ంగ్‌లు",
            displayLangLabel: "ప్రదర్శన భాష",
            displayLangDesc: "అప్లికేషన్ ఇంటర్‌ఫేస్ కోసం ప్రాథమిక భాషను ఎంచుకోండి.",
            voiceLangLabel: "వాయిస్ అవుట్‌పుట్ భాష",
            voiceLangDesc: "టెక్స్ట్-టు-స్పీచ్ షెడ్యూల్ చదవడానికి ఉపయోగించాల్సిన భాషను ఎంచుకోండి.",
            testBtn: "పరీక్ష",
            saveBtn: "సెట్టింగ్‌లను సేవ్ చేయండి",
            navDashboard: "డ్యాష్‌బోర్డ్",
            navUpload: "ప్రిస్క్రిప్షన్ అప్‌లోడ్ చేయండి",
            navMedicine: "మందుల జాబితా",
            navHistory: "ప్రిస్క్రిప్షన్ చరిత్ర",
            navProfile: "ప్రొఫైల్",
            navSettings: "భాషా సెట్టింగ్‌లు",
            searchPlaceholder: "మందులు, రిమైండర్‌ల కోసం వెతకండి...",
            dashboardTitle: "హెల్త్‌కేర్ డ్యాష్‌బోర్డ్",
            statsPrescriptions: "అప్‌లోడ్ చేసిన ప్రిస్క్రిప్షన్లు",
            statsMedicines: "గుర్తించిన మందులు",
            statsCompliance: "మందుల వాడకం క్రమబద్ధత",
            statsReminders: "యాక్టివ్ రిమైండర్‌లు",
            chartTitle: "క్రమబద్ధత మరియు అప్‌లోడ్ ట్రెండ్‌లు",
            chartDay: "రోజు",
            chartWeek: "వారం",
            chartMonth: "నెల",
            profileTitle: "పేషెంట్ ప్రొఫైల్ కాన్ఫిగరేషన్",
            labelAge: "వయస్సు",
            labelGender: "లింగం",
            labelBloodGroup: "బ్లడ్ గ్రూప్",
            labelHeightWeight: "ఎత్తు / బరువు",
            labelConditions: "తెలిసిన ఆరోగ్య పరిస్థితులు",
            labelEmergency: "ఎమర్జెన్సీ కాంటాక్ట్",
            btnEditProfile: "ప్రొఫైల్ సమాచారాన్ని సవరించండి",
            linkAccount: "ఖాతాను లింక్ చేయండి",
            linkedAccount: "లింక్ చేసిన ఖాతా",
            signInGoogle: "గూగుల్‌తో సైన్ ఇన్ చేయండి",
            unitYears: "సంవత్సరాలు",
            bmiTitle: "BMI కాలిక్యులేటర్",
            labelHeight: "ఎత్తు (సెం.మీ)",
            labelWeight: "బరువు (కేజీలు)",
            placeholderHeight: "ఉదా: 175",
            placeholderWeight: "ఉదా: 70",
            btnCalculateBmi: "BMI లెక్కించండి",
            bmiStatusNormal: "సాధారణ బరువు",
            bmiPlaceholderText: "మీ బాడీ మాస్ ఇండెక్స్ లెక్కించడానికి మీ ఎత్తు మరియు బరువును నమోదు చేయండి.",
            scheduleTitle: "షెడ్యూల్ జనరేటర్",
            scheduleDesc: "షెడ్యూల్ రూపొందించడానికి మీ డాక్టర్ సూచనలను టైప్ చేయండి లేదా మాట్లాడండి.",
            placeholderInstructions: "ఉదా: బ్రేక్‌ఫాస్ట్ తర్వాత పారాసెటమాల్ మరియు పడుకునే ముందు విటమిన్ డి తీసుకోండి...",
            btnGenerate: "మెడిసిన్ షెడ్యూల్ రూపొందించు",
            yourSchedule: "మీ షెడ్యూల్",
            timeMorning: "ఉదయం",
            timeAfternoon: "మధ్యాహ్నం",
            timeEvening: "సాయంత్రం",
            timeNight: "రాత్రి",
            uploadTitle: "ప్రిస్క్రిప్షన్ అప్‌లోడ్ చేయండి",
            uploadDesc: "మందులను సేకరించడానికి చిత్రాన్ని అప్‌లోడ్ చేయండి లేదా ఇక్కడకు లాగండి",
            uploadFormats: "సపోర్టెడ్ ఫార్మాట్లు: JPG, PNG, PDF (గరిష్టంగా 10MB)",
            extractResult: "సేకరించిన ఫలితం",
            btnUploadAnother: "మరొకటి అప్‌లోడ్ చేయండి",
            trackerTitle: "నేటి మందుల ట్రాకర్",
            historyTitle: "మెడిసిన్ హిస్టరీ & వివరాలు",
            colMedicine: "మెడిసిన్",
            colDescription: "వివరణ",
            colDate: "జోడించిన తేదీ",
            colStatus: "స్టేటస్",
            statusActive: "యాక్టివ్",
            statusPast: "గతంలో",
            themeText: "డార్క్ మోడ్",
            switchAccount: "ఖాతాను మార్చండి",
            helpText: "సహాయ కేంద్రం",
            feedbackText: "అభిప్రాయం",
            logoutText: "లాగ్ అవుట్"
        }
    };

    function applyTranslations(lang) {
        if (!uiTranslations[lang]) return;
        const trans = uiTranslations[lang];
        
        // Translate text content
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (trans[key]) {
                el.textContent = trans[key];
            }
        });

        // Translate placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (trans[key]) {
                el.placeholder = trans[key];
            }
        });
        
        // Sync all language selectors
        const globalLang = document.getElementById('global-lang');
        const pageLangSelector = document.getElementById('page-lang-selector');
        const schedLangEl = document.getElementById('schedule-lang');
        const dropdownLangEl = document.getElementById('dropdown-lang');
        
        if (globalLang && globalLang.value !== lang) globalLang.value = lang;
        if (pageLangSelector && pageLangSelector.value !== lang) pageLangSelector.value = lang;
        if (schedLangEl && schedLangEl.value !== lang) schedLangEl.value = lang;
        if (dropdownLangEl && dropdownLangEl.value !== lang) dropdownLangEl.value = lang;

        // Save language selection globally
        localStorage.setItem('prescripto_lang', lang);
    }

    // Apply saved language on load
    const savedLang = localStorage.getItem('prescripto_lang') || 'en';
    applyTranslations(savedLang);

    // Language selector change events
    const pageLangSelector = document.getElementById('page-lang-selector');
    if (pageLangSelector) {
        pageLangSelector.addEventListener('change', (e) => {
            applyTranslations(e.target.value);
        });
    }

    // Global Language syncing
    const globalLang = document.getElementById('global-lang');
    if (globalLang) {
        globalLang.addEventListener('change', (e) => {
            const newLang = e.target.value;
            applyTranslations(newLang);
            // Sync with backend async
            fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ language_setting: newLang })
            }).catch(console.error);
        });
    }

    // -- USER AUTHENTICATION & DATA FETCHING --
    const isPublicPage = currentPath === '/' || currentPath === '/welcome.html' || currentPath === '/login' || currentPath === '/login.html';
    
    if (!isPublicPage) {
        fetch('/api/me')
            .then(res => {
                if (res.status === 401 || res.status === 403) {
                    window.location.href = '/login';
                    throw new Error('Not logged in');
                }
                return res.json();
            })
            .then(data => {
                if (data && data.user) {
                    const user = data.user;
                    
                    // Update all avatars and profile images with initials
                    const avatars = document.querySelectorAll('.avatar, .profile-img-large');
                    avatars.forEach(avatar => {
                        const nameForUrl = encodeURIComponent(user.name || user.username || 'User');
                        const size = avatar.classList.contains('profile-img-large') ? 200 : 100;
                        avatar.src = `https://ui-avatars.com/api/?name=${nameForUrl}&background=e0f2fe&color=0284c7&size=${size}`;
                    });

                    // Update side-panel profile information globally
                    const nameVal = user.name || user.username || 'User';
                    const sideName = document.getElementById('side-profile-name');
                    if (sideName) sideName.textContent = nameVal;
                    
                    const sideAge = document.getElementById('side-profile-age');
                    if (sideAge) sideAge.textContent = user.age ? `${user.age} Years` : 'N/A';
                    
                    const sideGender = document.getElementById('side-profile-gender');
                    if (sideGender) sideGender.textContent = user.gender || 'N/A';
                    
                    const sideConditions = document.getElementById('side-profile-conditions');
                    if (sideConditions) sideConditions.textContent = user.conditions || 'None recorded';

                    // Update any other h2 or headers that might have hardcoded names in side panels
                    document.querySelectorAll('.profile-details .info h2').forEach(h2 => {
                        if (h2.textContent === 'John Doe' || h2.textContent === 'Loading...') {
                            h2.textContent = nameVal;
                        }
                    });
                    
                    // Populate Profile Page if we are on it
                    if (currentPath === '/profile' || currentPath === '/profile.html') {
                        const profileDisplayName = document.getElementById('profile-display-name');
                        if (profileDisplayName) profileDisplayName.textContent = nameVal;
                        document.getElementById('profile-display-age').textContent = user.age ? `${user.age} Years` : 'N/A';
                        document.getElementById('profile-display-gender').textContent = user.gender || 'N/A';
                        document.getElementById('profile-display-blood').textContent = user.blood_group || 'N/A';
                        document.getElementById('profile-display-height-weight').textContent = user.height_weight || 'N/A';
                        
                        // Parse conditions
                        const conditionsContainer = document.getElementById('profile-display-conditions');
                        conditionsContainer.innerHTML = '';
                        if (user.conditions) {
                            user.conditions.split(',').forEach(cond => {
                                if (cond.trim()) {
                                    conditionsContainer.innerHTML += `<span style="background: var(--clr-light-blue); color: var(--clr-blue); padding: 0.5rem 1rem; border-radius: 20px; font-weight: 600;">${cond.trim()}</span>`;
                                }
                            });
                        } else {
                            conditionsContainer.innerHTML = '<span>None recorded</span>';
                        }
                        
                        document.getElementById('profile-display-emergency').textContent = user.emergency_contact || 'N/A';
                        
                        // Setup the Edit Form values
                        document.getElementById('edit-name').value = user.name || '';
                        document.getElementById('edit-age').value = user.age || '';
                        document.getElementById('edit-gender').value = user.gender || '';
                        document.getElementById('edit-blood').value = user.blood_group || '';
                        document.getElementById('edit-height-weight').value = user.height_weight || '';
                        document.getElementById('edit-conditions').value = user.conditions || '';
                        document.getElementById('edit-emergency').value = user.emergency_contact || '';
                    }

                    // Apply the language setting from the database, unless a local one was explicitly toggled
                     if (user.language_setting && user.language_setting !== (localStorage.getItem('prescripto_lang') || 'en')) {
                        applyTranslations(user.language_setting);
                    }

                    // Update dropdown user info
                    const dropdownName = document.getElementById('dropdown-user-name');
                    if (dropdownName) dropdownName.textContent = nameVal;
                }
            })
            .catch(console.error);
    }

    // -- PROFILE DROPDOWN LOGIC --
    const profileTrigger = document.getElementById('profile-trigger');
    const profileDropdown = document.getElementById('profile-dropdown');
    
    if (profileTrigger && profileDropdown) {
        profileTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            profileTrigger.classList.toggle('active');
            profileDropdown.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (!profileTrigger.contains(e.target) && !profileDropdown.contains(e.target)) {
                profileTrigger.classList.remove('active');
                profileDropdown.classList.remove('active');
            }
        });

        // Theme Toggle Action
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', (e) => {
                const isDark = document.body.classList.contains('dark-mode');
                setTheme(isDark ? 'light' : 'dark');
            });
        }

        // Dropdown Language Selector
        const dropdownLang = document.getElementById('dropdown-lang');
        if (dropdownLang) {
            // Set initial value
            dropdownLang.value = localStorage.getItem('prescripto_lang') || 'en';
            
            dropdownLang.addEventListener('change', (e) => {
                const newLang = e.target.value;
                localStorage.setItem('prescripto_lang', newLang);
                applyTranslations(newLang);
                
                // Update language in DB if logged in
                fetch('/api/profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ language_setting: newLang })
                }).catch(console.error);
            });
        }

        // Help & Feedback
        const helpBtn = document.getElementById('help-btn');
        const feedbackBtn = document.getElementById('feedback-btn');

        if (helpBtn) {
            helpBtn.addEventListener('click', (e) => {
                e.preventDefault();
                alert("Prescripto Help Center: \n1. Use the Schedule Generator by typing instructions.\n2. Upload clear photos of prescriptions for extraction.\n3. Mark medicines as taken in the Intake Tracker.\nFor more assistance, contact support@prescripto.com");
            });
        }

        if (feedbackBtn) {
            feedbackBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const feedback = prompt("We value your feedback! Please tell us how we can improve Prescripto:");
                if (feedback) {
                    alert("Thank you for your feedback! Our team will review it.");
                }
            });
        }
    }

    // Toggle logic for Edit Profile
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const profileDisplay = document.getElementById('profile-display');
    const profileEditForm = document.getElementById('profile-edit-form');

    if (editProfileBtn && cancelEditBtn && profileDisplay && profileEditForm) {
        editProfileBtn.addEventListener('click', () => {
            profileDisplay.style.display = 'none';
            profileEditForm.style.display = 'block';
        });

        cancelEditBtn.addEventListener('click', () => {
            profileEditForm.style.display = 'none';
            profileDisplay.style.display = 'flex';
        });

        profileEditForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const payload = {
                name: document.getElementById('edit-name').value,
                age: document.getElementById('edit-age').value,
                gender: document.getElementById('edit-gender').value,
                blood_group: document.getElementById('edit-blood').value,
                height_weight: document.getElementById('edit-height-weight').value,
                conditions: document.getElementById('edit-conditions').value,
                emergency_contact: document.getElementById('edit-emergency').value,
            };

            const btn = document.getElementById('save-edit-btn');
            const originalText = btn.textContent;
            btn.textContent = 'Saving...';

            fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    window.location.reload();
                } else {
                    alert('Error saving profile');
                    btn.textContent = originalText;
                }
            })
            .catch(err => {
                console.error(err);
                alert('Connection error');
                btn.textContent = originalText;
            });
        });
    }

    // Handle logout button natively rather than placeholder
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        // Change onclick behavior to actual logout
        const newLogout = logoutBtn.cloneNode(true);
        logoutBtn.parentNode.replaceChild(newLogout, logoutBtn);
        newLogout.addEventListener('click', () => {
            window.location.href = '/api/logout';
        });
        newLogout.innerHTML = '<i class="fa-solid fa-arrow-right-from-bracket"></i> Log Out';
        newLogout.id = 'btn-logout'; // preserve ID
    }

    // -- NOTIFICATION & REMINDER LOGIC --
    const notifyBtn = document.getElementById('enable-notifications-btn');
    if (notifyBtn) {
        // Update button state based on current permission
        if (Notification.permission === 'granted') {
            notifyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Notifications Enabled';
            notifyBtn.style.background = '#dcfce7';
            notifyBtn.style.color = '#16a34a';
            notifyBtn.style.borderColor = '#16a34a';
        }

        notifyBtn.addEventListener('click', () => {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    notifyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Notifications Enabled';
                    notifyBtn.style.background = '#dcfce7';
                    notifyBtn.style.color = '#16a34a';
                    notifyBtn.style.borderColor = '#16a34a';
                    new Notification("Prescripto", { body: "You will now receive medicine reminders!", icon: 'assets/logo.png' });
                } else if (permission === 'denied') {
                    alert("Notification permission denied. Please enable them in your browser settings to receive reminders.");
                }
            });
        });
    }

    // Checking for due medicines
    const checkReminders = () => {
        if (Notification.permission !== 'granted') return;

        fetch('/get_medicines')
            .then(res => res.json())
            .then(medicines => {
                const now = new Date();
                const currentHour = now.getHours();
                const currentDay = now.toDateString();

                // Simple mapping of slots to hours
                const slots = {
                    'morning': 8,
                    'afternoon': 13,
                    'evening': 18,
                    'night': 21
                };

                medicines.forEach(med => {
                    const slotName = med.time_of_day.toLowerCase();
                    const targetHour = slots[slotName];
                    
                    if (targetHour === undefined) return;

                    // If current hour matches the target hour
                    // and we haven't notified for this medicine today yet
                    const notificationKey = `notified_${med.id}_${currentDay}`;
                    
                    if (currentHour === targetHour && !localStorage.getItem(notificationKey)) {
                        new Notification("Medicine Reminder", {
                            body: `It's time to take your ${med.medicine_name}.`,
                            icon: 'assets/logo.png',
                            badge: 'assets/logo.png'
                        });
                        localStorage.setItem(notificationKey, 'true');
                    }
                });
            })
            .catch(err => console.log("Checking reminders skipped (user might not be logged in or server down)"));
    };

    // Check once a minute
    setInterval(checkReminders, 60000);
    // Also check shortly after load
    if (Notification.permission === 'granted') {
        setTimeout(checkReminders, 3000);
    }
});
