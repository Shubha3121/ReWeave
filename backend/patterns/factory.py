from models.user import User, Donor, Collector

class UserFactory:
    """
    Factory Pattern Implementation:
    Creates role-specific user objects for the two primary system roles:
    1. 'donor': Textile Waste Donors
    2. 'collector': Collection & Recovery Staff
    """
    @staticmethod
    def create_user(role: str, **kwargs) -> User:
        normalized_role = (role or "donor").lower().strip()
        
        if normalized_role in ["donor"]:
            return Donor(**kwargs)
        elif normalized_role in ["collector", "collection_staff", "admin", "organization"]:
            return Collector(**kwargs)
        else:
            raise ValueError(f"Unknown user role: '{role}'. Supported roles: 'donor', 'collector'.")
