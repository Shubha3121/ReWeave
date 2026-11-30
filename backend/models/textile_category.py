import uuid
import datetime

class TextileCategory:
    """
    TextileCategory Domain Entity
    Maintains classification metadata, common recycling potential, and uses.
    Supports both snake_case and camelCase parameters for seamless serialization.
    """
    def __init__(self, category_id=None, category_name=None, description="",
                 recyclability_score=None, common_uses=None, is_active=True, **kwargs):
        
        cid = category_id or kwargs.get("categoryId")
        self._category_id = cid or f"CAT-{str(uuid.uuid4())[:6].upper()}"
        
        cname = category_name or kwargs.get("categoryName", "")
        self._category_name = cname.strip()
        
        self._description = description.strip() if description else kwargs.get("description", "").strip()
        
        rscore = recyclability_score if recyclability_score is not None else kwargs.get("recyclabilityScore", 5)
        self._recyclability_score = int(rscore)
        
        cuses = common_uses if common_uses is not None else kwargs.get("commonUses", "")
        self._common_uses = cuses.strip()
        
        self._is_active = is_active if is_active is not None else kwargs.get("isActive", True)
        self._created_at = kwargs.get("createdAt") or datetime.datetime.now(datetime.timezone.utc).isoformat()

    @property
    def category_id(self):
        return self._category_id

    @property
    def category_name(self):
        return self._category_name

    @category_name.setter
    def category_name(self, val):
        if not val or len(val.strip()) < 2:
            raise ValueError("Category name must be at least 2 characters.")
        self._category_name = val.strip()

    @property
    def description(self):
        return self._description

    @property
    def recyclability_score(self):
        return self._recyclability_score

    def update_category(self, name=None, description=None, recyclability_score=None, common_uses=None):
        if name:
            self.category_name = name
        if description is not None:
            self._description = description.strip()
        if recyclability_score is not None:
            self._recyclability_score = int(recyclability_score)
        if common_uses is not None:
            self._common_uses = common_uses.strip()

    def to_dict(self):
        return {
            "categoryId": self._category_id,
            "categoryName": self._category_name,
            "description": self._description,
            "recyclabilityScore": self._recyclability_score,
            "commonUses": self._common_uses,
            "isActive": self._is_active,
            "createdAt": self._created_at
        }
