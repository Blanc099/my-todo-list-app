from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
import os
import random
from datetime import datetime, timedelta
import json

app = Flask(__name__)
app.secret_key = os.urandom(24)

# Finans işlemleri için veri
finance_list = []

# CORS için basit bir header (geliştirme için yeterli)
from flask import make_response
@app.after_request
def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return response

# Motivasyon mesajları listesi
motivation_messages = [
    "Bugün yapacağın küçük adımlar, yarın büyük başarılara dönüşecek.",
    "Her görev tamamlandığında, hedeflerine bir adım daha yaklaşıyorsun.",
    "Başarı, her gün biraz daha iyisini yapmaktır.",
    "Zamanını yönetmek, hayatını yönetmektir.",
    "Planlama, başarının yarısıdır.",
    "Küçük adımlar büyük yolculukları tamamlar.",
    "Bugün dünden daha verimli ol, yarın bugünden daha verimli olacaksın.",
    "Erteleme, fırsatların düşmanıdır.",
    "Hedeflerine ulaşmak için her gün bir adım at.",
    "Disiplin, özgürlüğün yoludur."
]

# Örnek görevler (gerçek uygulamada veritabanı kullanılacak)
tasks = []

# Örnek LPI listesi (gerçek uygulamada veritabanı kullanılacak)
lpi_list = []

# Indicator veri giriş kayıtları için
indicator_entries = {}

data_file = 'data.json'
if os.path.exists(data_file):
    with open(data_file, 'r', encoding='utf-8') as f:
        all_data = json.load(f)
        tasks = all_data.get('tasks', [])
        lpi_list = all_data.get('lpi_list', [])
        indicator_entries = all_data.get('indicator_entries', {})
else:
    # Varsayılan görevler
    tasks = [
        {
            'id': 1,
            'title': 'Proje planını hazırla',
            'completed': False,
            'priority': 'high',
            'due_date': (datetime.now() + timedelta(days=1)).strftime('%d.%m.%Y'),
            'created_at': datetime.now().strftime('%d.%m.%Y'),
            'lpi_subject': 'Proje Yönetimi',
            'responsible_leader': 'Ahmet Yılmaz',
            'support': 'Tasarım Ekibi',
            'start_date': datetime.now().strftime('%d.%m.%Y'),
            'target_deadline_date': (datetime.now() + timedelta(days=5)).strftime('%d.%m.%Y'),
            'completion_date': None,
            'comment_note': 'Proje paydaşlarıyla toplantı düzenle',
            'son_durum': 'GO'
        },
        {
            'id': 2,
            'title': 'E-postaları yanıtla',
            'completed': False,
            'priority': 'medium',
            'due_date': (datetime.now() + timedelta(days=2)).strftime('%d.%m.%Y'),
            'created_at': datetime.now().strftime('%d.%m.%Y'),
            'lpi_subject': 'İletişim',
            'responsible_leader': 'Mehmet Kaya',
            'support': 'Asistan',
            'start_date': datetime.now().strftime('%d.%m.%Y'),
            'target_deadline_date': (datetime.now() + timedelta(days=2)).strftime('%d.%m.%Y'),
            'completion_date': None,
            'comment_note': 'Öncelikli e-postaları önce yanıtla',
            'son_durum': 'PAU'
        },
        {
            'id': 3,
            'title': 'Toplantı notlarını düzenle',
            'completed': True,
            'priority': 'low',
            'due_date': datetime.now().strftime('%d.%m.%Y'),
            'created_at': (datetime.now() - timedelta(days=1)).strftime('%d.%m.%Y'),
            'lpi_subject': 'Dokümantasyon',
            'responsible_leader': 'Ayşe Demir',
            'support': 'İK Ekibi',
            'start_date': (datetime.now() - timedelta(days=2)).strftime('%d.%m.%Y'),
            'target_deadline_date': datetime.now().strftime('%d.%m.%Y'),
            'completion_date': datetime.now().strftime('%d.%m.%Y'),
            'comment_note': 'Tüm katılımcılara notları e-posta ile gönder',
            'son_durum': 'STOP'
        },
        {
            'id': 4,
            'title': 'Haftalık gözden geçirme',
            'completed': False,
            'priority': 'perpetual',
            'due_date': (datetime.now() + timedelta(days=7)).strftime('%d.%m.%Y'),
            'created_at': datetime.now().strftime('%d.%m.%Y'),
            'lpi_subject': 'Düzenli Takip',
            'responsible_leader': 'Hakan Ulusoy',
            'support': 'Tüm Ekip',
            'start_date': datetime.now().strftime('%d.%m.%Y'),
            'target_deadline_date': (datetime.now() + timedelta(days=365)).strftime('%d.%m.%Y'),
            'completion_date': None,
            'comment_note': 'Her cuma günü yapılacak',
            'son_durum': 'Perpetual'
        }
    ]
    lpi_list = [
        {
            'id': 1,
            'name': 'Verimlilik Endeksi',
            'measurement_unit': 'Puan',
            'measurement_frequency': 'Haftalık',
            'initial_value': 50,
            'target_value': 90,
            'unit': '/100',
            'current_value': 78,
            'progress': 70
        },
        {
            'id': 2,
            'name': 'Çalışma Süresi',
            'measurement_unit': 'Saat',
            'measurement_frequency': 'Günlük',
            'initial_value': 2,
            'target_value': 8,
            'unit': 'saat/gün',
            'current_value': 6,
            'progress': 66
        },
        {
            'id': 3,
            'name': 'Görev Tamamlama Oranı',
            'measurement_unit': 'Yüzde',
            'measurement_frequency': 'Haftalık',
            'initial_value': 40,
            'target_value': 95,
            'unit': '%',
            'current_value': 85,
            'progress': 81
        }
    ]

