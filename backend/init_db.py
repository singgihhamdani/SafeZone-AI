from app.database import engine, Base
# Import all models here so metadata is registered to Base
from app.models.database_models import User, HazardReport, SafeZone, EvacuationRoute

def init_db():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

if __name__ == "__main__":
    init_db()
