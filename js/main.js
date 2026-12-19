// Функція приймає текст і розмір шрифту та показує повідомлення користувачу.
function printTextWithSize(textLine, textSize) {
    const output = document.getElementById('size-message');

    if (!output) {
        return;
    }

    output.textContent = textLine;
    output.style.fontSize = textSize + 'px';
}

function setCookie(name, value, days) {
    const seconds = days * 24 * 60 * 60;
    document.cookie = name + '=' + encodeURIComponent(value) +
        '; path=/; max-age=' + seconds + '; SameSite=Lax';
}

function getCookie(name) {
    const parts = document.cookie.split(';');

    for (let i = 0; i < parts.length; i++) {
        const item = parts[i].trim().split('=');

        if (item[0] === name) {
            return decodeURIComponent(item[1]);
        }
    }

    return '';
}

function readStoredArray(key, defaultValue) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return Array.isArray(saved) ? saved : defaultValue;
    } catch (error) {
        return defaultValue;
    }
}

// За умовою створено дві функції, але для списку учасників
// використовується лише сортування за зростом.
function sortByName(items) {
    return items.sort(function (first, second) {
        return first.name.localeCompare(second.name, 'uk');
    });
}

function sortByHeight(items) {
    return items.sort(function (first, second) {
        return second.height - first.height;
    });
}

document.addEventListener('DOMContentLoaded', function () {
    initClock();
    initReadingTools();
    initAttentionTrainer();
    initWipeEffect();
    initTooltip();
    createCalendar();
    showParticipants();
    initNotebook();
    initCountdown();
    initMistBuilder();
    initStudyProgress();
    initCourseForm();
    initReadinessDashboard();
});

function initClock() {
    const clock = document.getElementById('text-clock');

    if (!clock) {
        return;
    }

    function showTime() {
        const now = new Date();
        clock.textContent = now.toLocaleTimeString('uk-UA');
    }

    showTime();
    window.setInterval(showTime, 1000);
}

function initReadingTools() {
    const navigation = document.querySelector('.site-nav');

    if (!navigation) {
        return;
    }

    const tools = document.createElement('section');
    tools.className = 'reader-tools';
    tools.setAttribute('aria-label', 'Налаштування читання');
    tools.innerHTML =
        '<div class="reader-tools__inner">' +
            '<strong class="reader-tools__label">Розмір тексту:</strong>' +
            '<button class="reader-tools__button size-message-button" data-message-size="14" type="button">Компактний</button>' +
            '<button class="reader-tools__button size-message-button" data-message-size="16" type="button">Звичайний</button>' +
            '<button class="reader-tools__button size-message-button" data-message-size="18" type="button">Великий</button>' +
            '<button class="reader-tools__button" id="font-decrease" type="button" aria-label="Зменшити текст">A−</button>' +
            '<button class="reader-tools__button" id="font-increase" type="button" aria-label="Збільшити текст">A+</button>' +
            '<button class="reader-tools__button reader-tools__button--plain" id="normalize-paragraphs" type="button">Стандартний вигляд</button>' +
            '<span class="reader-tools__status" id="size-message" aria-live="polite"></span>' +
        '</div>';

    navigation.insertAdjacentElement('afterend', tools);

    const decreaseButton = document.getElementById('font-decrease');
    const increaseButton = document.getElementById('font-increase');
    const normalizeButton = document.getElementById('normalize-paragraphs');
    const messageButtons = document.querySelectorAll('.size-message-button');
    let savedSize = parseInt(getCookie('trainingFontSize'), 10);

    if (!savedSize) {
        savedSize = parseInt(localStorage.getItem('trainingFontSize'), 10) || 16;
    }

    applyReadingSize(savedSize, false);
    printTextWithSize('Обрано ' + savedSize + ' px', savedSize);

    for (let i = 0; i < messageButtons.length; i++) {
        messageButtons[i].addEventListener('click', function () {
            savedSize = parseInt(this.dataset.messageSize, 10);
            applyReadingSize(savedSize, true);
            saveFontSize(savedSize);
            printTextWithSize('Обрано ' + savedSize + ' px', savedSize);
        });
    }

    decreaseButton.addEventListener('click', function () {
        savedSize = Math.max(savedSize - 1, 12);
        applyReadingSize(savedSize, true);
        saveFontSize(savedSize);
        printTextWithSize('Обрано ' + savedSize + ' px', savedSize);
    });

    increaseButton.addEventListener('click', function () {
        savedSize = Math.min(savedSize + 1, 22);
        applyReadingSize(savedSize, true);
        saveFontSize(savedSize);
        printTextWithSize('Обрано ' + savedSize + ' px', savedSize);
    });

    normalizeButton.addEventListener('click', function () {
        const paragraphs = document.getElementsByTagName('p');

        for (let i = 0; i < paragraphs.length; i++) {
            paragraphs[i].setAttribute('style', 'font-size: 15px;');
        }

        savedSize = 15;
        saveFontSize(savedSize);
        printTextWithSize('Абзаци повернено до стандартного вигляду', 15);
    });

    function applyReadingSize(size, clearParagraphStyles) {
        document.documentElement.style.setProperty('--reading-size', size + 'px');

        if (clearParagraphStyles) {
            const paragraphs = document.getElementsByTagName('p');

            for (let i = 0; i < paragraphs.length; i++) {
                paragraphs[i].style.removeProperty('font-size');

                if (paragraphs[i].getAttribute('style') === '') {
                    paragraphs[i].removeAttribute('style');
                }
            }
        }
    }

    function saveFontSize(size) {
        setCookie('trainingFontSize', size, 365);
        localStorage.setItem('trainingFontSize', size);
    }
}

