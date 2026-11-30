import uuid
import datetime

class Organization:
    """
    Organization Domain Entity
    Represents a recovery partner: Donation Centre, Repair Unit,
    Upcycling Workshop, or Recycling Facility.
    Supports flexible arguments for seamless database serialization.
    """
    VALID_TYPES = ["Donation centre", "Repair unit", "Upcycling workshop", "Recycling facility"]

    def __init__(self, organization_id=None, organization_name="", organization_type="Donation centre",
                 address="", contact_details=None, verification_status="Pending", is_active=True, registered_at=None, **kwargs):
        
        oid = organization_id or kwargs.get("organizationId")
        self._organization_id = oid or f"ORG-{str(uuid.uuid4())[:8].upper()}"
        
        oname = organization_name or kwargs.get("organizationName", "")
        self._organization_name = oname.strip()
        
        otype = organization_type if organization_type != "Donation centre" else kwargs.get("organizationType", "Donation centre")
        self._organization_type = otype if otype in self.VALID_TYPES else "Donation centre"
        
        self._address = (address or kwargs.get("address", "")).strip()
        
        cdetails = contact_details or kwargs.get("contactDetails")
        self._contact_details = cdetails or {"email": "", "phone": "", "contactPerson": ""}
        
        vstatus = verification_status if verification_status != "Pending" else kwargs.get("verificationStatus", "Pending")
        self._verification_status = vstatus
        
        self._is_active = is_active if is_active is not None else kwargs.get("isActive", True)
        self._registered_at = registered_at or kwargs.get("registeredAt") or datetime.datetime.now(datetime.timezone.utc).isoformat()

    @property
    def organization_id(self):
        return self._organization_id

    @property
    def organization_name(self):
        return self._organization_name

    @organization_name.setter
    def organization_name(self, val):
        if not val or len(val.strip()) < 2:
            raise ValueError("Organization name must be valid.")
        self._organization_name = val.strip()

    @property
    def organization_type(self):
        return self._organization_type

    @organization_type.setter
    def organization_type(self, val):
        if val not in self.VALID_TYPES:
            raise ValueError(f"Invalid organization type. Allowed: {', '.join(self.VALID_TYPES)}")
        self._organization_type = val

    @property
    def address(self):
        return self._address

    @property
    def contact_details(self):
        return self._contact_details

    @property
    def verification_status(self):
        return self._verification_status

    @property
    def is_active(self):
        return self._is_active

    def update_details(self, organization_name=None, organization_type=None, address=None, contact_details=None):
        if organization_name:
            self.organization_name = organization_name
        if organization_type:
            self.organization_type = organization_type
        if address:
            self._address = address.strip()
        if contact_details:
            self._contact_details.update(contact_details)

    def verify_organization(self, status="Verified"):
        if status not in ["Pending", "Verified", "Rejected"]:
            raise ValueError("Invalid status")
        self._verification_status = status

    def deactivate(self):
        self._is_active = False

    def to_dict(self):
        return {
            "organizationId": self._organization_id,
            "organizationName": self._organization_name,
            "organizationType": self._organization_type,
            "address": self._address,
            "contactDetails": self._contact_details,
            "verificationStatus": self._verification_status,
            "isActive": self._is_active,
            "registeredAt": self._registered_at
        }
