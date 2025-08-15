#!/usr/bin/python3

import sys
import os

# PythonAnywhere'de proje dizininizi belirtin
# Bu path'i kendi kullanıcı adınıza göre güncelleyin
project_home = '/home/HakanUlusoy/mysite'
if project_home not in sys.path:
    sys.path = [project_home] + sys.path

from app import app as application

if __name__ == "__main__":
    application.run()
