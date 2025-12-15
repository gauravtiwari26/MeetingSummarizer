from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import date, datetime
from app.models import ActionItemStatus, Priority

class ParticipantCreate(BaseModel):
    name: str
    email: Optional[str] = None
    role: Optional[str] = None

class ParticipantResponse(BaseModel):
    id: int
    name: str
    email: Optional[str]
    role: Optional[str]
    
    class Config:
        from_attributes = True

class ActionItemCreate(BaseModel):
    description: str
    assignee: Optional[str] = None
    deadline: Optional[date] = None
    status: ActionItemStatus = ActionItemStatus.PENDING
    priority: Priority = Priority.MEDIUM

class ActionItemResponse(BaseModel):
    id: int
    description: str
    assignee: Optional[str]
    deadline: Optional[date]
    status: ActionItemStatus
    priority: Priority
    
    class Config:
        from_attributes = True

class ActionItemUpdate(BaseModel):
    description: Optional[str] = None
    assignee: Optional[str] = None
    deadline: Optional[date] = None
    status: Optional[ActionItemStatus] = None
    priority: Optional[Priority] = None

class KeyDecisionResponse(BaseModel):
    id: int
    decision_text: str
    context: Optional[str]
    
    class Config:
        from_attributes = True

class MeetingCreate(BaseModel):
    title: str
    meeting_date: Optional[date] = None
    raw_transcript: str

class MeetingResponse(BaseModel):
    id: int
    title: str
    meeting_date: Optional[date]
    processed_summary: Optional[str]
    created_at: datetime
    participants: List[ParticipantResponse] = []
    action_items: List[ActionItemResponse] = []
    key_decisions: List[KeyDecisionResponse] = []
    
    class Config:
        from_attributes = True

class MeetingListItem(BaseModel):
    id: int
    title: str
    meeting_date: Optional[date]
    created_at: datetime
    participant_count: int
    action_items_count: int
    
    class Config:
        from_attributes = True

class TranscriptUpload(BaseModel):
    transcript: str
    title: Optional[str] = None
    meeting_date: Optional[date] = None