function initAttentionTrainer() {
    const area = document.getElementById('jump-area');
    const picture = document.getElementById('jumping-image');
    const startButton = document.getElementById('start-search');
    const stopButton = document.getElementById('stop-search');
    const resetButton = document.getElementById('reset-search');
    const score = document.getElementById('search-score');
    const status = document.getElementById('search-status');

    if (!area || !picture || !startButton || !stopButton || !resetButton) {
        return;
    }

    let moveTimer = null;
    let hits = 0;
    let totalReaction = 0;
    let lastMoveTime = 0;

    function movePicture() {
        const maxLeft = Math.max(0, area.clientWidth - picture.offsetWidth);
        const maxTop = Math.max(0, area.clientHeight - picture.offsetHeight);
        const randomLeft = Math.floor(Math.random() * (maxLeft + 1));
        const randomTop = Math.floor(Math.random() * (maxTop + 1));

        picture.style.left = randomLeft + 'px';
        picture.style.top = randomTop + 'px';
        lastMoveTime = Date.now();
    }

    function showScore() {
        let average = 0;

        if (hits > 0) {
            average = Math.round(totalReaction / hits);
        }

        score.textContent = 'Влучань: ' + hits +
            ' · середня реакція: ' + (hits > 0 ? average + ' мс' : '—');
    }

    function startTrainer() {
        if (moveTimer !== null) {
            return;
        }

        movePicture();
        moveTimer = window.setInterval(movePicture, 1000);
        picture.classList.add('jumping-image--active');
        status.textContent = 'Тренування розпочато. Натискайте на зображення турнікета.';
    }

    function stopTrainer() {
        if (moveTimer !== null) {
            window.clearInterval(moveTimer);
            moveTimer = null;
        }

        picture.classList.remove('jumping-image--active');
        status.textContent = 'Тренування призупинено.';
    }

    startButton.addEventListener('click', startTrainer);
    stopButton.addEventListener('click', stopTrainer);

    resetButton.addEventListener('click', function () {
        stopTrainer();
        hits = 0;
        totalReaction = 0;
        showScore();
        status.textContent = 'Результат очищено. Натисніть «Почати».';
    });

    picture.addEventListener('click', function () {
        if (moveTimer === null) {
            status.textContent = 'Спочатку натисніть «Почати».';
            return;
        }

        hits++;
        totalReaction += Date.now() - lastMoveTime;
        showScore();
        movePicture();
    });

    showScore();
    movePicture();
}

