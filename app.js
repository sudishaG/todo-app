// Todo & Reminder Dashboard Application

class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.reminders = JSON.parse(localStorage.getItem('reminders')) || [];
        this.activityLog = JSON.parse(localStorage.getItem('activityLog')) || [];

        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTodos();
        this.renderReminders();
        this.updateDashboard();
        this.checkReminders();

        // Set interval to check reminders every minute
        setInterval(() => this.checkReminders(), 60000);
    }

    bindEvents() {
        // Navigation
        document.getElementById('todosBtn').addEventListener('click', () => this.switchSection('todos'));
        document.getElementById('remindersBtn').addEventListener('click', () => this.switchSection('reminders'));
        document.getElementById('dashboardBtn').addEventListener('click', () => this.switchSection('dashboard'));

        // Todo events
        document.getElementById('addTodoBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // Reminder events
        document.getElementById('addReminderBtn').addEventListener('click', () => this.addReminder());
        document.getElementById('reminderInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addReminder();
        });
        document.getElementById('reminderDateTime').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addReminder();
        });
    }

    switchSection(sectionId) {
        // Update active button
        document.querySelectorAll('nav button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById(`${sectionId}Btn`).classList.add('active');

        // Show active section
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${sectionId}Section`).classList.add('active');
    }

    // Todo methods
    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();

        if (text) {
            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };

            this.todos.push(todo);
            this.saveTodos();
            this.renderTodos();
            this.updateDashboard();
            this.addActivity(`Added todo: "${text}"`);
            input.value = '';
            input.focus();
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
            this.updateDashboard();
            this.addActivity(todo.completed
                ? `Completed todo: "${todo.text}"`
                : `Reopened todo: "${todo.text}"`);
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        const newText = prompt('Edit your todo:', todo.text);
        if (newText !== null && newText.trim() !== '') {
            todo.text = newText.trim();
            this.saveTodos();
            this.renderTodos();
            this.updateDashboard();
            this.addActivity(`Edited todo: "${todo.text}"`);
        }
    }

    deleteTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo && confirm(`Are you sure you want to delete: "${todo.text}"?`)) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.renderTodos();
            this.updateDashboard();
            this.addActivity(`Deleted todo: "${todo.text}"`);
        }
    }

    renderTodos() {
        const todoList = document.getElementById('todoList');

        if (this.todos.length === 0) {
            todoList.innerHTML = '<p class="empty-state">No todos yet. Add one above!</p>';
            return;
        }

        todoList.innerHTML = this.todos.map(todo => `
            <li>
                <div class="todo-item">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="app.toggleTodo(${todo.id})">
                    <span class="todo-text ${todo.completed ? 'completed' : ''}">${todo.text}</span>
                </div>
                <div class="todo-actions">
                    <button class="edit-btn" onclick="app.editTodo(${todo.id})">Edit</button>
                    <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">Delete</button>
                </div>
            </li>
        `).join('');
    }

    // Reminder methods
    addReminder() {
        const titleInput = document.getElementById('reminderInput');
        const datetimeInput = document.getElementById('reminderDateTime');

        const title = titleInput.value.trim();
        const datetime = datetimeInput.value;

        if (title && datetime) {
            const reminder = {
                id: Date.now(),
                title: title,
                datetime: datetime,
                createdAt: new Date().toISOString(),
                notified: false
            };

            this.reminders.push(reminder);
            this.saveReminders();
            this.renderReminders();
            this.updateDashboard();
            this.addActivity(`Added reminder: "${title}" for ${new Date(datetime).toLocaleString()}`);
            titleInput.value = '';
            datetimeInput.value = '';
            titleInput.focus();
        }
    }

    deleteReminder(id) {
        const reminder = this.reminders.find(r => r.id === id);
        if (reminder && confirm(`Are you sure you want to delete reminder: "${reminder.title}"?`)) {
            this.reminders = this.reminders.filter(r => r.id !== id);
            this.saveReminders();
            this.renderReminders();
            this.updateDashboard();
            this.addActivity(`Deleted reminder: "${reminder.title}"`);
        }
    }

    renderReminders() {
        const reminderList = document.getElementById('reminderList');

        if (this.reminders.length === 0) {
            reminderList.innerHTML = '<p class="empty-state">No reminders yet. Add one above!</p>';
            return;
        }

        // Sort reminders by datetime
        const sortedReminders = [...this.reminders].sort((a, b) =>
            new Date(a.datetime) - new Date(b.datetime)
        );

        reminderList.innerHTML = sortedReminders.map(reminder => {
            const reminderTime = new Date(reminder.datetime);
            const isOverdue = reminderTime < new Date() && !reminder.notified;

            return `
                <li>
                    <div class="reminder-item">
                        <div class="reminder-header">
                            <span class="reminder-title ${isOverdue ? 'overdue' : ''}">${reminder.title}</span>
                            <span class="reminder-time ${isOverdue ? 'overdue-time' : ''}">
                                ${reminderTime.toLocaleString()}
                            </span>
                        </div>
                        <div class="reminder-actions">
                            <button class="delete-btn" onclick="app.deleteReminder(${reminder.id})">Delete</button>
                        </div>
                    </div>
                </li>
            `;
        }).join('');
    }

    // Dashboard methods
    updateDashboard() {
        const pendingTodos = this.todos.filter(t => !t.completed).length;
        const completedTodos = this.todos.filter(t => t.completed).length;
        const upcomingReminders = this.reminders.filter(r =>
            new Date(r.datetime) > new Date() && !r.notified
        ).length;
        const overdueReminders = this.reminders.filter(r =>
            new Date(r.datetime) < new Date() && !r.notified
        ).length;

        document.getElementById('pendingTodosCount').textContent = pendingTodos;
        document.getElementById('completedTodosCount').textContent = completedTodos;
        document.getElementById('upcomingRemindersCount').textContent = upcomingReminders;
        document.getElementById('overdueRemindersCount').textContent = overdueReminders;
    }

    checkReminders() {
        const now = new Date();
        let hasUpdates = false;

        this.reminders.forEach(reminder => {
            const reminderTime = new Date(reminder.datetime);
            if (!reminder.notified && reminderTime <= now) {
                reminder.notified = true;
                hasUpdates = true;
                this.addActivity(`⏰ REMINDER: "${reminder.title}"`);

                // Show browser notification if permitted
                if (Notification.permission === "granted") {
                    new Notification("Reminder Alert", {
                        body: reminder.title,
                        icon: "/icon.png"
                    });
                } else if (Notification.permission !== "denied") {
                    Notification.requestPermission().then(permission => {
                        if (permission === "granted") {
                            new Notification("Reminder Alert", {
                                body: reminder.title,
                                icon: "/icon.png"
                            });
                        }
                    });
                }

                // Also show alert for immediate attention
                setTimeout(() => {
                    alert(`Reminder: ${reminder.title}`);
                }, 100);
            }
        });

        if (hasUpdates) {
            this.saveReminders();
            this.renderReminders();
            this.updateDashboard();
        }
    }

    // Activity methods
    addActivity(message) {
        const activity = {
            message: message,
            time: new Date().toLocaleTimeString(),
            timestamp: new Date().toISOString()
        };

        this.activityLog.unshift(activity); // Add to beginning

        // Keep only last 50 activities
        if (this.activityLog.length > 50) {
            this.activityLog = this.activityLog.slice(0, 50);
        }

        this.saveActivityLog();
        this.renderActivityLog();
    }

    renderActivityLog() {
        const activityLog = document.getElementById('activityLog');

        if (this.activityLog.length === 0) {
            activityLog.innerHTML = '<p class="empty-state">No activity yet.</p>';
            return;
        }

        activityLog.innerHTML = this.activityLog.map(activity => `
            <div class="activity-item">
                <span>${activity.message}</span>
                <span class="activity-time">${activity.time}</span>
            </div>
        `).join('');
    }

    // Storage methods
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    saveReminders() {
        localStorage.setItem('reminders', JSON.stringify(this.reminders));
    }

    saveActivityLog() {
        localStorage.setItem('activityLog', JSON.stringify(this.activityLog));
    }

    // Request notification permission
    requestNotificationPermission() {
        if (Notification.permission !== "granted" && Notification.permission !== "denied") {
            Notification.requestPermission();
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TodoApp();
    // Request notification permission
    app.requestNotificationPermission();
});