import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.exceptions import HTTPException
from config import Config
from database import DatabaseManager
from routes import (
    auth_bp,
    batch_bp,
    org_bp,
    request_bp,
    recovery_bp,
    category_bp,
    stats_bp,
    notif_bp
)
from patterns.repository import CategoryRepository
from models.textile_category import TextileCategory

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS for full-stack integration
    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

    # Ensure upload directory exists
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)

    # Static file serving for uploads
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        return send_from_directory(Config.UPLOAD_FOLDER, filename)

    # System Health Check
    @app.route('/api/health', methods=['GET'])
    def health_check():
        db_mgr = DatabaseManager()
        return jsonify({
            "status": "healthy",
            "project": "ReWeave – Textile Waste Recovery and Material Reuse System",
            "database": "mock_memory" if db_mgr.is_mock else "mongodb_live",
            "sdgAlignment": "SDG 12: Responsible Consumption and Production"
        }), 200

    # Register Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(batch_bp)
    app.register_blueprint(org_bp)
    app.register_blueprint(request_bp)
    app.register_blueprint(recovery_bp)
    app.register_blueprint(category_bp)
    app.register_blueprint(stats_bp)
    app.register_blueprint(notif_bp)

    # Global Error Handlers
    @app.errorhandler(413)
    def request_entity_too_large(error):
        return jsonify({"error": "File size exceeds the 5MB upload limit."}), 413

    @app.errorhandler(404)
    def resource_not_found(error):
        return jsonify({"error": "Requested resource was not found."}), 404

    @app.errorhandler(500)
    def internal_server_error(error):
        return jsonify({"error": "Internal server error. Please check server logs."}), 500

    @app.errorhandler(Exception)
    def handle_exception(e):
        if isinstance(e, HTTPException):
            return jsonify({"error": e.description}), e.code
        return jsonify({"error": "An unexpected error occurred", "details": str(e)}), 500

    # Initialize default categories and demo data if empty
    with app.app_context():
        _seed_default_categories()
        _seed_initial_data_if_empty()

    return app

def _seed_initial_data_if_empty():
    from patterns.repository import UserRepository
    user_repo = UserRepository()
    if user_repo.count() == 0:
        from seed_data import seed_database
        seed_database()

def _seed_default_categories():
    cat_repo = CategoryRepository()
    if cat_repo.count() == 0:
        default_categories = [
            {"categoryName": "Cotton", "description": "Natural cellulosic fiber with high recyclability and soft hand-feel.", "recyclabilityScore": 9, "commonUses": "Direct donation, yarn spinning, wiping rags, insulation"},
            {"categoryName": "Denim", "description": "Heavyweight cotton twill ideal for rugged reuse and creative upcycling.", "recyclabilityScore": 8, "commonUses": "Tote bags, patchwork jackets, acoustic panels, furniture upholstery"},
            {"categoryName": "Wool", "description": "Natural protein fiber offering exceptional thermal retention and elasticity.", "recyclabilityScore": 7, "commonUses": "Mending, blanket manufacturing, carpet underlay, non-woven felt"},
            {"categoryName": "Polyester", "description": "Synthetic polymer fiber capable of repeated mechanical and chemical melting.", "recyclabilityScore": 8, "commonUses": "Sportswear repair, PET pelletizing, fiberfill for pillows"},
            {"categoryName": "Silk", "description": "Luxurious protein filament suitable for high-value artisan restoration.", "recyclabilityScore": 6, "commonUses": "Luxury repairs, hair accessories, artistic textile collages"},
            {"categoryName": "Linen", "description": "Flax plant bast fiber known for strength and breathability.", "recyclabilityScore": 9, "commonUses": "Home textiles, summer apparel mending, composite reinforcement"},
            {"categoryName": "Mixed fabric", "description": "Poly-cotton or multi-blend textiles requiring specialized shredding.", "recyclabilityScore": 5, "commonUses": "Automotive soundproofing, industrial insulation, downcycling"},
            {"categoryName": "Other", "description": "Specialty or unidentified textile blends evaluated case-by-case.", "recyclabilityScore": 4, "commonUses": "Secondary industrial stuffing or controlled energy recovery"}
        ]
        for c in default_categories:
            cat_obj = TextileCategory(**c)
            cat_repo.insert(cat_obj.to_dict())

if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