@app.route('/')
def dashboard():
    # Tamamlanan ve bekleyen görevleri hesapla
    completed_tasks = sum(1 for task in tasks if task['completed'])
    pending_tasks = len(tasks) - completed_tasks
    
    # Verimlilik puanını hesapla (örnek bir hesaplama)
    if len(tasks) > 0:
        productivity_score = int((completed_tasks / len(tasks)) * 100)
    else:
        productivity_score = 0
    
    # Yaklaşan görevleri filtrele (tamamlanmamış ve tarihe göre sıralı)
    upcoming_tasks = [task for task in tasks if not task['completed']]
    upcoming_tasks = sorted(upcoming_tasks, key=lambda x: x['due_date'])[:5]  # En yakın 5 görev
    
    # Rastgele bir motivasyon mesajı seç
    motivation_message = random.choice(motivation_messages)
    
    # Güncel tarihi formatla
    current_date = datetime.now().strftime('%d %B %Y, %A')
    
    return render_template(
        'dashboard.html', 
        username="Hakan", 
        tasks=tasks,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        productivity_score=productivity_score,
        upcoming_tasks=upcoming_tasks,
        motivation_message=motivation_message,
        current_date=current_date
    )

@app.route('/add_task', methods=['POST'])
def add_task():
    task_title = request.form.get('task')
    priority = request.form.get('priority', 'medium')
    due_date = request.form.get('due_date')
    lpi_subject = request.form.get('lpi_subject')
    responsible_leader = request.form.get('responsible_leader')
    support = request.form.get('support')
    start_date = request.form.get('start_date')
    target_deadline_date = request.form.get('target_deadline_date')
    comment_note = request.form.get('comment_note')
    son_durum = request.form.get('son_durum', 'GO')
    
    if task_title:
        # Yeni görev oluştur
        new_task = {
            'id': len(tasks) + 1,
            'title': task_title,
            'completed': False,
            'priority': priority,
            'due_date': due_date if due_date else (datetime.now() + timedelta(days=3)).strftime('%d.%m.%Y'),
            'created_at': datetime.now().strftime('%d.%m.%Y'),
            'lpi_subject': lpi_subject,
            'responsible_leader': responsible_leader,
            'support': support,
            'start_date': start_date if start_date else datetime.now().strftime('%d.%m.%Y'),
            'target_deadline_date': target_deadline_date if target_deadline_date else (datetime.now() + timedelta(days=7)).strftime('%d.%m.%Y'),
            'completion_date': None,
            'comment_note': comment_note,
            'son_durum': son_durum
        }
        tasks.append(new_task)
        flash('Görev başarıyla eklendi!', 'success')
    save_all()
    return redirect(url_for('todolist'))

