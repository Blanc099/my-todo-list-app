# MTDL - PythonAnywhere Deployment Guide

## 📋 Gerekli Dosyalar
Bu proje aşağıdaki dosyaları içerir:
- `app.py` - Ana Flask uygulaması
- `wsgi.py` - PythonAnywhere WSGI konfigürasyonu
- `requirements.txt` - Python paket bağımlılıkları
- `templates/` - HTML şablonları
- `static/` - CSS, JS ve resim dosyaları
- `data.json` - Uygulama verileri

## 🚀 PythonAnywhere'e Yükleme Adımları

### 1. Dosyaları Yükleme
1. PythonAnywhere hesabınıza giriş yapın
2. **Files** sekmesine gidin
3. Ana dizininizde (`/home/HakanUlusoy/`) `mysite` klasörü oluşturun
4. Tüm proje dosyalarını `mysite` klasörüne yükleyin

### 2. Sanal Ortam Oluşturma
**Consoles** sekmesinden **Bash** konsolu açın:

```bash
# Ana dizine gidin
cd ~

# Sanal ortam oluşturun
python3.10 -m venv mysite-venv

# Sanal ortamı aktifleştirin
source mysite-venv/bin/activate

# Gerekli paketleri yükleyin
cd mysite
pip install -r requirements.txt
```

### 3. Web App Konfigürasyonu
1. **Web** sekmesine gidin
2. **Add a new web app** butonuna tıklayın
3. **Manual configuration** seçin
4. **Python 3.10** seçin

### 4. WSGI Dosyası Konfigürasyonu
Web sekmesinde **WSGI configuration file** linkine tıklayın ve içeriği şu şekilde değiştirin:

```python
#!/usr/bin/python3

import sys
import os

# Proje dizini
project_home = '/home/HakanUlusoy/mysite'
if project_home not in sys.path:
    sys.path = [project_home] + sys.path

# Sanal ortam
activate_this = '/home/HakanUlusoy/mysite-venv/bin/activate_this.py'
with open(activate_this) as file_:
    exec(file_.read(), dict(__file__=activate_this))

from app import app as application

if __name__ == "__main__":
    application.run()
```

### 5. Static Files Konfigürasyonu
Web sekmesinde **Static files** bölümünde:
- **URL**: `/static/`
- **Directory**: `/home/HakanUlusoy/mysite/static/`

### 6. Virtualenv Konfigürasyonu
Web sekmesinde **Virtualenv** bölümünde:
- **Path**: `/home/HakanUlusoy/mysite-venv/`

### 7. Uygulamayı Başlatma
1. **Reload** butonuna tıklayın
2. Web uygulamanızın URL'sine gidin (örn: `hakanulusoy.pythonanywhere.com`)

## 🔧 Sorun Giderme

### Yaygın Sorunlar:
1. **Import Error**: `sys.path` ayarlarını kontrol edin
2. **Static Files**: Static dosya yollarını kontrol edin
3. **Permission Error**: Dosya izinlerini kontrol edin

### Log Kontrol:
- **Web** sekmesinde **Error log** ve **Access log** linklerini kontrol edin

## 📝 Notlar
- `data.json` dosyası uygulama verilerini saklar
- Üretim ortamında veritabanı kullanılması önerilir
- Debug modunu kapatmayı unutmayın

## 🌐 Erişim
Uygulamanız şu adreste çalışacak:
`https://hakanulusoy.pythonanywhere.com`

## 📞 Destek
Sorun yaşarsanız PythonAnywhere help sayfasını kontrol edin:
https://help.pythonanywhere.com/
