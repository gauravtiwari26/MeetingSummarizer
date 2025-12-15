from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional
from datetime import date, datetime
import io

from app.database import get_db, engine, Base
from app.models import Meeting, Participant, ActionItem, KeyDecision, ActionItemStatus, Priority
from app.schemas import (
    MeetingCreate, MeetingResponse, MeetingListItem,
    ParticipantCreate, ParticipantResponse,
    ActionItemCreate, ActionItemResponse, ActionItemUpdate,
    KeyDecisionResponse, TranscriptUpload
)
from app.llm_service import extract_meeting_info

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Meeting Notes Summarizer API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/meetings/upload", response_model=MeetingResponse)
async def upload_transcript(
    upload: TranscriptUpload,
    db: Session = Depends(get_db)
):
    """Upload and process a meeting transcript."""
    # Create meeting record
    meeting = Meeting(
        title=upload.title or "Untitled Meeting",
        meeting_date=upload.meeting_date,
        raw_transcript=upload.transcript
    )
    db.add(meeting)
    db.flush()  # Get the ID
    
    # Process with LLM
    try:
        extracted_data = extract_meeting_info(upload.transcript)
        
        # Update meeting with extracted data
        if extracted_data.get("title") and not upload.title:
            meeting.title = extracted_data["title"]
        if extracted_data.get("date"):
            try:
                meeting.meeting_date = datetime.strptime(extracted_data["date"], "%Y-%m-%d").date()
            except:
                pass
        meeting.processed_summary = extracted_data.get("summary", "")
        
        # Add participants
        for p_data in extracted_data.get("participants", []):
            participant = Participant(
                meeting_id=meeting.id,
                name=p_data.get("name", "Unknown"),
                email=p_data.get("email"),
                role=p_data.get("role")
            )
            db.add(participant)
        
        # Add action items
        for ai_data in extracted_data.get("action_items", []):
            priority = Priority.MEDIUM
            if ai_data.get("priority"):
                try:
                    priority = Priority(ai_data["priority"].lower())
                except:
                    pass
            
            deadline = None
            if ai_data.get("deadline"):
                try:
                    deadline = datetime.strptime(ai_data["deadline"], "%Y-%m-%d").date()
                except:
                    pass
            
            action_item = ActionItem(
                meeting_id=meeting.id,
                description=ai_data.get("description", ""),
                assignee=ai_data.get("assignee"),
                deadline=deadline,
                priority=priority,
                status=ActionItemStatus.PENDING
            )
            db.add(action_item)
        
        # Add key decisions
        for kd_data in extracted_data.get("key_decisions", []):
            key_decision = KeyDecision(
                meeting_id=meeting.id,
                decision_text=kd_data.get("decision_text", ""),
                context=kd_data.get("context")
            )
            db.add(key_decision)
        
    except Exception as e:
        print(f"Error processing transcript: {e}")
        # Meeting is still created, just without processed data
    
    db.commit()
    db.refresh(meeting)
    
    return meeting

@app.post("/api/meetings/{meeting_id}/process", response_model=MeetingResponse)
async def process_meeting(
    meeting_id: int,
    db: Session = Depends(get_db)
):
    """Re-process a meeting transcript with LLM."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    # Process with LLM
    extracted_data = extract_meeting_info(meeting.raw_transcript)
    
    # Update meeting
    if extracted_data.get("title"):
        meeting.title = extracted_data["title"]
    if extracted_data.get("date"):
        try:
            meeting.meeting_date = datetime.strptime(extracted_data["date"], "%Y-%m-%d").date()
        except:
            pass
    meeting.processed_summary = extracted_data.get("summary", "")
    
    # Clear existing data
    db.query(Participant).filter(Participant.meeting_id == meeting_id).delete()
    db.query(ActionItem).filter(ActionItem.meeting_id == meeting_id).delete()
    db.query(KeyDecision).filter(KeyDecision.meeting_id == meeting_id).delete()
    
    # Add new participants
    for p_data in extracted_data.get("participants", []):
        participant = Participant(
            meeting_id=meeting.id,
            name=p_data.get("name", "Unknown"),
            email=p_data.get("email"),
            role=p_data.get("role")
        )
        db.add(participant)
    
    # Add new action items
    for ai_data in extracted_data.get("action_items", []):
        priority = Priority.MEDIUM
        if ai_data.get("priority"):
            try:
                priority = Priority(ai_data["priority"].lower())
            except:
                pass
        
        deadline = None
        if ai_data.get("deadline"):
            try:
                deadline = datetime.strptime(ai_data["deadline"], "%Y-%m-%d").date()
            except:
                pass
        
        action_item = ActionItem(
            meeting_id=meeting.id,
            description=ai_data.get("description", ""),
            assignee=ai_data.get("assignee"),
            deadline=deadline,
            priority=priority,
            status=ActionItemStatus.PENDING
        )
        db.add(action_item)
    
    # Add new key decisions
    for kd_data in extracted_data.get("key_decisions", []):
        key_decision = KeyDecision(
            meeting_id=meeting.id,
            decision_text=kd_data.get("decision_text", ""),
            context=kd_data.get("context")
        )
        db.add(key_decision)
    
    db.commit()
    db.refresh(meeting)
    
    return meeting

@app.get("/api/meetings", response_model=List[MeetingListItem])
async def list_meetings(
    search: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    participant_name: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List all meetings with optional filtering."""
    query = db.query(Meeting)
    
    # Search by title
    if search:
        query = query.filter(Meeting.title.contains(search))
    
    # Filter by date range
    if start_date:
        query = query.filter(Meeting.meeting_date >= start_date)
    if end_date:
        query = query.filter(Meeting.meeting_date <= end_date)
    
    # Filter by participant
    if participant_name:
        query = query.join(Participant).filter(
            Participant.name.contains(participant_name)
        )
    
    meetings = query.order_by(Meeting.created_at.desc()).all()
    
    result = []
    for meeting in meetings:
        participant_count = db.query(func.count(Participant.id)).filter(
            Participant.meeting_id == meeting.id
        ).scalar()
        
        action_items_count = db.query(func.count(ActionItem.id)).filter(
            ActionItem.meeting_id == meeting.id
        ).scalar()
        
        result.append({
            "id": meeting.id,
            "title": meeting.title,
            "meeting_date": meeting.meeting_date,
            "created_at": meeting.created_at,
            "participant_count": participant_count,
            "action_items_count": action_items_count
        })
    
    return result