@app.route('/delete_task/<int:task_id>')
def delete_task(task_id):
    for i, task in enumerate(tasks):
        if task['id'] == task_id:
            del tasks[i]
            flash(f'Görev silindi!', 'success')
            break
    save_all()
    return redirect(url_for('todolist'))

@app.route('/edit_task/<int:task_id>')
def edit_task(task_id):
    # Düzenlenecek görevi bul
    edited_task = None
    for task in tasks:
        if task['id'] == task_id:
            edited_task = task
            break
            
    if edited_task:
        # Düzenleme sayfasına görev bilgileri ile birlikte yönlendir
        return render_template(
            'todolist.html',
            username="Hakan",
            tasks=sorted(tasks, key=lambda x: x['start_date']),
            task_stats={
                'total': len(tasks),
                'completed': sum(1 for task in tasks if task['completed']),
                'pending': sum(1 for task in tasks if not task['completed']),
                'high_priority': sum(1 for task in tasks if task['priority'] == 'high'),
                'medium_priority': sum(1 for task in tasks if task['priority'] == 'medium'),
                'low_priority': sum(1 for task in tasks if task['priority'] == 'low'),
                'perpetual': sum(1 for task in tasks if task['priority'] == 'perpetual')
            },
            task_categories=['İş', 'Kişisel', 'Eğitim', 'Sağlık', 'Sosyal', 'Finans'],
            edited_task=edited_task
        )
    
    flash('Düzenlenecek görev bulunamadı.', 'error')
    return redirect(url_for('todolist'))

@app.route('/complete_task/<int:task_id>', methods=['GET', 'POST'])
def complete_task(task_id):
    if request.method == 'POST':
        completion_date = request.form.get('completion_date')
        
        for task in tasks:
            if task['id'] == task_id:
                task['completed'] = True
                task['completion_date'] = completion_date if completion_date else datetime.now().strftime('%d.%m.%Y')
                flash(f'"{task["title"]}" görevi tamamlandı!', 'success')
                break
        save_all()
        return redirect(url_for('todolist'))
    else:
        # Tamamlanacak görevi bul
        target_task = None
        for task in tasks:
            if task['id'] == task_id:
                target_task = task
                break
                
        if target_task:
            # Tamamlama tarihi giriş formunu göster
            return render_template(
                'complete_task.html',
                username="Hakan",
                task=target_task
            )
        
        flash('Tamamlanacak görev bulunamadı.', 'error')
        return redirect(url_for('todolist'))

@app.route('/update_task/<int:task_id>', methods=['POST'])
def update_task(task_id):
    # Formdan bilgileri al
    task_title = request.form.get('task')
    priority = request.form.get('priority', 'medium')
    due_date = request.form.get('due_date')
    lpi_subject = request.form.get('lpi_subject')
    responsible_leader = request.form.get('responsible_leader')
    support = request.form.get('support')
    start_date = request.form.get('start_date')
    target_deadline_date = request.form.get('target_deadline_date')
    comment_note = request.form.get('comment_note')
    son_durum = request.form.get('son_durum', 'GO')
    
    # Güncellenecek görevi bul ve güncelle
    for task in tasks:
        if task['id'] == task_id:
            task['title'] = task_title
            task['priority'] = priority
            task['due_date'] = due_date if due_date else task['due_date']
            task['lpi_subject'] = lpi_subject
            task['responsible_leader'] = responsible_leader
            task['support'] = support
            task['start_date'] = start_date if start_date else task['start_date']
            task['target_deadline_date'] = target_deadline_date if target_deadline_date else task['target_deadline_date']
            task['comment_note'] = comment_note
            task['son_durum'] = son_durum
            flash(f'Görev başarıyla güncellendi!', 'success')
            break
    save_all()
    return redirect(url_for('todolist'))

