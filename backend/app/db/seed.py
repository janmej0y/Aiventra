"""Seed the database with realistic pharmaceutical complaint demo data.

Run with: python -m app.db.seed
"""
import random
from datetime import date, datetime, timedelta, timezone

from faker import Faker

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.capa import CAPA
from app.models.complaint import Complaint
from app.models.complaint_history import ComplaintHistory
from app.models.customer import Customer
from app.models.enums import (
    CAPAStatus,
    CAPAType,
    ComplaintSource,
    ComplaintStatus,
    ComplaintType,
    Priority,
    Severity,
    UserRole,
)
from app.models.product import Product
from app.models.risk_assessment import RiskAssessment
from app.models.user import User

fake = Faker()

PRODUCTS = [
    ("Amoxicillin 500mg Capsules", "500mg", "FDF"),
    ("Metformin HCl 1000mg Tablets", "1000mg", "FDF"),
    ("Atorvastatin API", "98.5% purity", "API"),
    ("Paracetamol 650mg Tablets", "650mg", "FDF"),
    ("Ibuprofen 400mg Film-Coated Tablets", "400mg", "FDF"),
    ("Omeprazole 20mg Delayed-Release Capsules", "20mg", "FDF"),
]

COMPLAINT_TEMPLATES = {
    ComplaintType.PACKAGING_DAMAGE: "Customer reports that the outer carton for batch {batch} arrived crushed and the blister pack seal was compromised during transit.",
    ComplaintType.BROKEN_BOTTLE: "Received shipment of batch {batch} with 3 bottles cracked at the neck, product visible leaking onto secondary packaging.",
    ComplaintType.INCORRECT_LABEL: "Pharmacy reports the label on batch {batch} shows an incorrect strength (states 250mg, product is 500mg per carton).",
    ComplaintType.API_IMPURITY: "Third-party lab testing of batch {batch} indicates an unidentified impurity peak at 0.8% RRT, exceeding the qualification threshold.",
    ComplaintType.TEMPERATURE_EXCURSION: "Cold-chain logger for shipment containing batch {batch} recorded excursion to 32C for approximately 6 hours during transit.",
    ComplaintType.TABLET_CRACKING: "Multiple tablets from batch {batch} arrived visibly cracked or chipped; customer estimates 15% of the affected bottle.",
    ComplaintType.SEAL_LEAKAGE: "Induction seal on batch {batch} bottles found broken upon receipt, no tamper-evidence intact, potential contamination risk.",
    ComplaintType.CONTAMINATION: "Foreign particulate matter (dark specks) observed in suspension batch {batch}, customer has retained sample for investigation.",
    ComplaintType.BATCH_MIXUP: "Carton labeled as batch {batch} was found to contain strips matching a different, unrelated batch number upon internal audit.",
    ComplaintType.SHIPPING_DAMAGE: "Outer shipping carton for batch {batch} was severely water-damaged in transit; product packaging integrity unclear.",
}