function initWipeEffect() {
    const cover = document.getElementById('wipe-cover');
    const nextButton = document.getElementById('next-card');
    const question = document.getElementById('flash-question');
    const answer = document.getElementById('flash-answer');
    const position = document.getElementById('flash-position');

    if (!cover || !nextButton || !question || !answer) {
        return;
    }

    const cards = [
        {
            question: 'Що перевіряють на етапі M алгоритму MARCH?',
            answer: 'Ознаки масивної кровотечі та ефективність її контролю.'
        },
        {
            question: 'Що означає літера A в алгоритмі MARCH?',
            answer: 'Airway — оцінювання прохідності дихальних шляхів.'
        },
        {
            question: 'Що потрібно пам’ятати на етапі H?',
            answer: 'Попереджати переохолодження та враховувати можливу травму голови.'
        },
        {
            question: 'У якій послідовності передають дані за MIST?',
            answer: 'Механізм події, ушкодження, ознаки стану, надана допомога.'
        }
    ];
    let cardIndex = 0;
    let wipeTimer = null;

    function showCard() {
        question.textContent = cards[cardIndex].question;
        answer.textContent = cards[cardIndex].answer;
        cover.style.display = 'block';
        cover.style.opacity = 1;
        cover.disabled = false;

        if (position) {
            position.textContent = (cardIndex + 1) + ' з ' + cards.length;
        }
    }

    cover.addEventListener('click', function () {
        let opacity = 1;
        cover.disabled = true;

        if (wipeTimer !== null) {
            window.clearInterval(wipeTimer);
        }

        wipeTimer = window.setInterval(function () {
            opacity = opacity - 0.06;
            cover.style.opacity = opacity;

            if (opacity <= 0) {
                window.clearInterval(wipeTimer);
                wipeTimer = null;
                cover.style.display = 'none';
            }
        }, 50);
    });

    nextButton.addEventListener('click', function () {
        cardIndex = (cardIndex + 1) % cards.length;
        showCard();
    });

    showCard();
}

function initTooltip() {
    const tooltip = document.getElementById('smart-tooltip');
    const helpButtons = document.querySelectorAll('[data-tooltip]');

    if (!tooltip || helpButtons.length === 0) {
        return;
    }

    for (let i = 0; i < helpButtons.length; i++) {
        helpButtons[i].addEventListener('click', function (event) {
            event.stopPropagation();
            tooltip.textContent = this.dataset.tooltip;
            tooltip.style.display = 'block';

            const buttonBox = this.getBoundingClientRect();
            let left = buttonBox.left;
            let top = buttonBox.bottom + 10;

            if (left + tooltip.offsetWidth > window.innerWidth - 10) {
                left = window.innerWidth - tooltip.offsetWidth - 10;
            }

            if (top + tooltip.offsetHeight > window.innerHeight - 10) {
                top = buttonBox.top - tooltip.offsetHeight - 10;
            }

            tooltip.style.left = Math.max(10, left) + 'px';
            tooltip.style.top = Math.max(10, top) + 'px';
        });
    }

    tooltip.addEventListener('click', function (event) {
        event.stopPropagation();
    });

    document.addEventListener('click', function () {
        tooltip.style.display = 'none';
    });
}