@app.route('/todolist')
def todolist():
    # Durum filtresi ve sıralama parametrelerini al
    durum_filter = request.args.get('durum')
    sort_by = request.args.get('sort', 'start_date')  # Varsayılan olarak start_date'e göre sırala
    
    # Filtreleme
    filtered_tasks = tasks
    if durum_filter == 'Completed':
        filtered_tasks = [task for task in tasks if task['completed']]
    elif durum_filter == 'GO_Perpetual':
        filtered_tasks = [task for task in tasks if (task['son_durum'] == 'GO' or task['son_durum'] == 'Perpetual') and not task['completed']]
    elif durum_filter:
        filtered_tasks = [task for task in tasks if task['son_durum'] == durum_filter and not task['completed']]
    else:
        # Varsayılan olarak, tamamlanmamış görevleri göster
        filtered_tasks = [task for task in tasks if not task['completed']]
    
    # Sıralama
    if sort_by == 'priority':
        sorted_tasks = sorted(filtered_tasks, key=lambda x: (
            0 if x['priority'] == 'high' else 1 if x['priority'] == 'medium' else 2 if x['priority'] == 'low' else 3
        ))
    elif sort_by == 'due_date':
        sorted_tasks = sorted(filtered_tasks, key=lambda x: x['due_date'])
    elif sort_by == 'lpi':
        sorted_tasks = sorted(filtered_tasks, key=lambda x: x['lpi_subject'])
    elif sort_by == 'responsible':
        sorted_tasks = sorted(filtered_tasks, key=lambda x: x['responsible_leader'])
    elif sort_by == 'support':
        sorted_tasks = sorted(filtered_tasks, key=lambda x: x['support'])
    elif sort_by == 'target_date':
        sorted_tasks = sorted(filtered_tasks, key=lambda x: x['target_deadline_date'])
    elif sort_by == 'son_durum':
        sorted_tasks = sorted(filtered_tasks, key=lambda x: x['son_durum'])
    else:  # Varsayılan olarak start_date'e göre sırala
        sorted_tasks = sorted(filtered_tasks, key=lambda x: x['start_date'])
    
    # Görev istatistiklerini hesapla
    task_stats = {
        'total': len(tasks),
        'completed': sum(1 for task in tasks if task['completed']),
        'pending': sum(1 for task in tasks if not task['completed']),
        'high_priority': sum(1 for task in tasks if task['priority'] == 'high'),
        'medium_priority': sum(1 for task in tasks if task['priority'] == 'medium'),
        'low_priority': sum(1 for task in tasks if task['priority'] == 'low'),
        'perpetual': sum(1 for task in tasks if task['priority'] == 'perpetual')
    }
    
    # Görev kategorilerini hazırla (örnek)
    task_categories = ['İş', 'Kişisel', 'Eğitim', 'Sağlık', 'Sosyal', 'Finans']
    
    return render_template(
        'todolist.html', 
        username="Hakan", 
        tasks=sorted_tasks,
        task_stats=task_stats,
        task_categories=task_categories,
        durum_filter=durum_filter,
        edited_task=None
    )

