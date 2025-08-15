import pandas as pd
import json
from datetime import datetime
import os

def excel_to_tasks(excel_file):
    # Excel dosyasını oku
    df = pd.read_excel(excel_file)
    
    # Mevcut data.json dosyasını oku
    data_file = 'data.json'
    if os.path.exists(data_file):
        with open(data_file, 'r', encoding='utf-8') as f:
            all_data = json.load(f)
            existing_tasks = all_data.get('tasks', [])
    else:
        existing_tasks = []
    
    # Yeni görevleri oluştur
    new_tasks = []
    for index, row in df.iterrows():
        # Excel'deki sütun isimlerini mevcut yapıya göre eşleştir
        task = {
            'id': len(existing_tasks) + len(new_tasks) + 1,
            'title': str(row.get('Subject / Project / Task.', '')),
            'completed': False,
            'priority': str(row.get('Prıorıty', 'medium')).lower(),
            'due_date': row.get('Target Deadline Date', datetime.now()).strftime('%d.%m.%Y') if pd.notna(row.get('Target Deadline Date')) else datetime.now().strftime('%d.%m.%Y'),
            'created_at': datetime.now().strftime('%d.%m.%Y'),
            'lpi_subject': str(row.get('LPI', '')),
            'responsible_leader': str(row.get('Responsible / Leader', '')),
            'support': str(row.get('Support', '')),
            'start_date': row.get('Start Date', datetime.now()).strftime('%d.%m.%Y') if pd.notna(row.get('Start Date')) else datetime.now().strftime('%d.%m.%Y'),
            'target_deadline_date': row.get('Target Deadline Date', datetime.now()).strftime('%d.%m.%Y') if pd.notna(row.get('Target Deadline Date')) else datetime.now().strftime('%d.%m.%Y'),
            'completion_date': row.get('Completion Date', None).strftime('%d.%m.%Y') if pd.notna(row.get('Completion Date')) else None,
            'comment_note': str(row.get('Comment/Note', '')),
            'son_durum': str(row.get('Son Durum', 'GO'))
        }
        new_tasks.append(task)
    
    # Tüm görevleri birleştir
    all_tasks = existing_tasks + new_tasks
    
    # JSON dosyasını güncelle
    with open(data_file, 'w', encoding='utf-8') as f:
        json.dump({'tasks': all_tasks}, f, ensure_ascii=False, indent=4)
    
    return len(new_tasks)

if __name__ == "__main__":
    excel_file = "My To Do List.xlsx"
    try:
        imported_count = excel_to_tasks(excel_file)
        print(f"{imported_count} görev başarıyla içe aktarıldı!")
    except Exception as e:
        print(f"Hata oluştu: {str(e)}") 