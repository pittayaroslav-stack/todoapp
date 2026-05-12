const headerTitle = document.querySelector('#headerTitle');
const headerTime = document.querySelector('#headerTime');
const weather = document.querySelector('#weather');
const header = document.querySelector('#header');
const darkLightTheme = document.querySelector('#darkLightTheme');
const todoInput = document.querySelector('#todoInput');
const todoBtn = document.querySelector('#todoBtn');
const todoList = document.querySelector('#todoList');
const categories = document.querySelector('#categories');
const categoriesBtns = categories.querySelectorAll('button');
const todoSearch = document.querySelector('#todoSearch');
const filters = document.querySelector('#filters');
const timerDisplay = document.querySelector('#timerDisplay');
const timerInput = document.querySelector('#timerInput');
const timerBtns = document.querySelector('#timerBtns');
const startStopBtn = timerBtns.querySelector('.startStopBtn');
const progressRing = document.querySelector('.timer-progress');
const timerActivity = document.querySelector('#timerActivity');
const activityBtns = timerActivity.querySelectorAll('.timer-arrow');
const timerActivityDisplay = document.querySelector('#timerActivityDisplay');
const guessNumberMessage = document.querySelector('#guessNumberMessage');
const guessNumberInput = document.querySelector('#guessNumberInput');
const guessNumberBtns = document.querySelector('#guessNumberBtns');
const guessNumberRecords = document.querySelector('#guessNumberRecords');
const guessCardsMessage = document.querySelector('#guessCardsMessage');
const guessCardsDisplay = document.querySelector('#guessCardsDisplay');
const guessCardsBtn = document.querySelector('#guessCardsBtn');
const guessCardsRecords = document.querySelector('#guessCardsRecords');

let theme = 'dark';
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let draggedItem = null;
let selectedCategory = null;
let searchQuery = '';
let currentFilter = 'all';
let totalSeconds = 0;
let maxTime = 0;
let timerId;
const activities = ['work', 'sport', 'education', 'rest'];
let currentIndex = 0;
timerActivityDisplay.textContent = `${activities[currentIndex]}`;
let randomNumber = Math.floor(Math.random() * 100) + 1;
let guessNumberAttempts = 0;
const guessNumberNumbers = [];
const guessNumberRecordsArray = JSON.parse(localStorage.getItem('guessNumberRecords')) || [];
const guessCardsArray = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6];
let guessCardsAttempts = 0;
let guessCardsPreviousCard = null;
let guessCardsGame = false;
const guessCardsRecordsArray = JSON.parse(localStorage.getItem('guessCardsRecords')) || [];
let guessCardsCombo = 0;


function shuffle (array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
};


function updateTime () {
    const time = new Date();
    const day = time.getDay();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = days[day];
    const year = String(time.getFullYear()).slice(2, 4);
    let month = time.getMonth() + 1;
    if (month < 10) month = String(month).padStart(2, '0');
    let date = time.getDate();
    if (date < 10) date = String(date).padStart(2, '0');
    let hours = time.getHours();
    if (hours >= 21 || hours < 5) {
        headerTitle.textContent = 'Good Night!';
    } else if  (hours >= 5 && hours < 12) {
        headerTitle.textContent = 'Good Morning!';
    } else {
        headerTitle.textContent = 'Good Afternoon!';
    }
    let minutes = time.getMinutes();
    let seconds = time.getSeconds();
    if (hours < 10) hours = String(hours).padStart(2, '0');
    if (minutes < 10) minutes = String(minutes).padStart(2, '0');
    if (seconds < 10) seconds = String(seconds).padStart(2, '0');
    headerTime.innerHTML = `<p>${hours}:${minutes}:${seconds}</p><p>${dayOfWeek}, ${date}.${month}.${year}</p>`;
};

