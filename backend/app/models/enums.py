import enum


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    QA_MANAGER = "qa_manager"
    INVESTIGATOR = "investigator"
    VIEWER = "viewer"


class ComplaintStatus(str, enum.Enum):
    DRAFT = "draft"
    PENDING_TRIAGE = "pending_triage"
    PENDING_INFORMATION = "pending_information"
    UNDER_INVESTIGATION = "under_investigation"
    PENDING_CAPA = "pending_capa"
    CLOSED = "closed"
    REOPENED = "reopened"


class ComplaintSource(str, enum.Enum):
    EMAIL = "email"
    PDF = "pdf"
    IMAGE = "image"
    PHONE = "phone"
    PORTAL = "portal"
    MANUAL = "manual"


class ComplaintType(str, enum.Enum):
    PACKAGING_DAMAGE = "packaging_damage"
    BROKEN_BOTTLE = "broken_bottle"
    INCORRECT_LABEL = "incorrect_label"
    API_IMPURITY = "api_impurity"
    TEMPERATURE_EXCURSION = "temperature_excursion"
    TABLET_CRACKING = "tablet_cracking"
    SEAL_LEAKAGE = "seal_leakage"
    CONTAMINATION = "contamination"
    BATCH_MIXUP = "batch_mixup"
    SHIPPING_DAMAGE = "shipping_damage"
    ADVERSE_EVENT = "adverse_event"
    OTHER = "other"


class Severity(str, enum.Enum):
    CRITICAL = "critical"
    MAJOR = "major"
    MINOR = "minor"


class Priority(str, enum.Enum):
    URGENT = "urgent"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class AttachmentType(str, enum.Enum):
    PDF = "pdf"
    DOCX = "docx"
    TXT = "txt"
    EML = "eml"
    IMAGE = "image"


class CAPAType(str, enum.Enum):
    CORRECTIVE = "corrective"
    PREVENTIVE = "preventive"


class CAPAStatus(str, enum.Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    PENDING_VERIFICATION = "pending_verification"
    CLOSED = "closed"
    OVERDUE = "overdue"


class AISessionStatus(str, enum.Enum):
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class NotificationStatus(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"
