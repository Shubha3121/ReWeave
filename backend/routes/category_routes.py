from flask import Blueprint, request, jsonify
from patterns.repository import CategoryRepository
from models.textile_category import TextileCategory
from utils.auth_middleware import token_required, roles_required

category_bp = Blueprint("categories", __name__, url_prefix="/api/categories")
cat_repo = CategoryRepository()

@category_bp.route("", methods=["GET"])
def list_categories():
    categories = cat_repo.find_all({"isActive": True})
    return jsonify({"categories": categories}), 200


@category_bp.route("", methods=["POST"])
@token_required
@roles_required("admin")
def add_category():
    data = request.get_json() or {}
    name = data.get("categoryName", "").strip()
    if not name or len(name) < 2:
        return jsonify({"error": "Category name must be at least 2 characters."}), 400

    if cat_repo.find_by_name(name):
        return jsonify({"error": "Category already exists."}), 409

    new_cat = TextileCategory(
        category_name=name,
        description=data.get("description", ""),
        recyclability_score=int(data.get("recyclabilityScore", 5)),
        common_uses=data.get("commonUses", "")
    )
    cat_dict = new_cat.to_dict()
    cat_repo.insert(cat_dict)
    return jsonify({"message": "Category added successfully", "category": cat_dict}), 201


@category_bp.route("/<cat_id>", methods=["PUT"])
@token_required
@roles_required("admin")
def update_category(cat_id):
    cat = cat_repo.find_by_category_id(cat_id)
    if not cat:
        return jsonify({"error": "Category not found"}), 404

    data = request.get_json() or {}
    cat_obj = TextileCategory(**cat)
    try:
        cat_obj.update_category(
            name=data.get("categoryName"),
            description=data.get("description"),
            recyclability_score=data.get("recyclabilityScore"),
            common_uses=data.get("commonUses")
        )
        cat_repo.update({"categoryId": cat_id}, cat_obj.to_dict())
        return jsonify({"message": "Category updated", "category": cat_obj.to_dict()}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@category_bp.route("/<cat_id>", methods=["DELETE"])
@token_required
@roles_required("admin")
def delete_category(cat_id):
    cat = cat_repo.find_by_category_id(cat_id)
    if not cat:
        return jsonify({"error": "Category not found"}), 404

    cat_repo.update({"categoryId": cat_id}, {"isActive": False})
    return jsonify({"message": "Category deactivated"}), 200
