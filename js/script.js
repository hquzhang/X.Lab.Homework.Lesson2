// 获取DOM元素
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoItems = document.getElementById('todo-items');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.querySelector('.clear-completed-btn');
const clearAllBtn = document.querySelector('.clear-all-btn');
const totalCountEl = document.getElementById('total-count');
const activeCountEl = document.getElementById('active-count');
const completedCountEl = document.getElementById('completed-count');

// 当前筛选状态
let currentFilter = 'all';

// LocalStorage 相关函数
const STORAGE_KEY = 'todoList';

// 保存待办事项到 LocalStorage
function saveTodos() {
    const todos = [];
    const allTodos = todoItems.querySelectorAll('li');
    
    allTodos.forEach(todo => {
        const id = todo.getAttribute('data-id');
        const text = todo.querySelector('.task-text').textContent;
        const completed = todo.classList.contains('completed');
        
        todos.push({ id, text, completed });
    });
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// 从 LocalStorage 加载待办事项
function loadTodos() {
    const todosData = localStorage.getItem(STORAGE_KEY);
    
    if (todosData) {
        const todos = JSON.parse(todosData);
        todos.forEach(todo => {
            addTodo(todo.text, todo.id, todo.completed);
        });
    }
}

// 更新统计信息
function updateStats() {
    const allTodos = todoItems.querySelectorAll('li');
    const completedTodos = todoItems.querySelectorAll('li.completed');
    const activeTodos = allTodos.length - completedTodos.length;
    
    totalCountEl.textContent = allTodos.length;
    activeCountEl.textContent = activeTodos;
    completedCountEl.textContent = completedTodos.length;
    
    // 更新按钮文字，显示任务数量
    clearCompletedBtn.textContent = `清除已完成 (${completedTodos.length})`;
    clearAllBtn.textContent = `清空所有 (${allTodos.length})`;
}

// 添加待办事项函数
function addTodo(text, id = null, completed = false) {
    // 创建新的li元素
    const li = document.createElement('li');
    
    // 设置唯一ID
    const todoId = id || Date.now().toString();
    li.setAttribute('data-id', todoId);
    
    // 如果是已完成状态，添加completed类
    if (completed) {
        li.classList.add('completed');
    }
    
    // 创建任务文本的span元素
    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = text;
    
    // 创建按钮容器
    const btnContainer = document.createElement('div');
    btnContainer.className = 'btn-container';
    
    // 创建"完成"按钮
    const completeBtn = document.createElement('button');
    completeBtn.className = 'complete-btn';
    completeBtn.textContent = completed ? '取消完成' : '完成';
    
    completeBtn.addEventListener('click', function(e) {
        e.stopPropagation(); // 阻止事件冒泡
        
        // 切换完成状态
        li.classList.toggle('completed');
        
        // 根据状态更新按钮文字
        if (li.classList.contains('completed')) {
            completeBtn.textContent = '取消完成';
        } else {
            completeBtn.textContent = '完成';
        }
        
        // 保存到 LocalStorage
        saveTodos();
        // 更新统计信息
        updateStats();
        // 切换后重新应用筛选
        filterTodos(currentFilter);
    });
    
    // 创建"删除"按钮
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '删除';
    deleteBtn.addEventListener('click', function(e) {
        e.stopPropagation(); // 阻止事件冒泡
        li.remove(); // 从DOM中移除该列表项
        saveTodos(); // 保存到 LocalStorage
        updateStats(); // 更新统计信息
    });
    
    // 将按钮添加到按钮容器
    btnContainer.appendChild(completeBtn);
    btnContainer.appendChild(deleteBtn);
    
    // 将文本和按钮容器添加到li
    li.appendChild(taskText);
    li.appendChild(btnContainer);
    
    // 将li添加到列表中
    todoItems.appendChild(li);
    
    // 更新统计信息
    updateStats();
}

// 筛选任务函数
function filterTodos(filter) {
    currentFilter = filter;
    const allTodos = todoItems.querySelectorAll('li');
    
    allTodos.forEach(todo => {
        const isCompleted = todo.classList.contains('completed');
        
        switch(filter) {
            case 'all':
                todo.classList.remove('hidden');
                break;
            case 'active':
                if (isCompleted) {
                    todo.classList.add('hidden');
                } else {
                    todo.classList.remove('hidden');
                }
                break;
            case 'completed':
                if (isCompleted) {
                    todo.classList.remove('hidden');
                } else {
                    todo.classList.add('hidden');
                }
                break;
        }
    });
}

// 清除已完成任务
function clearCompleted() {
    const completedTodos = todoItems.querySelectorAll('li.completed');
    completedTodos.forEach(todo => todo.remove());
    saveTodos(); // 保存到 LocalStorage
    updateStats(); // 更新统计信息
}

// 清空所有任务
function clearAll() {
    if (todoItems.children.length === 0) {
        return;
    }
    
    if (confirm('确定要清空所有任务吗？')) {
        todoItems.innerHTML = '';
        saveTodos(); // 保存到 LocalStorage
        updateStats(); // 更新统计信息
    }
}

// 检查任务是否已存在
function isTodoExists(text) {
    const allTodos = todoItems.querySelectorAll('li');
    for (let todo of allTodos) {
        const taskText = todo.querySelector('.task-text').textContent;
        if (taskText === text) {
            return true;
        }
    }
    return false;
}

// 监听表单提交事件
todoForm.addEventListener('submit', function(e) {
    // 阻止表单默认提交行为
    e.preventDefault();
    
    // 获取输入框的值并去除首尾空格
    const todoText = todoInput.value.trim();
    
    // 如果输入不为空，则添加待办事项
    if (todoText) {
        // 检查是否已存在同名任务
        if (isTodoExists(todoText)) {
            alert('该任务已存在，请勿重复添加！');
            todoInput.focus();
            return;
        }
        
        addTodo(todoText);
        saveTodos(); // 保存到 LocalStorage
        // 清空输入框
        todoInput.value = '';
        // 让输入框重新获得焦点
        todoInput.focus();
    }
});

// 筛选按钮点击事件
filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        // 移除所有按钮的active类
        filterBtns.forEach(b => b.classList.remove('active'));
        // 给当前按钮添加active类
        this.classList.add('active');
        // 获取筛选类型并应用
        const filter = this.getAttribute('data-filter');
        filterTodos(filter);
    });
});

// 清除已完成按钮点击事件
clearCompletedBtn.addEventListener('click', clearCompleted);

// 清空所有按钮点击事件
clearAllBtn.addEventListener('click', clearAll);

// 页面加载时从 LocalStorage 读取数据
document.addEventListener('DOMContentLoaded', function() {
    loadTodos();
    updateStats(); // 确保按钮文字正确显示
});