// Ana JavaScript dosyası

document.addEventListener('DOMContentLoaded', function() {
    // Görev tamamlama işlevi
    const completeButtons = document.querySelectorAll('.complete-task');
    if (completeButtons) {
        completeButtons.forEach(button => {
            button.addEventListener('click', function() {
                const taskId = this.getAttribute('data-task-id');
                window.location.href = `/complete_task/${taskId}`;
            });
        });
    }
    
    // Görev ekleme formu
    const addTaskForm = document.getElementById('add-task-form');
    if (addTaskForm) {
        addTaskForm.addEventListener('submit', function(e) {
            const taskInput = document.getElementById('task-input');
            if (!taskInput.value.trim()) {
                e.preventDefault();
                alert('Lütfen bir görev girin!');
            }
        });
    }
    
    // Görev filtreleme
    const filterButtons = document.querySelectorAll('.filter-btn');
    if (filterButtons) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                const tasks = document.querySelectorAll('.task-item');
                
                // Aktif filtre butonunu güncelle
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Görevleri filtrele
                tasks.forEach(task => {
                    if (filter === 'all') {
                        task.style.display = 'flex';
                    } else if (filter === 'completed' && task.classList.contains('completed')) {
                        task.style.display = 'flex';
                    } else if (filter === 'pending' && !task.classList.contains('completed')) {
                        task.style.display = 'flex';
                    } else {
                        task.style.display = 'none';
                    }
                });
            });
        });
    }
    
    // Görev sıralama
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const sortBy = this.value;
            const taskList = document.getElementById('task-list');
            const tasks = Array.from(taskList.querySelectorAll('.task-item'));
            
            tasks.sort((a, b) => {
                if (sortBy === 'date-asc') {
                    return new Date(a.getAttribute('data-date')) - new Date(b.getAttribute('data-date'));
                } else if (sortBy === 'date-desc') {
                    return new Date(b.getAttribute('data-date')) - new Date(a.getAttribute('data-date'));
                } else if (sortBy === 'priority') {
                    const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3 };
                    return priorityOrder[a.getAttribute('data-priority')] - priorityOrder[b.getAttribute('data-priority')];
                }
            });
            
            // Sıralanmış görevleri DOM'a ekle
            tasks.forEach(task => taskList.appendChild(task));
        });
    }
    
    // Bildirim kapatma
    const alerts = document.querySelectorAll('.alert');
    if (alerts) {
        alerts.forEach(alert => {
            const closeBtn = alert.querySelector('.close-alert');
            if (closeBtn) {
                closeBtn.addEventListener('click', function() {
                    alert.style.display = 'none';
                });
            }
            
            // 5 saniye sonra otomatik kapat
            setTimeout(() => {
                alert.style.display = 'none';
            }, 5000);
        });
    }
    
    // Mobil menü toggle
    const menuToggle = document.getElementById('menu-toggle');
    const sideMenu = document.getElementById('side-menu');
    if (menuToggle && sideMenu) {
        menuToggle.addEventListener('click', function() {
            sideMenu.classList.toggle('open');
        });
    }
    
    // Tema değiştirme
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark-theme');
            const isDarkTheme = document.body.classList.contains('dark-theme');
            localStorage.setItem('dark-theme', isDarkTheme);
            
            // Tema simgesini güncelle
            const themeIcon = this.querySelector('i');
            if (isDarkTheme) {
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
            } else {
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
            }
        });
        
        // Sayfa yüklendiğinde tema ayarını kontrol et
        const savedTheme = localStorage.getItem('dark-theme');
        if (savedTheme === 'true') {
            document.body.classList.add('dark-theme');
            const themeIcon = themeToggle.querySelector('i');
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        }
    }
    
    // Görev arama
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const tasks = document.querySelectorAll('.task-item');
            
            tasks.forEach(task => {
                const taskTitle = task.querySelector('.task-title').textContent.toLowerCase();
                if (taskTitle.includes(searchTerm)) {
                    task.style.display = 'flex';
                } else {
                    task.style.display = 'none';
                }
            });
        });
    }
    
    // Tarih seçici
    const datePickers = document.querySelectorAll('.date-picker');
    if (datePickers.length > 0) {
        datePickers.forEach(picker => {
            // Burada flatpickr veya başka bir tarih seçici kütüphanesi kullanılabilir
            // Örnek: flatpickr(picker, { dateFormat: 'd.m.Y' });
        });
    }
    
    // Görev düzenleme modalı
    const editButtons = document.querySelectorAll('.edit-task');
    const editModal = document.getElementById('edit-task-modal');
    const closeModal = document.querySelector('.close-modal');
    
    if (editButtons && editModal) {
        editButtons.forEach(button => {
            button.addEventListener('click', function() {
                const taskId = this.getAttribute('data-task-id');
                const taskTitle = this.closest('.task-item').querySelector('.task-title').textContent;
                const taskPriority = this.closest('.task-item').getAttribute('data-priority');
                const taskDueDate = this.closest('.task-item').getAttribute('data-date');
                
                // Modal form alanlarını doldur
                document.getElementById('edit-task-id').value = taskId;
                document.getElementById('edit-task-title').value = taskTitle;
                document.getElementById('edit-task-priority').value = taskPriority;
                document.getElementById('edit-task-due-date').value = taskDueDate;
                
                // Modalı göster
                editModal.style.display = 'block';
            });
        });
        
        if (closeModal) {
            closeModal.addEventListener('click', function() {
                editModal.style.display = 'none';
            });
        }
        
        // Modal dışına tıklayınca kapat
        window.addEventListener('click', function(e) {
            if (e.target === editModal) {
                editModal.style.display = 'none';
            }
        });
    }
}); 