def seed():
    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            print("Database already seeded. Skipping.")
            return

        admin = User(
            email="admin@aiventra.ai",
            full_name="Janmejoy Mahato",
            hashed_password=hash_password("Admin@123"),
            role=UserRole.ADMIN,
        )
        qa_manager = User(
            email="qa.manager@aiventra.ai",
            full_name="Rajesh Kumar",
            hashed_password=hash_password("Password@123"),
            role=UserRole.QA_MANAGER,
        )
        investigator = User(
            email="investigator@aiventra.ai",
            full_name="Ananya Iyer",
            hashed_password=hash_password("Password@123"),
            role=UserRole.INVESTIGATOR,
        )
        db.add_all([admin, qa_manager, investigator])
        db.flush()

        products = [
            Product(name=name, strength_grade=strength, dosage_form=form)
            for name, strength, form in PRODUCTS
        ]
        db.add_all(products)
        db.flush()

        customers = [
            Customer(
                name=fake.company(),
                email=fake.company_email(),
                organization=fake.company(),
                country=random.choice(["India", "USA", "Germany", "Brazil", "South Africa"]),
            )
            for _ in range(15)
        ]
        db.add_all(customers)
        db.flush()

        statuses = list(ComplaintStatus)
        severities = list(Severity)
        priorities = list(Priority)
        sources = list(ComplaintSource)

        for i, (ctype, template) in enumerate(
            (random.choice(list(COMPLAINT_TEMPLATES.items())) for _ in range(40))
        ):
            batch = f"B{random.randint(1000, 9999)}{chr(65 + random.randint(0, 5))}"
            mfg_date = date.today() - timedelta(days=random.randint(60, 500))
            exp_date = mfg_date + timedelta(days=730)
            complaint_date = mfg_date + timedelta(days=random.randint(10, 200))
            status = random.choice(statuses)
            severity = random.choice(severities)

            created_at = datetime.combine(complaint_date, datetime.min.time(), tzinfo=timezone.utc)

            complaint = Complaint(
                complaint_number=f"CMP-{complaint_date.year}-{i + 1:05d}",
                source=random.choice(sources),
                customer_id=random.choice(customers).id,
                product_id=random.choice(products).id,
                batch_lot_number=batch,
                manufacturing_date=mfg_date,
                expiry_date=exp_date,
                quantity_affected=round(random.uniform(1, 500), 2),
                quantity_unit=random.choice(["units", "bottles", "kg", "cartons"]),
                complaint_type=ctype,
                complaint_date=complaint_date,
                description=template.format(batch=batch),
                severity=severity,
                priority=random.choice(priorities),
                status=status,
                assigned_to_id=investigator.id if status != ComplaintStatus.DRAFT else None,
                created_at=created_at,
            )
            if status == ComplaintStatus.CLOSED:
                closed_at = created_at + timedelta(days=random.randint(1, 30))
                complaint.closed_at = min(closed_at, datetime.now(timezone.utc))
            db.add(complaint)
            db.flush()

            db.add(
                ComplaintHistory(
                    complaint_id=complaint.id,
                    actor_id=qa_manager.id,
                    event_type="created",
                )
            )

            if severity in (Severity.CRITICAL, Severity.MAJOR) and random.random() > 0.3:
                psi = random.randint(3, 5) if severity == Severity.CRITICAL else random.randint(2, 4)
                lor = random.randint(2, 4)
                det = random.randint(2, 5)
                db.add(
                    RiskAssessment(
                        complaint_id=complaint.id,
                        patient_safety_impact=psi,
                        likelihood_of_recurrence=lor,
                        detectability=det,
                        risk_score=psi * lor * det,
                        severity_classification=severity,
                        confidence=round(random.uniform(0.6, 0.95), 2),
                        reasoning=f"AI-assessed based on complaint type '{ctype.value}' and batch impact scope.",
                        is_ai_generated=True,
                    )
                )

            if status in (ComplaintStatus.PENDING_CAPA, ComplaintStatus.CLOSED):
                db.add(
                    CAPA(
                        complaint_id=complaint.id,
                        capa_type=CAPAType.CORRECTIVE,
                        description=f"Quarantine and disposition remaining stock of batch {batch}.",
                        owner_id=investigator.id,
                        due_date=complaint_date + timedelta(days=14),
                        status=CAPAStatus.CLOSED if status == ComplaintStatus.CLOSED else CAPAStatus.IN_PROGRESS,
                        is_ai_suggested=True,
                    )
                )
                db.add(
                    CAPA(
                        complaint_id=complaint.id,
                        capa_type=CAPAType.PREVENTIVE,
                        description="Review and strengthen in-process quality checks at the relevant manufacturing step.",
                        owner_id=qa_manager.id,
                        due_date=complaint_date + timedelta(days=45),
                        status=CAPAStatus.CLOSED if status == ComplaintStatus.CLOSED else CAPAStatus.OPEN,
                        is_ai_suggested=True,
                    )
                )

        db.commit()
        print("Seed complete: 3 users, 6 products, 15 customers, 40 complaints.")
        print("Login: admin@aiventra.ai / Admin@123")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