@app.get("/api/meetings/{meeting_id}", response_model=MeetingResponse)
async def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Get meeting details."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting

@app.put("/api/action-items/{action_item_id}", response_model=ActionItemResponse)
async def update_action_item(
    action_item_id: int,
    update: ActionItemUpdate,
    db: Session = Depends(get_db)
):
    """Update an action item."""
    action_item = db.query(ActionItem).filter(ActionItem.id == action_item_id).first()
    if not action_item:
        raise HTTPException(status_code=404, detail="Action item not found")
    
    if update.description is not None:
        action_item.description = update.description
    if update.assignee is not None:
        action_item.assignee = update.assignee
    if update.deadline is not None:
        action_item.deadline = update.deadline
    if update.status is not None:
        action_item.status = update.status
    if update.priority is not None:
        action_item.priority = update.priority
    
    db.commit()
    db.refresh(action_item)
    
    return action_item

@app.delete("/api/action-items/{action_item_id}")
async def delete_action_item(action_item_id: int, db: Session = Depends(get_db)):
    """Delete an action item."""
    action_item = db.query(ActionItem).filter(ActionItem.id == action_item_id).first()
    if not action_item:
        raise HTTPException(status_code=404, detail="Action item not found")
    
    db.delete(action_item)
    db.commit()
    
    return {"message": "Action item deleted successfully"}

@app.get("/api/meetings/{meeting_id}/export")
async def export_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Export meeting to Markdown format."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    # Get related data
    participants = db.query(Participant).filter(Participant.meeting_id == meeting_id).all()
    action_items = db.query(ActionItem).filter(ActionItem.meeting_id == meeting_id).all()
    key_decisions = db.query(KeyDecision).filter(KeyDecision.meeting_id == meeting_id).all()
    
    # Generate Markdown
    md = f"# {meeting.title}\n\n"
    
    if meeting.meeting_date:
        md += f"**Date:** {meeting.meeting_date}\n\n"
    
    if participants:
        md += "## Participants\n\n"
        for p in participants:
            md += f"- {p.name}"
            if p.email:
                md += f" ({p.email})"
            if p.role:
                md += f" - {p.role}"
            md += "\n"
        md += "\n"
    
    if meeting.processed_summary:
        md += f"## Summary\n\n{meeting.processed_summary}\n\n"
    
    if action_items:
        md += "## Action Items\n\n"
        for ai in action_items:
            md += f"- [ ] **{ai.description}**\n"
            if ai.assignee:
                md += f"  - Assignee: {ai.assignee}\n"
            if ai.deadline:
                md += f"  - Deadline: {ai.deadline}\n"
            md += f"  - Status: {ai.status.value}\n"
            md += f"  - Priority: {ai.priority.value}\n"
            md += "\n"
    
    if key_decisions:
        md += "## Key Decisions\n\n"
        for kd in key_decisions:
            md += f"- {kd.decision_text}\n"
            if kd.context:
                md += f"  - *Context: {kd.context}*\n"
            md += "\n"
    
    return {"markdown": md}

@app.get("/")
async def root():
    return {"message": "Meeting Notes Summarizer API"}