@app.route('/grafikler')
def grafikler():
    # Grafikler sayfası için gerekli verileri hazırla ✓
    # Görev tamamlama oranları verilerini hazırla ✓
    task_completion_data = {
        'days': ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'],
        'completed': [5, 7, 4, 6, 8, 3, 2],
        'pending': [2, 1, 3, 2, 1, 1, 0]
    }
    
    # Zaman kullanımı verilerini hazırla ✓
    time_usage_data = {
        'categories': ['Üretken Çalışma', 'Toplantılar', 'Molalar', 'Planlama', 'Diğer'],
        'values': [45, 20, 15, 10, 10]
    }
    
    # Kategori performansı verilerini hazırla ✓
    category_performance_data = {
        'categories': ['İş', 'Kişisel', 'Eğitim', 'Sağlık', 'Sosyal', 'Finans'],
        'values': [85, 70, 60, 90, 75, 65]
    }
    
    # Görev dağılımı verilerini hazırla ✓
    task_distribution_data = {
        'categories': ['İş', 'Kişisel', 'Eğitim', 'Sağlık', 'Sosyal', 'Finans'],
        'values': [35, 20, 15, 10, 10, 10]
    }
    
    # Öncelik analizi verilerini hazırla ✓
    priority_analysis_data = {
        'priorities': ['Yüksek', 'Orta', 'Düşük'],
        'completed': [8, 12, 6],
        'pending': [4, 6, 10]
    }
    
    # İlerleme trendleri verilerini hazırla ✓
    progress_trends_data = {
        'dates': ['1 Oca', '2 Oca', '3 Oca', '4 Oca', '5 Oca', '6 Oca', '7 Oca', '8 Oca', 
                 '9 Oca', '10 Oca', '11 Oca', '12 Oca', '13 Oca', '14 Oca', '15 Oca'],
        'tasks_completed': [30, 40, 35, 50, 49, 60, 70, 91, 125, 150, 160, 175, 180, 170, 160],
        'productivity_scores': [60, 65, 63, 70, 72, 75, 78, 80, 82, 85, 87, 90, 92, 90, 88]
    }
    
    return render_template(
        'grafikler.html', 
        username="Hakan",
        task_completion_data=task_completion_data,
        time_usage_data=time_usage_data,
        category_performance_data=category_performance_data,
        task_distribution_data=task_distribution_data,
        priority_analysis_data=priority_analysis_data,
        progress_trends_data=progress_trends_data
    )

@app.route('/lpi')
def lpi():
    return render_template(
        'lpi.html', 
        username="Hakan",
        lpi_list=lpi_list
    )

@app.route('/add_lpi', methods=['POST'])
def add_lpi():
    # Check if the request is JSON (from our dynamic form) or form data (from traditional form)
    if request.is_json:
        data = request.get_json()
        lpi_name = data.get('lpi_name')
        unit = data.get('unit')
        sub_lpi = data.get('sub_lpi')
        sub_unit = data.get('sub_unit')
        indicators = data.get('indicators', [])
        
        # Create main LPI record
        new_lpi = {
            'id': len(lpi_list) + 1,
            'name': lpi_name,
            'unit': unit,
            'sub_lpi': sub_lpi,
            'sub_unit': sub_unit,
            'indicators': [],
            'current_value': 0,  # Will be calculated based on indicators
            'progress': 0        # Will be calculated based on indicators
        }
        
        # Process each indicator
        for indicator in indicators:
            if not indicator.get('name'):  # Skip empty indicators
                continue
                
            # Convert numeric values
            initial_value = indicator.get('initial_value', '0')
            target_value = indicator.get('target_value', '0')
            try:
                initial_value = float(initial_value)
                target_value = float(target_value)
            except (ValueError, TypeError):
                initial_value = 0
                target_value = 0
                
            # Calculate progress for this indicator
            progress = 0
            if target_value > initial_value:
                progress = int(((initial_value - initial_value) / (target_value - initial_value)) * 100)
            elif target_value == initial_value and target_value > 0:
                progress = 100
                
            # Create indicator object with a unique ID
            indicator_obj = {
                'id': f"ind_{len(lpi_list) + 1}_{len(new_lpi['indicators']) + 1}",  # Create a unique ID
                'name': indicator.get('name'),
                'unit': indicator.get('unit'),
                'measurement_unit': indicator.get('measurement_unit'),
                'measurement_frequency': indicator.get('measurement_frequency'),
                'initial_value': initial_value,
                'target_value': target_value,
                'current_value': initial_value,  # Start with initial value
                'description': indicator.get('description', ''),
                'progress': progress
            }
            
            new_lpi['indicators'].append(indicator_obj)
        
        # Add the new LPI to the list
        lpi_list.append(new_lpi)
        
        # Save data to file
        save_all()
        
        # Return JSON response
        return jsonify({'success': True, 'message': 'LPI başarıyla eklendi!'})
    else:
        # Handle traditional form submission for backward compatibility
        lpi_name = request.form.get('lpi_name')
        measurement_unit = request.form.get('measurement_unit')
        measurement_frequency = request.form.get('measurement_frequency')
        initial_value = request.form.get('initial_value')
        target_value = request.form.get('target_value')
        unit = request.form.get('unit')
        
        # Convert string values to numbers
        try:
            initial_value = float(initial_value)
            target_value = float(target_value)
        except (ValueError, TypeError):
            initial_value = 0
            target_value = 0
            
        new_lpi = {
            'id': len(lpi_list) + 1,
            'name': lpi_name,
            'measurement_unit': measurement_unit,
            'measurement_frequency': measurement_frequency,
            'initial_value': initial_value,
            'target_value': target_value,
            'unit': unit,
            'current_value': initial_value,
            'progress': 0
        }
        lpi_list.append(new_lpi)
        flash('LPI başarıyla eklendi!', 'success')
        return redirect(url_for('lpi'))