function createCalendar() {
    const calendarBox = document.getElementById('calendar-box');
    const calendarStatus = document.getElementById('calendar-status');

    if (!calendarBox) {
        return;
    }

    const monthNames = [
        'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
        'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
    ];
    let displayedDate = new Date();

    function getDateKey(year, month, day) {
        return year + '-' +
            String(month + 1).padStart(2, '0') + '-' +
            String(day).padStart(2, '0');
    }

    function getCourseDateKey() {
        const savedDate = localStorage.getItem('nextTrainingDate');

        if (!savedDate) {
            return '';
        }

        const date = new Date(savedDate);

        if (Number.isNaN(date.getTime())) {
            return '';
        }

        return getDateKey(date.getFullYear(), date.getMonth(), date.getDate());
    }

    function renderCalendar() {
        const year = displayedDate.getFullYear();
        const month = displayedDate.getMonth();
        const today = new Date();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        let firstDay = new Date(year, month, 1).getDay();
        const markedDates = readStoredArray('trainingDates', []);
        const courseDateKey = getCourseDateKey();

        if (firstDay === 0) {
            firstDay = 7;
        }

        const totalCells = Math.ceil((firstDay - 1 + daysInMonth) / 7) * 7;
        let day = 1;
        let calendar = '<div class="calendar-heading">' +
            '<button class="calendar-nav" id="calendar-prev" type="button" aria-label="Попередній місяць">←</button>' +
            '<h4>' + monthNames[month] + ' ' + year + '</h4>' +
            '<button class="calendar-nav" id="calendar-next" type="button" aria-label="Наступний місяць">→</button>' +
            '</div>';

        calendar += '<table class="training-calendar">';
        calendar += '<thead><tr><th>Пн</th><th>Вт</th><th>Ср</th><th>Чт</th>';
        calendar += '<th>Пт</th><th>Сб</th><th>Нд</th></tr></thead><tbody>';

        for (let cell = 0; cell < totalCells; cell++) {
            if (cell % 7 === 0) {
                calendar += '<tr>';
            }

            if (cell < firstDay - 1 || day > daysInMonth) {
                calendar += '<td class="calendar-empty"></td>';
            } else {
                const dateKey = getDateKey(year, month, day);
                let dayClass = '';

                if (
                    day === today.getDate() &&
                    month === today.getMonth() &&
                    year === today.getFullYear()
                ) {
                    dayClass += ' calendar-today';
                }

                if (markedDates.indexOf(dateKey) !== -1) {
                    dayClass += ' calendar-marked';
                }

                if (dateKey === courseDateKey) {
                    dayClass += ' calendar-course';
                }

                calendar += '<td class="' + dayClass.trim() + '">' +
                    '<button class="calendar-day" data-date="' + dateKey + '" type="button">' +
                    day + '</button></td>';
                day++;
            }

            if (cell % 7 === 6) {
                calendar += '</tr>';
            }
        }

        calendar += '</tbody></table>';
        calendarBox.innerHTML = calendar;

        document.getElementById('calendar-prev').addEventListener('click', function () {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderCalendar();
        });

        document.getElementById('calendar-next').addEventListener('click', function () {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderCalendar();
        });

        const dayButtons = calendarBox.querySelectorAll('.calendar-day');

        for (let i = 0; i < dayButtons.length; i++) {
            dayButtons[i].addEventListener('click', function () {
                const dates = readStoredArray('trainingDates', []);
                const index = dates.indexOf(this.dataset.date);

                if (index === -1) {
                    dates.push(this.dataset.date);
                    calendarStatus.textContent = 'Дату позначено для повторення матеріалу.';
                } else {
                    dates.splice(index, 1);
                    calendarStatus.textContent = 'Позначку з дати прибрано.';
                }

                localStorage.setItem('trainingDates', JSON.stringify(dates));
                renderCalendar();
            });
        }
    }

    window.refreshTrainingCalendar = renderCalendar;
    renderCalendar();
}

function showParticipants() {
    const tableBody = document.getElementById('participants-body');
    const form = document.getElementById('participant-form');
    const nameInput = document.getElementById('participant-name');
    const heightInput = document.getElementById('participant-height');
    const status = document.getElementById('participants-status');

    if (!tableBody || !form || !nameInput || !heightInput) {
        return;
    }

    const defaultParticipants = [
        { id: 1, name: 'Андрій', height: 174 },
        { id: 2, name: 'Марія', height: 168 },
        { id: 3, name: 'Олег', height: 182 },
        { id: 4, name: 'Ірина', height: 171 }
    ];

    function readParticipants() {
        return readStoredArray('trainingParticipants', defaultParticipants);
    }

    function saveParticipants(items) {
        localStorage.setItem('trainingParticipants', JSON.stringify(items));
    }

    function renderParticipants() {
        const participants = readParticipants();
        const sortedParticipants = sortByHeight(participants.slice());
        tableBody.innerHTML = '';

        for (let i = 0; i < sortedParticipants.length; i++) {
            const row = document.createElement('tr');
            const nameCell = document.createElement('td');
            const heightCell = document.createElement('td');
            const actionCell = document.createElement('td');
            const removeButton = document.createElement('button');

            nameCell.textContent = sortedParticipants[i].name;
            heightCell.textContent = sortedParticipants[i].height;
            removeButton.type = 'button';
            removeButton.className = 'table-action';
            removeButton.textContent = 'Прибрати';
            removeButton.dataset.participantId = sortedParticipants[i].id;

            removeButton.addEventListener('click', function () {
                const current = readParticipants();
                const updated = [];

                for (let j = 0; j < current.length; j++) {
                    if (String(current[j].id) !== this.dataset.participantId) {
                        updated.push(current[j]);
                    }
                }

                saveParticipants(updated);
                status.textContent = 'Учасника прибрано зі списку.';
                renderParticipants();
            });

            actionCell.appendChild(removeButton);
            row.appendChild(nameCell);
            row.appendChild(heightCell);
            row.appendChild(actionCell);
            tableBody.appendChild(row);
        }
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        const name = nameInput.value.trim();
        const height = parseInt(heightInput.value, 10);

        if (name.length < 2 || height < 120 || height > 220) {
            status.textContent = 'Вкажіть ім’я та зріст від 120 до 220 см.';
            return;
        }

        const participants = readParticipants();
        participants.push({
            id: Date.now(),
            name: name,
            height: height
        });
        saveParticipants(participants);
        form.reset();
        status.textContent = 'Учасника додано. Список знову відсортовано за зростом.';
        renderParticipants();
    });

    renderParticipants();
}