async function updateWeather () {
    const city = 'Kropyvnytskyi';
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=5ed8358e992f809a7cb1158d71f4ef97&units=metric`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.cod !== 200) return;
    const temp = Math.floor(Number(data.main.temp));
    const desc = data.weather[0].main;
    weather.innerHTML = `<p>${temp}°C</p><p>${desc}</p>`;
    header.className = '';
    header.classList.add(desc.toLowerCase());
};

function getFilteredTasks () {
    let filteredTasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    } else {
        filteredTasks = tasks;
    };
    filteredTasks = filteredTasks.filter(task => task.text.includes(searchQuery));
    return filteredTasks;
};

function renderTasks () {
    todoList.innerHTML = '';
    const filteredTasks = getFilteredTasks();
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.classList.add('todo-item');
        li.draggable = true;
        const category = document.createElement('span');
        category.textContent = `[${task.category}]`;
        category.classList.add(`${task.category}`);
        li.appendChild(category);
        const text = document.createElement('span');
        text.textContent = task.text;
        li.appendChild(text);
        const taskBtns = document.createElement('div');
        taskBtns.classList.add('todo-item-btns');
        const toggleBtn = document.createElement('button');
        toggleBtn.textContent = '';
        toggleBtn.dataset.action = 'toggle';
        toggleBtn.classList.add('todo-toggle-btn', 'btn');
        taskBtns.appendChild(toggleBtn);
        if (task.completed) li.classList.add('completed');
        li.dataset.id = task.id;
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'DELETE';
        deleteBtn.dataset.action = 'delete';
        deleteBtn.classList.add('todo-delete-btn', 'btn');
        taskBtns.appendChild(deleteBtn);
        li.appendChild(taskBtns);
        todoList.appendChild(li);
    });
};

function updateTasks () {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
};

function updateTasksEveryDay () {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem('date');
    if (!savedDate) {
        localStorage.setItem('date', today);
        return;
    }
    if (savedDate !== today) {
            tasks.forEach(task => task.completed = false);
            localStorage.setItem('date', today);
            localStorage.setItem('tasks', JSON.stringify(tasks));
    };
};

function stopTimer () {
    clearInterval(timerId);
    timerId = null;
    startStopBtn.textContent = 'Start';
    startStopBtn.dataset.action = 'start';
    activityBtns.forEach(b => b.classList.remove('hidden'));
}

function guessCardsRender () {
    guessCardsDisplay.innerHTML = '';
    shuffle(guessCardsArray);
    guessCardsArray.forEach(card => {
        const cardBlock = document.createElement('div');
        cardBlock.classList.add('guess-cards-card');
        cardBlock.dataset.value = card;
        const front = document.createElement('div');
        front.classList.add('guess-cards-card-front');
        const back = document.createElement('div');
        back.classList.add('guess-cards-card-back');
        back.textContent = card;
        cardBlock.appendChild(front);
        cardBlock.appendChild(back);
        guessCardsDisplay.appendChild(cardBlock);
    });
};

function updateGuessCardsMessage (text) {
    guessCardsMessage.innerHTML = `<p>attempts: ${guessCardsAttempts}</p><p>${text}</p>`;
    if (guessCardsCombo >= 2) {
            guessCardsMessage.innerHTML = `<p>Combo: ${guessCardsCombo}</p>` + guessCardsMessage.innerHTML;
    };
};

function recordsRender (records, whatRecords) {
    const display = whatRecords.querySelector('.games-records-list');
    display.innerHTML = '';
    records.forEach(record => {
       const li = document.createElement('li');
       li.textContent = `${record}`;
       display.appendChild(li);
    });
};

function render () {
    updateTime();
    updateWeather();
    updateTasks();
    updateTasksEveryDay();
    guessCardsRender();
    recordsRender(guessNumberRecordsArray, guessNumberRecords);
    recordsRender(guessCardsRecordsArray, guessCardsRecords);
};

darkLightTheme.addEventListener('click', (event) => {
    const item = darkLightTheme.querySelector('.dark-light-theme-switch');
    if (theme === 'dark') {
        item.classList.add('switch-active');
        theme = 'light';
        document.body.classList.toggle('light-theme');
        return;
    };
    if (theme === 'light') {
        item.classList.remove('switch-active');
        theme = 'dark';
        document.body.classList.toggle('light-theme');
        return;
    };
});

todoBtn.addEventListener('click', (event) => {
    event.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;
    const category = selectedCategory;
    if (!category) return;
    tasks.push({
        category,
        text,
        completed: false,
        id: Date.now()
    });
    todoInput.value = '';
    categoriesBtns.forEach(btn => btn.classList.remove('active-btn'));
    updateTasks();
});

todoInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') todoBtn.click();
})

todoList.addEventListener('click', (event) => {
    const li = event.target.closest('li');
    if (!li) return;
    const id = Number(li.dataset.id);
    const item = tasks.find(task => task.id === id);
    if (event.target.dataset.action === 'delete') {
        tasks = tasks.filter(task => task.id !== id);
        updateTasks();
        return;
    }
    if (event.target.dataset.action === 'toggle') {
        item.completed = !item.completed;
    }
    updateTasks();
});

categories.addEventListener('click', (event) => {
    const category = event.target.dataset.category;
    if (!category) return;
    selectedCategory = category;
    categoriesBtns.forEach(btn => btn.classList.remove('active-btn'));
    event.target.classList.add('active-btn');
});

todoSearch.addEventListener('input', (event) => {
    const text = todoSearch.value;
    searchQuery = text;
    renderTasks();
});

filters.addEventListener('click', (event) => {
   const filter = event.target.dataset.filter;
   if (!filter) return;
   currentFilter = filter;
   const filterBtns = filters.querySelectorAll('button');
   filterBtns.forEach(b => b.classList.remove('active-btn'));
   event.target.classList.add('active-btn');
   renderTasks();
});

timerInput.addEventListener('input', () => {
    timerInput.value = timerInput.value.replace(/[^0-9]/g, '').slice(0, 2);
});

timerBtns.addEventListener('click', (event) => {
    const action = event.target.dataset.action;
    if (!action) return;
    if (action === 'start') {
        if (timerInput.value === '') return;
        startStopBtn.textContent = 'Stop';
        startStopBtn.dataset.action = 'stop';
        timerInput.disabled = true;
        activityBtns.forEach(b => b.classList.add('hidden'));
        totalSeconds = Number(timerInput.value) * 60;
        maxTime = totalSeconds;
        timerId = setInterval(() => {
            totalSeconds--;
            const circumference = 691;
            const offset = circumference - (totalSeconds / maxTime) * circumference;
            progressRing.style.strokeDashoffset = offset;
            let minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
            let seconds = String(totalSeconds % 60).padStart(2, '0');
            if (totalSeconds <= 0) {
                totalSeconds = 0;
                timerInput.disabled = false
                stopTimer();
            };
            timerDisplay.textContent = `${minutes} : ${seconds}`;
        }, 1000);
        timerInput.value = '';
    };
    
    if (action === 'stop') {
        stopTimer();
    };
    
    if (action === 'reset') {
        totalSeconds = 0;
        timerDisplay.textContent = '00 : 00';
        timerInput.value = '';
        timerInput.disabled = false;
        progressRing.style.strokeDashoffset = 0;
        stopTimer();
    };
});

timerActivity.addEventListener('click', (event) => {
    const action = event.target.dataset.action;
    if (!action || timerId) return;
    if (action === 'previous') {
        if (currentIndex <= 0) {
            currentIndex = activities.length - 1;
        } else {
            currentIndex--;
        };
    };
    if (action === 'next') {
        if (currentIndex >= activities.length - 1) {
            currentIndex = 0;
        } else {
            currentIndex++;
        };
    };
    timerActivityDisplay.textContent = `${activities[currentIndex]}`;
});

guessNumberInput.addEventListener('input', (event) => {
    guessNumberInput.value = guessNumberInput.value.replace(/[^0-9]/g, '').slice(0, 2);
});

guessNumberBtns.addEventListener('click', (event) => {
    const action = event.target.dataset.action;
    if (!action) return;
    if (action === 'guess') {
        const number = Number(guessNumberInput.value);
        if (!number) return;
        if (guessNumberNumbers.includes(number)) {
            const message = guessNumberMessage.textContent;
            guessNumberMessage.textContent = 'You have already tried this number!'
            setTimeout(() => {
                guessNumberMessage.textContent = message;
            }, 1000);
                guessNumberInput.value = '';
                return;
            };
        guessNumberAttempts++;
        guessNumberNumbers.push(number);
        const numsDiff = Math.abs(randomNumber - number);
        if (number > randomNumber) {
            if (numsDiff <= 5 && numsDiff > 0) {
                guessNumberMessage.textContent = `My number is a little smaller than your Attempts: ${guessNumberAttempts}`;
            } else {
                guessNumberMessage.textContent = `My number is smaller than your Attempts: ${guessNumberAttempts}`;
            }
        } else if (number < randomNumber) {
            if (numsDiff <= 5 && numsDiff > 0) {
                guessNumberMessage.textContent = `My number is a little bigger than your Attempts: ${guessNumberAttempts}`;
            } else {
                guessNumberMessage.textContent = `My number is bigger than your Attempts: ${guessNumberAttempts}`;
            }
        } else {
            guessNumberMessage.textContent = `You guess! Attempts: ${guessNumberAttempts}`;
            guessNumberInput.disabled = true;
            guessNumberRecordsArray.push(guessNumberAttempts);
            guessNumberRecordsArray.sort((a, b) => a - b);
            guessNumberRecordsArray.splice(5);
            localStorage.setItem('guessNumberRecords', JSON.stringify(guessNumberRecordsArray));
            recordsRender(guessNumberRecordsArray, guessNumberRecords);
            guessNumberAttempts = 0;
        };
        guessNumberInput.value = '';
    };
    if (action === 'reset') {
        guessNumberMessage.textContent = 'Write your number to guess';
        randomNumber = Math.floor(Math.random() * 100) + 1;
        guessNumberAttempts = 0;
        guessNumberNumbers.length = 0;
        guessNumberInput.disabled = false;
        guessNumberInput.value = '';
    };
});

guessNumberInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') guessNumberBtns.querySelector('.guess-btn').click();
});

guessCardsBtn.addEventListener('click', (event) => {
    if (guessCardsBtn.dataset.action === 'start') {
        guessCardsGame = true;
        guessCardsBtn.textContent = 'Reset';
        guessCardsBtn.dataset.action = 'reset';
        updateGuessCardsMessage('Choose cards');
        return;
    };
    if (guessCardsBtn.dataset.action === 'reset') {
        guessCardsRender();
        guessCardsPreviousCard = null;
        guessCardsGame = false;
        guessCardsBtn.textContent = 'Start';
        guessCardsBtn.dataset.action = 'start';
        guessCardsMessage.textContent = 'Press button to start game!';
        return;
    };
});

guessCardsDisplay.addEventListener('click', (event) => {
    if (guessCardsGame === false) return;
    const card = event.target.closest('.guess-cards-card');
    if (!card.dataset.value) return;
    if (guessCardsPreviousCard === card) return;
    if (card.classList.contains('guess-cards-card-flip')) return;
    card.classList.add('guess-cards-card-flip');
    card.querySelector('.guess-cards-card-back').style.visibility = 'visible';
    if (!guessCardsPreviousCard) {
        guessCardsPreviousCard = card;
        updateGuessCardsMessage('Choose second card');
        return;
    };
    guessCardsAttempts++;
    if (guessCardsPreviousCard.dataset.value === card.dataset.value) {
        guessCardsPreviousCard = null;
        const allCards = document.querySelectorAll('.guess-cards-card');
        const openedCards = document.querySelectorAll('.guess-cards-card-flip');
        guessCardsCombo++;
        if (allCards.length === openedCards.length) {
            guessCardsGame = false;
            updateGuessCardsMessage('You win!');
            guessCardsRecordsArray.push(guessCardsAttempts);
            guessCardsRecordsArray.sort((a, b) => a - b);
            guessCardsRecordsArray.splice(5);
            localStorage.setItem('guessCardsRecords', JSON.stringify(guessCardsRecordsArray));
            recordsRender(guessCardsRecordsArray, guessCardsRecords);
            return;
        };
        updateGuessCardsMessage('You guess!');
    } else {
        guessCardsCombo = 0;
        guessCardsGame = false;
        setTimeout(() => {
            guessCardsPreviousCard.classList.remove('guess-cards-card-flip');
            guessCardsPreviousCard.querySelector('.guess-cards-card-back').style.visibility = 'hidden';
            card.classList.remove('guess-cards-card-flip');
            card.querySelector('.guess-cards-card-back').style.visibility = 'hidden';
            guessCardsPreviousCard = null;
            guessCardsGame = true;
        }, 800);
        updateGuessCardsMessage('You don`t guess');
    };
    setTimeout(() =>{
        updateGuessCardsMessage('Choose cards');
    }, 800)
});



render();
setInterval(updateTime, 1000);


const items = todoList.querySelectorAll('li');

items.forEach(item => {
    item.addEventListener('dragstart', () => draggedItem = item);
    item.addEventListener('dragover', (event) => event.preventDefault());
    item.addEventListener('drop', () => {
        const parent = item.parentNode;
        parent.insertBefore(draggedItem, item);
    });
});