@app.route('/edit_lpi/<int:lpi_id>')
def edit_lpi(lpi_id):
    # LPI düzenleme işlemi
    flash('Düzenleme özelliği henüz tamamlanmadı.', 'info')
    return redirect(url_for('lpi'))

@app.route('/delete_lpi/<int:lpi_id>')
def delete_lpi(lpi_id):
    global lpi_list
    lpi_list = [lpi for lpi in lpi_list if lpi['id'] != lpi_id]
    flash('LPI başarıyla silindi!', 'success')
    return redirect(url_for('lpi'))

@app.route('/save_all', methods=['POST', 'GET'])
def save_all():
    all_data = {
        'tasks': tasks,
        'lpi_list': lpi_list,
        'indicator_entries': indicator_entries
    }
    with open(data_file, 'w', encoding='utf-8') as f:
        json.dump(all_data, f, ensure_ascii=False, indent=4)

    # Only flash and redirect if it's a POST request (user initiated)
    if request.method == 'POST':
        flash('Tüm veriler kaydedildi!', 'success')
        return redirect(url_for('dashboard'))
    return {'success': True}  # For programmatic calls

@app.route('/finance')
def finance():
    return render_template('finance.html')

@app.route('/api/lpi_list')
def lpi_list_api():
    return jsonify(lpi_list)

@app.route('/api/finance/list', methods=['GET'])
def finance_list_api():
    return jsonify({'success': True, 'data': finance_list})

@app.route('/api/finance/add', methods=['POST'])
def finance_add_api():
    data = request.get_json()

    # Veriyi doğrula
    if not data or not isinstance(data, dict):
        return jsonify({'success': False, 'message': 'Geçersiz veri formatı'})

    # Gerekli alanları kontrol et
    required_fields = ['title', 'amount', 'category', 'date']
    for field in required_fields:
        if field not in data:
            return jsonify({'success': False, 'message': f'{field} alanı gerekli'})

    # Yeni finans kaydı oluştur
    new_finance = {
        'id': len(finance_list) + 1,
        'title': data['title'],
        'amount': float(data['amount']),
        'category': data['category'],
        'date': data['date'],
        'notes': data.get('notes', ''),
        'institution': data.get('institution', '')
    }

    finance_list.append(new_finance)

    return jsonify({'success': True, 'message': 'Finans kaydı başarıyla eklendi', 'data': new_finance})

@app.route('/indicator_entry_api', methods=['POST'])
def indicator_entry_api():
    data = request.get_json()

    # Veriyi doğrula
    if not data or not isinstance(data, dict):
        return jsonify({'success': False, 'message': 'Geçersiz veri formatı'})

    # Gerekli alanları kontrol et
    required_fields = ['indicator_id', 'date', 'value']
    for field in required_fields:
        if field not in data:
            return jsonify({'success': False, 'message': f'{field} alanı gerekli'})

    indicator_id = data['indicator_id']

    # İndikatör ID'si için giriş listesi yoksa oluştur
    if indicator_id not in indicator_entries:
        indicator_entries[indicator_id] = []

    # Yeni veri girişi oluştur
    new_entry = {
        'id': len(indicator_entries[indicator_id]) + 1,
        'date': data['date'],
        'value': float(data['value']),
        'notes': data.get('notes', '')
    }

    # Veri listesine ekle
    indicator_entries[indicator_id].append(new_entry)

    # Verileri kaydet
    save_all()

    # İndikatörün bağlı olduğu LPI'ı güncelle
    update_lpi_progress(indicator_id)

    return jsonify({
        'success': True, 
        'message': 'Veri girişi başarıyla kaydedildi', 
        'data': new_entry
    })