function initNotebook() {
    const noteText = document.getElementById('note-text');
    const saveButton = document.getElementById('save-note');
    const deleteButton = document.getElementById('delete-note');
    const newButton = document.getElementById('new-note');
    const noteLinks = document.getElementById('note-links');
    const noteStatus = document.getElementById('note-status');

    if (!noteText || !saveButton || !deleteButton || !newButton || !noteLinks) {
        return;
    }

    let selectedNoteId = null;

    function readNotes() {
        return readStoredArray('tcccNotes', []);
    }

    function writeNotes(notes) {
        localStorage.setItem('tcccNotes', JSON.stringify(notes));
    }

    function clearEditor() {
        selectedNoteId = null;
        noteText.value = '';
        deleteButton.disabled = true;
        saveButton.textContent = 'Зберегти запис';
    }

    function showNotes() {
        const notes = readNotes();
        noteLinks.innerHTML = '';

        if (notes.length === 0) {
            noteLinks.innerHTML = '<p class="notebook__empty">Записів поки немає.</p>';
            return;
        }

        for (let i = 0; i < notes.length; i++) {
            const link = document.createElement('a');
            link.href = '#';
            link.className = 'notebook__link';
            link.textContent = notes[i].created + ' — ' +
                notes[i].text.slice(0, 34) + (notes[i].text.length > 34 ? '…' : '');
            link.dataset.noteId = notes[i].id;

            link.addEventListener('click', function (event) {
                event.preventDefault();
                const currentNotes = readNotes();

                for (let j = 0; j < currentNotes.length; j++) {
                    if (String(currentNotes[j].id) === this.dataset.noteId) {
                        selectedNoteId = currentNotes[j].id;
                        noteText.value = currentNotes[j].text;
                        deleteButton.disabled = false;
                        saveButton.textContent = 'Оновити запис';
                        noteStatus.textContent = 'Запис відкрито для редагування.';
                        break;
                    }
                }
            });

            noteLinks.appendChild(link);
        }
    }

    saveButton.addEventListener('click', function () {
        const text = noteText.value.trim();

        if (text === '') {
            noteStatus.textContent = 'Спочатку введіть текст нотатки.';
            return;
        }

        const notes = readNotes();
        const now = new Date();

        if (selectedNoteId === null) {
            notes.unshift({
                id: Date.now(),
                created: now.toLocaleDateString('uk-UA') + ' ' +
                    now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }),
                text: text
            });
            noteStatus.textContent = 'Новий запис збережено.';
        } else {
            for (let i = 0; i < notes.length; i++) {
                if (notes[i].id === selectedNoteId) {
                    notes[i].text = text;
                    notes[i].updated = now.toISOString();
                    break;
                }
            }
            noteStatus.textContent = 'Запис оновлено.';
        }

        writeNotes(notes.slice(0, 30));
        clearEditor();
        showNotes();
    });

    deleteButton.addEventListener('click', function () {
        if (selectedNoteId === null) {
            return;
        }

        const notes = readNotes();
        const updated = [];

        for (let i = 0; i < notes.length; i++) {
            if (notes[i].id !== selectedNoteId) {
                updated.push(notes[i]);
            }
        }

        writeNotes(updated);
        clearEditor();
        showNotes();
        noteStatus.textContent = 'Запис видалено.';
    });

    newButton.addEventListener('click', function () {
        clearEditor();
        noteStatus.textContent = 'Можна створити новий запис.';
        noteText.focus();
    });

    document.addEventListener('notes-updated', showNotes);
    clearEditor();
    showNotes();
}

