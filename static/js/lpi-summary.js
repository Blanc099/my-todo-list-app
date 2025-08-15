// LPI Summary Script
document.addEventListener('DOMContentLoaded', function() {
    const lpiForm = document.getElementById('lpiForm');
    const formSummary = document.getElementById('form-summary');
    
    if (!lpiForm || !formSummary) return;
    
    // Handle form submission
    lpiForm.addEventListener('submit', function(event) {
        // Prevent the default form submission if you want to show the summary first
        // Comment this line if you want the form to submit normally
        event.preventDefault();
        
        // Get form data
        const formData = new FormData(lpiForm);
        
        // Update summary with form data
        updateSummary(formData);
        
        // Show the summary
        formSummary.classList.remove('hidden');
        
        // Scroll to the summary
        formSummary.scrollIntoView({ behavior: 'smooth' });
        
        // If you want to submit the form after showing the summary, uncomment the line below
        // setTimeout(() => { lpiForm.submit(); }, 2000);
    });
    
    // Function to update the summary
    function updateSummary(formData) {
        // Update LPI main information
        document.getElementById('summary-lpi-name').textContent = formData.get('lpi_name') || 'LPI Adı';
        document.getElementById('summary-unit').textContent = formData.get('unit') || 'Unit';
        document.getElementById('summary-sub-lpi').textContent = formData.get('sub_lpi') || 'SUB-LPI';
        document.getElementById('summary-sub-unit').textContent = formData.get('sub_unit') || 'SUB-Unit';
        
        // Clear existing indicators
        const indicatorsContainer = document.getElementById('summary-indicators');
        indicatorsContainer.innerHTML = '';
        
        // Get all indicator data
        const indicatorData = {};
        
        // Process all form inputs to extract indicator data
        for (const [key, value] of formData.entries()) {
            // Check if this is an indicator field
            const matches = key.match(/indicators\[(\d+)\]\[(.+)\]/);
            if (matches) {
                const index = matches[1];
                const field = matches[2];
                
                // Initialize this indicator if it doesn't exist
                if (!indicatorData[index]) {
                    indicatorData[index] = {};
                }
                
                // Add the field value
                indicatorData[index][field] = value;
            }
        }
        
        // Create indicator cards for each indicator
        Object.values(indicatorData).forEach((indicator, index) => {
            if (!indicator.name) return; // Skip if no name
            
            // Create indicator card
            const card = document.createElement('div');
            card.className = 'border rounded-lg overflow-hidden';
            
            // Card header
            const header = document.createElement('div');
            header.className = 'bg-gray-50 p-3 border-b flex justify-between items-center';
            header.innerHTML = `
                <h5 class="font-medium">${indicator.name || `Takip İndikatörü #${index + 1}`}</h5>
                <span class="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">${indicator.unit || 'Birim'}</span>
            `;
            
            // Card body
            const body = document.createElement('div');
            body.className = 'p-3';
            
            // Create a grid for the details
            const grid = document.createElement('div');
            grid.className = 'grid grid-cols-2 gap-2 text-sm';
            
            // Add details to the grid
            grid.innerHTML = `
                <div class="text-gray-600">Ölçüm Birimi:</div>
                <div>${indicator.measurement_unit || '-'}</div>
                
                <div class="text-gray-600">Ölçüm Sıklığı:</div>
                <div>${indicator.measurement_frequency || '-'}</div>
                
                <div class="text-gray-600">Başlangıç Değeri:</div>
                <div>${indicator.initial_value || '0'}</div>
                
                <div class="text-gray-600">Hedef:</div>
                <div>${indicator.target_value || '0'}</div>
                
                <div class="text-gray-600">Açıklama:</div>
                <div class="col-span-2 mt-1 text-gray-700">${indicator.description || '-'}</div>
            `;
            
            // Add progress bar if values are available
            if (indicator.initial_value && indicator.target_value) {
                const initial = parseFloat(indicator.initial_value) || 0;
                const target = parseFloat(indicator.target_value) || 100;
                // Calculate a simple progress percentage (this is just for visualization)
                const progress = Math.min(100, Math.max(0, (initial / target) * 100));
                
                const progressBar = document.createElement('div');
                progressBar.className = 'mt-3';
                progressBar.innerHTML = `
                    <div class="text-xs text-gray-600 mb-1">İlerleme</div>
                    <div class="w-full bg-gray-200 rounded-full h-2.5">
                        <div class="bg-blue-600 h-2.5 rounded-full" style="width: ${progress}%"></div>
                    </div>
                    <div class="flex justify-between text-xs mt-1">
                        <span>${initial}</span>
                        <span>${target}</span>
                    </div>
                `;
                
                body.appendChild(grid);
                body.appendChild(progressBar);
            } else {
                body.appendChild(grid);
            }
            
            // Assemble the card
            card.appendChild(header);
            card.appendChild(body);
            
            // Add the card to the container
            indicatorsContainer.appendChild(card);
        });
        
        // If no indicators were added, show a message
        if (indicatorsContainer.children.length === 0) {
            indicatorsContainer.innerHTML = '<p class="text-gray-500">Henüz takip indikatörü eklenmedi.</p>';
        }
    }
});
