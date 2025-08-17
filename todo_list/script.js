document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const taskCount = document.getElementById('taskCount');
    const allBtn = document.getElementById('allBtn');
    const activeBtn = document.getElementById('activeBtn');
    const completedBtn = document.getElementById('completedBtn');
    const clearBtn = document.getElementById('clearBtn');
    
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    
    // Initialize the app
    renderTasks();
    updateTaskCount();
    updateEmptyState();
    
    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    allBtn.addEventListener('click', () => filterTasks('all'));
    activeBtn.addEventListener('click', () => filterTasks('active'));
    completedBtn.addEventListener('click', () => filterTasks('completed'));
    clearBtn.addEventListener('click', clearAllTasks);
    
    // Functions
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') return;
        
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date()
        };
        
        tasks.unshift(newTask);
        saveTasks();
        
        taskInput.value = '';
        renderTasks();
        updateTaskCount();
        updateEmptyState();
    }
    
    function renderTasks() {
        taskList.innerHTML = '';
        
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }
        
        if (filteredTasks.length === 0) {
            updateEmptyState();
            return;
        } else {
            emptyState.style.display = 'none';
        }
        
        filteredTasks.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = 'task-item bg-white border border-gray-200 rounded-lg p-4 animate-fade-in';
            taskEl.innerHTML = `
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <input 
                            type="checkbox" 
                            ${task.completed ? 'checked' : ''}
                            data-id="${task.id}"
                            class="checkbox h-5 w-5 rounded border-gray-300 text-purple-600 focus:ring-purple(a)500 mr-3 cursor-pointer"
                        >
                        <span class="${task.completed ? 'completed text-gray-400' : 'text-gray-700'}">${task.text}</span>
                    </div>
                    <button 
                        data-id="${task.id}"
                        class="delete-btn text-gray-400 hover:text-red-500"
                    >
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="text-xs text-gray-400 mt-1">
                    ${new Date(task.createdAt).toLocaleString()}
                </div>
            `;
            
            const checkbox = taskEl.querySelector('.checkbox');
            const deleteBtn = taskEl.querySelector('.delete-btn');
            
            checkbox.addEventListener('change', toggleTask);
            deleteBtn.addEventListener('click', deleteTask);
            
            taskList.appendChild(taskEl);
        });
    }
    
    function toggleTask(e) {
        const taskId = parseInt(e.target.dataset.id);
        const task = tasks.find(task => task.id === taskId);
        
        if (task) {
            task.completed = e.target.checked;
            saveTasks();
            renderTasks();
            updateTaskCount();
        }
    }
    
    function deleteTask(e) {
        const taskId = parseInt(e.target.closest('button').dataset.id);
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderTasks();
        updateTaskCount();
        updateEmptyState();
    }
    
    function filterTasks(filter) {
        currentFilter = filter;
        
        // Update active button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active', 'bg-purple-100', 'text-purple-700', 'border-purple-200');
            btn.classList.add('bg-gray-100', 'text-gray-700', 'border-gray-200');
        });
        
        if (filter === 'all') {
            allBtn.classList.add('active', 'bg-purple-100', 'text-purple-700', 'border-purple-200');
        } else if (filter === 'active') {
            activeBtn.classList.add('active', 'bg-purple-100', 'text-purple-700', 'border-purple-200');
        } else if (filter === 'completed') {
            completedBtn.classList.add('active', 'bg-purple-100', 'text-purple-700', 'border-purple-200');
        }
        
        renderTasks();
    }
    
    function clearAllTasks() {
        if (confirm('Are you sure you want to delete all tasks?')) {
            tasks = [];
            saveTasks();
            renderTasks();
            updateTaskCount();
            updateEmptyState();
        }
    }
    
    function updateTaskCount() {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;
        taskCount.textContent = `${completedTasks}/${totalTasks}`;
    }
    
    function updateEmptyState() {
        if (currentFilter === 'all' && tasks.length === 0) {
            emptyState.style.display = 'block';
            taskList.innerHTML = '';
        } else if (currentFilter === 'active' && tasks.filter(task => !task.completed).length === 0) {
            emptyState.style.display = 'block';
            taskList.innerHTML = '';
        } else if (currentFilter === 'completed' && tasks.filter(task => task.completed).length === 0) {
            emptyState.style.display = 'block';
            taskList.innerHTML = '';
        } else {
            emptyState.style.display = 'none';
        }
    }
    
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
});