function initCountdown() {
    const countdown = document.getElementById('countdown');
    const input = document.getElementById('training-date-time');
    const saveButton = document.getElementById('save-training-date');
    const clearButton = document.getElementById('clear-training-date');
    const status = document.getElementById('countdown-status');

    if (!countdown || !input || !saveButton || !clearButton) {
        return;
    }

    let trainingTime = null;

    function setInputMinimum() {
        const now = new Date();
        const localNow = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
        input.min = localNow.toISOString().slice(0, 16);
    }

    function loadTrainingTime() {
        const saved = localStorage.getItem('nextTrainingDate');

        if (!saved) {
            trainingTime = null;
            return;
        }

        const date = new Date(saved);

        if (Number.isNaN(date.getTime())) {
            trainingTime = null;
            return;
        }

        trainingTime = date;
        input.value = saved;
    }

    function updateCountdown() {
        if (!trainingTime) {
            countdown.textContent = 'Заняття ще не заплановано';
            return;
        }

        const difference = trainingTime.getTime() - Date.now();

        if (difference <= 0) {
            countdown.textContent = 'Запланований час настав';
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / (1000 * 60)) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        countdown.textContent =
            days + ' дн. ' +
            String(hours).padStart(2, '0') + ':' +
            String(minutes).padStart(2, '0') + ':' +
            String(seconds).padStart(2, '0');
    }

    saveButton.addEventListener('click', function () {
        const date = new Date(input.value);

        if (!input.value || Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
            status.textContent = 'Оберіть дату і час у майбутньому.';
            return;
        }

        localStorage.setItem('nextTrainingDate', input.value);
        trainingTime = date;
        status.textContent = 'Дату заняття збережено.';
        updateCountdown();

        if (window.refreshTrainingCalendar) {
            window.refreshTrainingCalendar();
        }
    });

    clearButton.addEventListener('click', function () {
        localStorage.removeItem('nextTrainingDate');
        input.value = '';
        trainingTime = null;
        status.textContent = 'Планування заняття очищено.';
        updateCountdown();

        if (window.refreshTrainingCalendar) {
            window.refreshTrainingCalendar();
        }
    });

    setInputMinimum();
    loadTrainingTime();
    updateCountdown();
    window.setInterval(updateCountdown, 1000);
}

function initMistBuilder() {
    const form = document.getElementById('mist-form');
    const preview = document.getElementById('mist-preview');
    const clearButton = document.getElementById('clear-mist');
    const saveButton = document.getElementById('save-mist-note');
    const status = document.getElementById('mist-status');

    if (!form || !preview || !clearButton || !saveButton) {
        return;
    }

    function getMistText() {
        const mechanism = document.getElementById('mist-mechanism').value.trim();
        const injuries = document.getElementById('mist-injuries').value.trim();
        const signs = document.getElementById('mist-signs').value.trim();
        const treatment = document.getElementById('mist-treatment').value.trim();

        return 'M — ' + (mechanism || 'не заповнено') + '\n' +
            'I — ' + (injuries || 'не заповнено') + '\n' +
            'S — ' + (signs || 'не заповнено') + '\n' +
            'T — ' + (treatment || 'не заповнено');
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        preview.textContent = getMistText();
        status.textContent = 'Чернетку сформовано. Перевірте її перед передачею.';
    });

    clearButton.addEventListener('click', function () {
        form.reset();
        preview.textContent = 'Заповніть чотири поля, щоб сформувати чернетку повідомлення.';
        status.textContent = 'Поля очищено.';
    });

    saveButton.addEventListener('click', function () {
        const text = getMistText();
        const notes = readStoredArray('tcccNotes', []);
        const now = new Date();

        notes.unshift({
            id: Date.now(),
            created: now.toLocaleDateString('uk-UA') + ' ' +
                now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }),
            text: 'Чернетка MIST:\n' + text
        });

        localStorage.setItem('tcccNotes', JSON.stringify(notes.slice(0, 30)));
        document.dispatchEvent(new CustomEvent('notes-updated'));
        status.textContent = 'Чернетку додано до особистого блокнота.';
    });
}

function initStudyProgress() {
    const checkboxes = document.querySelectorAll('.study-check');
    const progressText = document.getElementById('study-progress-text');
    const progressBar = document.getElementById('study-progress-bar');

    if (checkboxes.length === 0 || !progressText || !progressBar) {
        return;
    }

    const completed = readStoredArray('studyProgress', []);

    for (let i = 0; i < checkboxes.length; i++) {
        checkboxes[i].checked = completed.indexOf(checkboxes[i].dataset.studyStep) !== -1;
        checkboxes[i].addEventListener('change', saveProgress);
    }

    function saveProgress() {
        const selected = [];

        for (let i = 0; i < checkboxes.length; i++) {
            if (checkboxes[i].checked) {
                selected.push(checkboxes[i].dataset.studyStep);
            }
        }

        localStorage.setItem('studyProgress', JSON.stringify(selected));
        showProgress();
    }

    function showProgress() {
        let done = 0;

        for (let i = 0; i < checkboxes.length; i++) {
            if (checkboxes[i].checked) {
                done++;
            }
        }

        const percent = Math.round(done / checkboxes.length * 100);
        progressText.textContent = 'Виконано ' + done + ' з ' + checkboxes.length + ' етапів';
        progressBar.style.width = percent + '%';
        progressBar.parentElement.setAttribute('aria-valuenow', percent);
    }

    showProgress();
}

