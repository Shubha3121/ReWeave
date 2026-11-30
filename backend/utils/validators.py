import re
from models.textile_batch import TextileBatch

EMAIL_REGEX = re.compile(r"^[\w\.-]+@[\w\.-]+\.\w+$")

def validate_registration(data: dict):
    errors = []
    if not data.get("name") or len(data["name"].strip()) < 2:
        errors.append("Full name must be at least 2 characters long.")
    
    email = data.get("email", "").strip().lower()
    if not email or not EMAIL_REGEX.match(email):
        errors.append("A valid email address is required.")
        
    password = data.get("password", "")
    if not password or len(password) < 6:
        errors.append("Password must be at least 6 characters long.")
        
    role = data.get("role", "donor").lower().strip()
    if role not in ["donor", "collector", "organization", "collection_staff", "admin"]:
        errors.append("Role must be either 'donor' or 'collector'.")

    return errors

def validate_batch_data(data: dict):
    errors = []
    textile_type = data.get("textileType")
    if not textile_type or textile_type not in TextileBatch.VALID_CATEGORIES:
        errors.append(f"Invalid textile type. Allowed: {', '.join(TextileBatch.VALID_CATEGORIES)}")

    try:
        qty = float(data.get("quantityKg", 0))
        if qty <= 0:
            errors.append("Quantity must be greater than zero kg.")
        if qty > 50000:
            errors.append("Quantity exceeds maximum single batch limit (50,000 kg).")
    except (ValueError, TypeError):
        errors.append("Quantity must be a valid numeric value.")

    condition = data.get("condition")
    if not condition or condition not in TextileBatch.VALID_CONDITIONS:
        errors.append(f"Invalid condition. Allowed: {', '.join(TextileBatch.VALID_CONDITIONS)}")

    source = data.get("source")
    if not source or source not in TextileBatch.VALID_SOURCES:
        errors.append(f"Invalid source. Allowed: {', '.join(TextileBatch.VALID_SOURCES)}")

    if not data.get("collectionAddress") or len(data["collectionAddress"].strip()) < 5:
        errors.append("Collection address must be at least 5 characters long.")

    if not data.get("collectionDate"):
        errors.append("Collection date is required.")

    return errors
