const Storage = {
    getFoods() {
        const foods = localStorage.getItem('calorieTrackerFoods');
        return foods ? JSON.parse(foods) : [];
    },
    
    saveFoods(foods) {
        localStorage.setItem('calorieTrackerFoods', JSON.stringify(foods));
    },
    
    getGoal() {
        const goal = localStorage.getItem('calorieTrackerGoal');
        return goal ? parseInt(goal) : 2000;
    },
    
    saveGoal(goal) {
        localStorage.setItem('calorieTrackerGoal', goal.toString());
    }
};

class CalorieTracker {
    constructor() {
        this.foods = Storage.getFoods();
        this.goal = Storage.getGoal();
        this.currentFilter = 'all';
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.render();
    }
    
    bindEvents() {
        document.getElementById('food-form').addEventListener('submit', (e) => this.handleAddFood(e));
        document.getElementById('update-goal').addEventListener('click', () => this.handleUpdateGoal());
        document.getElementById('clear-all').addEventListener('click', () => this.handleClearAll());
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });
    }
    
    handleAddFood(e) {
        e.preventDefault();
        
        const nameInput = document.getElementById('food-name');
        const caloriesInput = document.getElementById('food-calories');
        const mealSelect = document.getElementById('meal-type');
        
        const food = {
            id: Date.now(),
            name: nameInput.value.trim(),
            calories: parseInt(caloriesInput.value),
            meal: mealSelect.value,
            date: new Date().toLocaleDateString()
        };
        
        this.foods.push(food);
        Storage.saveFoods(this.foods);
        
        nameInput.value = '';
        caloriesInput.value = '';
        
        this.render();
    }
    
    handleDeleteFood(id) {
        this.foods = this.foods.filter(food => food.id !== id);
        Storage.saveFoods(this.foods);
        this.render();
    }
    
    handleUpdateGoal() {
        const goalInput = document.getElementById('daily-goal');
        const newGoal = parseInt(goalInput.value);
        
        if (newGoal >= 500 && newGoal <= 10000) {
            this.goal = newGoal;
            Storage.saveGoal(this.goal);
            this.render();
        }
    }
    
    handleClearAll() {
        if (this.foods.length > 0 && confirm('Clear all food entries?')) {
            this.foods = [];
            Storage.saveFoods(this.foods);
            this.render();
        }
    }
    
    handleFilter(e) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        this.currentFilter = e.target.dataset.filter;
        this.renderFoodList();
    }
    
    getTotalCalories() {
        return this.foods.reduce((sum, food) => sum + food.calories, 0);
    }
    
    getFilteredFoods() {
        if (this.currentFilter === 'all') {
            return this.foods;
        }
        return this.foods.filter(food => food.meal === this.currentFilter);
    }
    
    updateSummary() {
        const consumed = this.getTotalCalories();
        const remaining = this.goal - consumed;
        
        document.getElementById('consumed').textContent = consumed;
        document.getElementById('goal').textContent = this.goal;
        document.getElementById('remaining').textContent = remaining;
    }
    
    createFoodItem(food) {
        const li = document.createElement('li');
        li.className = 'food-item';
        
        li.innerHTML = `
            <div class="food-info">
                <span class="food-name">${food.name}</span>
                <span class="food-meta">${food.meal.charAt(0).toUpperCase() + food.meal.slice(1)} - ${food.date}</span>
            </div>
            <div class="food-actions">
                <span class="food-calories">${food.calories} kcal</span>
                <button class="btn-delete" data-id="${food.id}">Delete</button>
            </div>
        `;
        
        li.querySelector('.btn-delete').addEventListener('click', () => {
            this.handleDeleteFood(food.id);
        });
        
        return li;
    }
    
    renderFoodList() {
        const foodList = document.getElementById('food-list');
        const filteredFoods = this.getFilteredFoods();
        
        foodList.innerHTML = '';
        
        if (filteredFoods.length === 0) {
            foodList.innerHTML = '<li class="empty-state">No food entries found</li>';
            return;
        }
        
        filteredFoods.forEach(food => {
            foodList.appendChild(this.createFoodItem(food));
        });
    }
    
    render() {
        this.updateSummary();
        this.renderFoodList();
        document.getElementById('daily-goal').value = this.goal;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CalorieTracker();
});