function initCourseForm() {
    const form = document.getElementById('course-form');
    const formStatus = document.getElementById('form-status');
    const summary = document.getElementById('application-summary');
    const downloadButton = document.getElementById('download-application');
    const dateInput = document.getElementById('course-date');

    if (!form || !formStatus || !summary || !downloadButton || !dateInput) {
        return;
    }

    function readApplication() {
        try {
            return JSON.parse(localStorage.getItem('courseApplication'));
        } catch (error) {
            return null;
        }
    }

    function fillSavedApplication() {
        const saved = readApplication();

        if (!saved) {
            summary.textContent = 'Збереженої заявки поки немає.';
            downloadButton.disabled = true;
            return;
        }

        document.getElementById('fullname').value = saved.fullName || '';
        document.getElementById('email').value = saved.email || '';
        document.getElementById('phone').value = saved.phone || '';
        document.getElementById('profile-url').value = saved.profileUrl || '';
        dateInput.value = saved.courseDate || '';
        document.getElementById('experience').value = saved.experience || 'none';
        document.getElementById('comments').value = saved.comments || '';
        showApplicationSummary(saved);
        downloadButton.disabled = false;
    }

    function showApplicationSummary(application) {
        const experienceNames = {
            none: 'без попередньої підготовки',
            basic: 'базова підготовка',
            advanced: 'повторне навчання'
        };
        const date = new Date(application.courseDate);
        const dateText = Number.isNaN(date.getTime())
            ? application.courseDate
            : date.toLocaleString('uk-UA');

        summary.textContent =
            application.fullName + ' · ' +
            experienceNames[application.experience] + ' · ' +
            dateText;
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        if (!form.checkValidity()) {
            form.reportValidity();
            formStatus.textContent = 'Перевірте обов’язкові поля форми.';
            formStatus.className = 'course-form__status course-form__status--error';
            return;
        }

        const fullName = document.getElementById('fullname').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phonePattern = /^\d{3}-\d{3}-\d{2}-\d{2}$/;
        const selectedDate = new Date(dateInput.value);

        if (
            fullName.length < 2 ||
            !emailPattern.test(email) ||
            !phonePattern.test(phone) ||
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate.getTime() <= Date.now()
        ) {
            formStatus.textContent = 'Перевірте контакти та виберіть майбутню дату.';
            formStatus.className = 'course-form__status course-form__status--error';
            return;
        }

        const application = {
            fullName: fullName,
            email: email,
            phone: phone,
            profileUrl: document.getElementById('profile-url').value.trim(),
            courseDate: dateInput.value,
            experience: document.getElementById('experience').value,
            comments: document.getElementById('comments').value.trim(),
            savedAt: new Date().toISOString()
        };

        localStorage.setItem('courseApplication', JSON.stringify(application));
        localStorage.setItem('nextTrainingDate', application.courseDate);
        showApplicationSummary(application);
        downloadButton.disabled = false;
        formStatus.textContent =
            'Попередню заявку збережено у цьому браузері. Її можна завантажити окремим файлом.';
        formStatus.className = 'course-form__status course-form__status--success';
    });

    downloadButton.addEventListener('click', function () {
        const application = readApplication();

        if (!application) {
            formStatus.textContent = 'Спочатку збережіть заявку.';
            formStatus.className = 'course-form__status course-form__status--error';
            return;
        }

        const lines = [
            'Попередня заявка на навчальний тренінг',
            '',
            'ПІБ / позивний: ' + application.fullName,
            'Електронна пошта: ' + application.email,
            'Телефон: ' + application.phone,
            'Посилання: ' + (application.profileUrl || 'не вказано'),
            'Дата заняття: ' + new Date(application.courseDate).toLocaleString('uk-UA'),
            'Рівень підготовки: ' + application.experience,
            'Питання до інструктора: ' + (application.comments || 'немає')
        ];
        const file = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');

        link.href = URL.createObjectURL(file);
        link.download = 'training-application.txt';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
    });

    const now = new Date();
    const localNow = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    dateInput.min = localNow.toISOString().slice(0, 16);
    fillSavedApplication();
}

