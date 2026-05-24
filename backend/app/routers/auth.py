import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.security import authenticate_user, create_access_token, hash_password


router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger("aldst.auth")


@router.post("/signup", response_model=schemas.Token)
def signup(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    logger.info("Signup attempt: username=%s email=%s", payload.username, payload.email)
    existing_email = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing_email:
        logger.info("Signup rejected: email already exists email=%s", payload.email)
        raise HTTPException(status_code=400, detail="Email already exists. Please log in or use another email.")

    existing_username = db.query(models.User).filter(models.User.username == payload.username).first()
    if existing_username:
        logger.info("Signup rejected: username already exists username=%s", payload.username)
        raise HTTPException(status_code=400, detail="Username already exists. Please choose another username.")

    user = models.User(
        username=payload.username,
        email=payload.email,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.flush()
    db.add(models.UserPreference(user_id=user.id))
    db.commit()
    db.refresh(user)
    logger.info("Signup successful: user_id=%s email=%s", user.id, user.email)
    return schemas.Token(access_token=create_access_token(str(user.id)))

@router.post("/login", response_model=schemas.Token)
def login(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    logger.info("Login attempt: email=%s", payload.email)
    user = authenticate_user(db, payload.email, payload.password)
    if not user:
        logger.info("Login rejected: invalid credentials email=%s", payload.email)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    logger.info("Login successful: user_id=%s email=%s", user.id, user.email)
    return schemas.Token(access_token=create_access_token(str(user.id)))
