// Shopping List App JavaScript

class ShoppingListApp {
    constructor() {
        this.items = this.loadFromStorage();
        this.init();
    }

    init() {
        this.bindElements();
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    bindElements() {
        this.itemInput = document.getElementById('itemInput');
        this.addBtn = document.getElementById('addBtn');
        this.shoppingList = document.getElementById('shoppingList');
        this.emptyState = document.getElementById('emptyState');
        this.totalItems = document.getElementById('totalItems');
        this.completedItems = document.getElementById('completedItems');
        this.clearCompleted = document.getElementById('clearCompleted');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addItem());
        this.itemInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addItem();
        });
        this.clearCompleted.addEventListener('click', () => this.clearCompletedItems());
        
        // Auto-focus input on page load
        this.itemInput.focus();
    }

    addItem() {
        const text = this.itemInput.value.trim();        
        if (text === '') {
            this.itemInput.classList.add('error');
            setTimeout(() => this.itemInput.classList.remove('error'), 300);
            return;
        }

        const newItem = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.items.unshift(newItem);
        this.itemInput.value = '';
        this.saveToStorage();
        this.render();
        this.updateStats();
        this.itemInput.focus();
    }

    toggleItem(id) {
        this.items = this.items.map(item => 
            item.id === id ? { ...item, completed: !item.completed } : item
        );
        this.saveToStorage();
        this.render();
        this.updateStats();
    }

    deleteItem(id) {
        this.items = this.items.filter(item => item.id !== id);
        this.saveToStorage();
        this.render();
        this.updateStats();
    }

    clearCompletedItems() {
        this.items = this.items.filter(item => !item.completed);
        this.saveToStorage();
        this.render();
        this.updateStats();    }

    render() {
        if (this.items.length === 0) {
            this.shoppingList.classList.add('hidden');
            this.emptyState.classList.remove('hidden');
            return;
        }

        this.shoppingList.classList.remove('hidden');
        this.emptyState.classList.add('hidden');

        this.shoppingList.innerHTML = this.items.map(item => `
            <li class="shopping-item ${item.completed ? 'completed' : ''}">
                <input 
                    type="checkbox" 
                    class="item-checkbox" 
                    ${item.completed ? 'checked' : ''}
                    onchange="app.toggleItem(${item.id})"
                >
                <span class="item-text">${this.escapeHtml(item.text)}</span>
                <button 
                    class="delete-btn" 
                    onclick="app.deleteItem(${item.id})"
                    title="Delete item"
                >
                    <i class="fas fa-trash"></i>
                </button>
            </li>
        `).join('');
    }

    updateStats() {
        const total = this.items.length;
        const completed = this.items.filter(item => item.completed).length;
        
        this.totalItems.textContent = `${total} item${total !== 1 ? 's' : ''}`;
        this.completedItems.textContent = `${completed} completed`;
        
        // Show/hide clear completed button
        this.clearCompleted.style.display = completed > 0 ? 'block' : 'none';    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToStorage() {
        localStorage.setItem('shoppingListItems', JSON.stringify(this.items));
    }

    loadFromStorage() {
        try {
            const stored = localStorage.getItem('shoppingListItems');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading from storage:', error);
            return [];
        }
    }

    // Export data (for future features)
    exportData() {
        const dataStr = JSON.stringify(this.items, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'shopping-list-backup.json';
        link.click();
        
        URL.revokeObjectURL(url);
    }
}

// Initialize app when page loads
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new ShoppingListApp();
});

// Add error styling to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    .error {
        border-color: #dc3545 !important;
        box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.1) !important;
        animation: shake 0.3s ease-in-out;
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);