function initReadinessDashboard() {
    const board = document.querySelector('.readiness-board');

    if (!board) {
        return;
    }

    const steps = [
        {
            key: 'march',
            title: 'Повторити алгоритм MARCH',
            href: 'index.html#march-steps'
        },
        {
            key: 'bleeding',
            title: 'Переглянути матеріал про контроль кровотечі',
            href: 'about.html#bleeding-control'
        },
        {
            key: 'mist',
            title: 'Скласти навчальну чернетку MIST',
            href: 'training.html#mist-section'
        },
        {
            key: 'practice',
            title: 'Пройти картки самоперевірки',
            href: 'training.html#flashcard-section'
        }
    ];
    const savedProgress = readStoredArray('studyProgress', []);
    const completed = [];

    for (let i = 0; i < steps.length; i++) {
        if (savedProgress.indexOf(steps[i].key) !== -1) {
            completed.push(steps[i].key);
        }
    }

    const percent = Math.round(completed.length / steps.length * 100);
    const progressValue = document.getElementById('readiness-progress-value');
    const progressText = document.getElementById('readiness-progress-text');
    const progressBar = document.getElementById('readiness-progress-bar');
    const progressTrack = progressBar ? progressBar.parentElement : null;

    progressValue.textContent = percent + '%';
    progressText.textContent = 'Виконано ' + completed.length + ' з ' +
        steps.length + ' етапів.';
    progressBar.style.width = percent + '%';

    if (progressTrack) {
        progressTrack.setAttribute('aria-valuenow', percent);
    }

    const routeItems = board.querySelectorAll('[data-readiness-step]');

    for (let i = 0; i < routeItems.length; i++) {
        const isDone = completed.indexOf(routeItems[i].dataset.readinessStep) !== -1;
        const state = routeItems[i].querySelector('.readiness-route__state');

        routeItems[i].classList.toggle('readiness-route__item--done', isDone);
        state.textContent = isDone ? 'Опрацьовано' : 'Не опрацьовано';
    }

    const repeatDates = readStoredArray('trainingDates', []);
    const notes = readStoredArray('tcccNotes', []);
    document.getElementById('readiness-repeat-count').textContent = repeatDates.length;
    document.getElementById('readiness-note-count').textContent = notes.length;

    const savedDate = localStorage.getItem('nextTrainingDate');
    const trainingDate = savedDate ? new Date(savedDate) : null;
    const validFutureDate = trainingDate &&
        !Number.isNaN(trainingDate.getTime()) &&
        trainingDate.getTime() > Date.now();
    const dateText = document.getElementById('readiness-date');
    const dateNote = document.getElementById('readiness-date-note');

    if (validFutureDate) {
        dateText.textContent = trainingDate.toLocaleString('uk-UA', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit'
        });
        dateNote.textContent = 'Дата синхронізована з календарем тренажера.';
    } else if (trainingDate && !Number.isNaN(trainingDate.getTime())) {
        dateText.textContent = 'Запланована дата вже минула';
        dateNote.textContent = 'Оновіть дату наступного заняття.';
    }

    const nextText = document.getElementById('readiness-next-text');
    const nextLink = document.getElementById('readiness-next-link');
    let nextStep = null;

    for (let i = 0; i < steps.length; i++) {
        if (completed.indexOf(steps[i].key) === -1) {
            nextStep = steps[i];
            break;
        }
    }

    if (nextStep) {
        nextText.textContent = 'Наступний незавершений етап — «' +
            nextStep.title + '».';
        nextLink.href = nextStep.href;
        nextLink.textContent = 'Відкрити етап';
    } else if (!validFutureDate) {
        nextText.textContent =
            'Теоретичні етапи завершено. Тепер заплануйте практичне заняття.';
        nextLink.href = 'contact.html';
        nextLink.textContent = 'Обрати дату';
    } else {
        nextText.textContent =
            'Основні етапи завершено, а практичне заняття вже додано до плану.';
        nextLink.href = 'training.html#calendar-box';
        nextLink.textContent = 'Переглянути календар';
    }
}