@app.route('/indicator_entries/<indicator_id>', methods=['GET'])
def get_indicator_entries(indicator_id):
    # İndikatör ID'si için veri girişlerini getir
    entries = indicator_entries.get(indicator_id, [])

    # Tarihe göre sırala (en yeniden en eskiye)
    sorted_entries = sorted(entries, key=lambda x: x['date'], reverse=True)

    return jsonify({
        'success': True,
        'data': sorted_entries
    })

@app.route('/delete_indicator_entry/<indicator_id>/<int:entry_id>', methods=['DELETE'])
def delete_indicator_entry(indicator_id, entry_id):
    # İndikatör ID'si için veri girişlerini kontrol et
    if indicator_id not in indicator_entries:
        return jsonify({'success': False, 'message': 'İndikatör bulunamadı'})

    # Veri girişini bul ve sil
    entries = indicator_entries[indicator_id]
    entry_index = None

    for i, entry in enumerate(entries):
        if entry['id'] == entry_id:
            entry_index = i
            break

    if entry_index is None:
        return jsonify({'success': False, 'message': 'Veri girişi bulunamadı'})

    # Veri girişini sil
    deleted_entry = entries.pop(entry_index)

    # Verileri kaydet
    save_all()

    # İndikatörün bağlı olduğu LPI'ı güncelle
    update_lpi_progress(indicator_id)

    return jsonify({
        'success': True,
        'message': 'Veri girişi başarıyla silindi',
        'data': deleted_entry
    })

def update_lpi_progress(indicator_id):
    # İndikatörün bağlı olduğu LPI'ı bul ve ilerleme durumunu güncelle
    for lpi in lpi_list:
        for indicator in lpi.get('indicators', []):
            if str(indicator.get('id', '')) == str(indicator_id):
                # İndikatör için en son değeri al
                entries = indicator_entries.get(indicator_id, [])
                if entries:
                    # Tarihe göre sırala ve en son değeri al
                    sorted_entries = sorted(entries, key=lambda x: x['date'], reverse=True)
                    latest_value = sorted_entries[0]['value']

                    # İndikatörü güncelle
                    indicator['current_value'] = latest_value

                    # İlerleme yüzdesini hesapla
                    initial_value = indicator['initial_value']
                    target_value = indicator['target_value']

                    if target_value > initial_value:
                        progress = int(((latest_value - initial_value) / (target_value - initial_value)) * 100)
                        # İlerlemeyi 0-100 arasında sınırla
                        progress = max(0, min(100, progress))
                    elif target_value == initial_value and target_value > 0:
                        progress = 100
                    else:
                        progress = 0

                    indicator['progress'] = progress

                    # LPI'ın genel ilerlemesini güncelle (tüm indikatörlerin ortalaması)
                    update_lpi_overall_progress(lpi)

                    # Verileri kaydet
                    save_all()

                    return True

    return False

def update_lpi_overall_progress(lpi):
    # LPI'ın genel ilerlemesini güncelle (tüm indikatörlerin ortalaması)
    indicators = lpi.get('indicators', [])
    if not indicators:
        lpi['progress'] = 0
        lpi['current_value'] = 0
        return

    # Tüm indikatörlerin ilerleme yüzdelerinin ortalamasını al
    total_progress = sum(indicator.get('progress', 0) for indicator in indicators)
    avg_progress = total_progress / len(indicators)
    lpi['progress'] = int(avg_progress)

    # LPI'ın güncel değerini hesapla (indikatörlerin güncel değerlerinin ortalaması)
    total_current = sum(indicator.get('current_value', 0) for indicator in indicators)
    avg_current = total_current / len(indicators)
    lpi['current_value'] = round(avg_current, 2)

if __name__ == '__main__':
    app.run(debug=True)