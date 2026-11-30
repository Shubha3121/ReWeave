import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'reweave-flask-secret-key-2026')
    JWT_SECRET = os.getenv('JWT_SECRET', 'reweave-super-secret-jwt-key-2026')
    JWT_EXPIRATION_HOURS = int(os.getenv('JWT_EXPIRATION_HOURS', '24'))
    
    MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/reweave')
    DB_NAME = os.getenv('DB_NAME', 'reweave')
    
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'gif'}
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB
