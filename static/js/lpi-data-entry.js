// LPI Veri Giriş Fonksiyonları
document.addEventListener('DOMContentLoaded', function() {
    // Modal HTML'ini body'nin sonuna ekle
    const modalHTML = `
    <div id="data-entry-modal" class="fixed inset-0 z-50 hidden overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen p-4">
            <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity" id="modal-backdrop"></div>
            
            <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-auto z-10">
                <div class="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-lg px-6 py-4 flex items-center justify-between">
                    <h3 class="text-lg font-medium text-gray-900" id="modal-title">Veri Girişi</h3>
                    <button type="button" class="text-gray-400 hover:text-gray-500" id="close-modal">
                        <span class="sr-only">Kapat</span>
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="px-6 py-4">
                    <input type="hidden" id="indicator-id">
                    
                    <div class="mb-4">
                        <div class="flex items-center justify-between mb-1">
                            <label for="indicator-name" class="block text-sm font-medium text-gray-700">İndikatör</label>
                            <span class="text-xs text-gray-500" id="indicator-frequency"></span>
                        </div>
                        <div class="flex items-center bg-gray-50 px-3 py-2 rounded-md">
                            <i class="fas fa-chart-line text-blue-500 mr-2"></i>
                            <span id="indicator-name" class="text-gray-700"></span>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <label for="entry-date" class="block text-sm font-medium text-gray-700 mb-1">Tarih</label>
                        <input type="date" id="entry-date" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div class="mb-4">
                        <label for="entry-value" class="block text-sm font-medium text-gray-700 mb-1">Değer</label>
                        <div class="flex">
                            <input type="number" id="entry-value" class="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <span class="inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 bg-gray-50 text-gray-500 rounded-r-md" id="indicator-unit">birim</span>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <label for="entry-notes" class="block text-sm font-medium text-gray-700 mb-1">Açıklama (İsteğe Bağlı)</label>
                        <textarea id="entry-notes" rows="2" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Opsiyonel açıklama..."></textarea>
                    </div>
                </div>
                
                <div class="bg-gray-50 px-6 py-3 flex items-center justify-between rounded-b-lg">
                    <button type="button" class="text-gray-700 hover:text-gray-500 text-sm" id="cancel-entry">
                        İptal
                    </button>
                    <button type="button" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm" id="save-entry">
                        Kaydet
                    </button>
                </div>
            </div>
        </div>
    </div>

    <div id="data-history-modal" class="fixed inset-0 z-50 hidden overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen p-4">
            <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity" id="history-modal-backdrop"></div>
            
            <div class="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-auto z-10">
                <div class="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-lg px-6 py-4 flex items-center justify-between">
                    <h3 class="text-lg font-medium text-gray-900" id="history-modal-title">Gelişim Grafiği</h3>
                    <button type="button" class="text-gray-400 hover:text-gray-500" id="close-history-modal">
                        <span class="sr-only">Kapat</span>
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="px-6 py-4">
                    <div class="flex items-center mb-4">
                        <div class="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                            <i class="fas fa-chart-line text-blue-500"></i>
                        </div>
                        <div>
                            <h4 class="text-md font-medium text-gray-900" id="history-indicator-name"></h4>
                            <div class="flex items-center text-sm text-gray-500">
                                <span id="history-indicator-unit" class="mr-2"></span>
                                <span id="history-indicator-frequency"></span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mb-6">
                        <canvas id="history-chart" height="250"></canvas>
                    </div>
                    
                    <div class="border rounded-md overflow-hidden">
                        <table class="min-w-full divide-y divide-gray-200">
                            <thead>
                                <tr class="bg-gray-50">
                                    <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                                    <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Değer</th>
                                    <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Açıklama</th>
                                    <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">İşlem</th>
                                </tr>
                            </thead>
                            <tbody id="history-data" class="bg-white divide-y divide-gray-200">
                                <!-- Veriler JavaScript ile doldurulacak -->
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="bg-gray-50 px-6 py-3 flex justify-end rounded-b-lg">
                    <button type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-md text-sm" id="close-history">
                        Kapat
                    </button>
                </div>
            </div>
        </div>
    </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Veri giriş modalını aç
    const openDataEntryModal = function(indicatorId, name, unit, frequency) {
        const modal = document.getElementById('data-entry-modal');
        
        // Modal içeriğini doldur
        document.getElementById('indicator-id').value = indicatorId;
        document.getElementById('indicator-name').textContent = name;
        document.getElementById('indicator-unit').textContent = unit;
        
        let frequencyText = '';
        switch(frequency) {
            case 'daily': frequencyText = 'Günlük'; break;
            case 'weekly': frequencyText = 'Haftalık'; break;
            case 'biweekly': frequencyText = 'İki Haftalık'; break;
            case 'monthly': frequencyText = 'Aylık'; break;
            case 'quarterly': frequencyText = 'Üç Aylık'; break;
            default: frequencyText = frequency;
        }
        document.getElementById('indicator-frequency').textContent = frequencyText + ' ölçüm';
        
        // Bugünün tarihini varsayılan olarak ayarla
        const today = new Date();
        const formattedDate = today.toISOString().split('T')[0];
        document.getElementById('entry-date').value = formattedDate;
        
        // Modalı göster
        modal.classList.remove('hidden');
    };
    
    // Veri geçmişi modalını aç
    const openDataHistoryModal = function(indicatorId, name, unit, frequency) {
        const modal = document.getElementById('data-history-modal');
        
        // Modal içeriğini doldur
        document.getElementById('history-indicator-name').textContent = name;
        document.getElementById('history-indicator-unit').textContent = unit;
        
        let frequencyText = '';
        switch(frequency) {
            case 'daily': frequencyText = 'Günlük'; break;
            case 'weekly': frequencyText = 'Haftalık'; break;
            case 'biweekly': frequencyText = 'İki Haftalık'; break;
            case 'monthly': frequencyText = 'Aylık'; break;
            case 'quarterly': frequencyText = 'Üç Aylık'; break;
            default: frequencyText = frequency;
        }
        document.getElementById('history-indicator-frequency').textContent = frequencyText + ' ölçüm';
        
        // Yükleniyor göstergesi
        const historyDataContainer = document.getElementById('history-data');
        historyDataContainer.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center"><div class="flex justify-center"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div></div><div class="text-sm text-gray-500 mt-2">Veriler yükleniyor...</div></td></tr>';
        
        // API'den verileri al
        fetch(`/indicator_entries/${indicatorId}`)
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    const entries = result.data;
                    
                    // Veri tablosunu doldur
                    historyDataContainer.innerHTML = '';
                    
                    if (entries.length === 0) {
                        historyDataContainer.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center"><div class="text-sm text-gray-500">Henüz veri girişi yapılmamış</div></td></tr>';
                    } else {
                        // Verileri tabloya ekle
                        displayEntryData(entries, historyDataContainer, unit, indicatorId);
                        
                        // Grafiği oluştur
                        createHistoryChart(entries, name, unit);
                    }
                } else {
                    historyDataContainer.innerHTML = `<tr><td colspan="4" class="px-4 py-8 text-center"><div class="text-sm text-red-500">Hata: ${result.message || 'Veriler alınamadı'}</div></td></tr>`;
                }
            })
            .catch(error => {
                console.error('Veri alma hatası:', error);
                historyDataContainer.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center"><div class="text-sm text-red-500">Veriler alınırken bir hata oluştu</div></td></tr>';
            });
        
        // Modalı göster
        modal.classList.remove('hidden');
    };
    
    // Veri girişlerini tabloya ekle
    const displayEntryData = function(entries, container, unit, indicatorId) {
        
        entries.forEach(entry => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50';
            
            // Tarih
            const dateCell = document.createElement('td');
            dateCell.className = 'px-4 py-2 text-sm text-gray-900';
            
            const date = new Date(entry.date);
            const formattedDate = date.toLocaleDateString('tr-TR', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            dateCell.textContent = formattedDate;
            
            // Değer
            const valueCell = document.createElement('td');
            valueCell.className = 'px-4 py-2 text-sm font-medium text-gray-900';
            valueCell.textContent = entry.value + ' ' + unit;
            
            // Açıklama
            const notesCell = document.createElement('td');
            notesCell.className = 'px-4 py-2 text-sm text-gray-500';
            notesCell.textContent = entry.notes || '-';
            
            // İşlem
            const actionCell = document.createElement('td');
            actionCell.className = 'px-4 py-2 text-sm text-right';
            
            const deleteButton = document.createElement('button');
            deleteButton.className = 'text-red-600 hover:text-red-900';
            deleteButton.innerHTML = '<i class="fas fa-trash"></i>';
            deleteButton.addEventListener('click', function() {
                // Silme işlemi
                if (confirm('Bu veriyi silmek istediğinize emin misiniz?')) {
                    // Silme API çağrısı
                    fetch(`/delete_indicator_entry/${indicatorId}/${entry.id}`, {
                        method: 'DELETE'
                    })
                    .then(response => response.json())
                    .then(result => {
                        if (result.success) {
                            row.remove();
                            
                            // Kalan verileri kontrol et
                            if (container.children.length === 0) {
                                container.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center"><div class="text-sm text-gray-500">Henüz veri girişi yapılmamış</div></td></tr>';
                            } else {
                                // Grafiği güncelle
                                fetch(`/indicator_entries/${indicatorId}`)
                                    .then(response => response.json())
                                    .then(result => {
                                        if (result.success && result.data.length > 0) {
                                            createHistoryChart(result.data, document.getElementById('history-indicator-name').textContent, unit);
                                        }
                                    });
                            }
                            
                            // Başarılı mesajı göster
                            alert('Veri başarıyla silindi!');
                        } else {
                            alert('Hata: ' + (result.message || 'Veri silinemedi'));
                        }
                    })
                    .catch(error => {
                        console.error('Silme hatası:', error);
                        alert('Veri silinirken bir hata oluştu');
                    });
                }
            });
            
            actionCell.appendChild(deleteButton);
            
            // Hücreleri satıra ekle
            row.appendChild(dateCell);
            row.appendChild(valueCell);
            row.appendChild(notesCell);
            row.appendChild(actionCell);
            
            // Satırı tabloya ekle
            container.appendChild(row);
        });
    };
    
    // Gelişim grafiğini oluştur
    const createHistoryChart = function(data, name, unit) {
        const ctx = document.getElementById('history-chart').getContext('2d');
        
        // Eğer önceden bir grafik varsa temizle
        if (window.historyChart) {
            window.historyChart.destroy();
        }
        
        // Verileri tarihe göre sırala (eskiden yeniye)
        const sortedData = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // Verileri hazırla
        const labels = sortedData.map(entry => {
            const date = new Date(entry.date);
            return date.toLocaleDateString('tr-TR', {
                month: 'short',
                day: 'numeric'
            });
        });
        
        const values = sortedData.map(entry => entry.value);
        
        // Grafiği oluştur
        window.historyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: name,
                    data: values,
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true,
                    pointBackgroundColor: 'rgba(59, 130, 246, 1)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.parsed.y} ${unit}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: false,
                        title: {
                            display: true,
                            text: unit
                        }
                    }
                }
            }
        });
    };
    
    // Veri giriş butonlarına tıklama olayı ekle
    document.addEventListener('click', function(e) {
        // Veri giriş butonu
        if (e.target.closest('.add-data-btn')) {
            const button = e.target.closest('.add-data-btn');
            const indicatorId = button.getAttribute('data-indicator-id');
            const name = button.getAttribute('data-indicator-name');
            const unit = button.getAttribute('data-unit');
            const frequency = button.getAttribute('data-frequency');
            
            openDataEntryModal(indicatorId, name, unit, frequency);
        }
        
        // Veri geçmişi butonu
        if (e.target.closest('.data-entry-btn')) {
            const button = e.target.closest('.data-entry-btn');
            const indicatorId = button.getAttribute('data-indicator-id');
            const name = button.getAttribute('data-indicator-name');
            const unit = button.getAttribute('data-unit');
            const frequency = button.getAttribute('data-frequency');
            
            openDataHistoryModal(indicatorId, name, unit, frequency);
        }
        
        // Modalı kapat
        if (e.target.id === 'close-modal' || e.target.id === 'modal-backdrop' || e.target.id === 'cancel-entry') {
            document.getElementById('data-entry-modal').classList.add('hidden');
        }
        
        // Geçmiş modalını kapat
        if (e.target.id === 'close-history-modal' || e.target.id === 'history-modal-backdrop' || e.target.id === 'close-history') {
            document.getElementById('data-history-modal').classList.add('hidden');
        }
        
        // Veri kaydet
        if (e.target.id === 'save-entry') {
            const indicatorId = document.getElementById('indicator-id').value;
            const date = document.getElementById('entry-date').value;
            const value = document.getElementById('entry-value').value;
            const notes = document.getElementById('entry-notes').value;
            
            if (!date || !value) {
                alert('Lütfen tarih ve değer alanlarını doldurun.');
                return;
            }
            
            // Yükleniyor durumunu göster
            const saveButton = document.getElementById('save-entry');
            const originalText = saveButton.innerHTML;
            saveButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i> Kaydediliyor...';
            saveButton.disabled = true;
            
            // API'ye veri gönder
            fetch('/indicator_entry_api', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    indicator_id: indicatorId,
                    date: date,
                    value: parseFloat(value),
                    notes: notes
                })
            })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    // Başarılı mesajı göster
                    alert('Veri başarıyla kaydedildi!');
                    
                    // Modalı kapat
                    document.getElementById('data-entry-modal').classList.add('hidden');
                    
                    // Sayfayı yenile (LPI ilerlemesini güncellemek için)
                    window.location.reload();
                } else {
                    alert('Hata: ' + (result.message || 'Veri kaydedilemedi'));
                    saveButton.innerHTML = originalText;
                    saveButton.disabled = false;
                }
            })
            .catch(error => {
                console.error('Veri kaydetme hatası:', error);
                alert('Veri kaydedilirken bir hata oluştu');
                saveButton.innerHTML = originalText;
                saveButton.disabled = false;
            });
        }
    });
});
