import os
import json
from typing import Dict, List, Optional
from datetime import date, datetime
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def extract_meeting_info(transcript: str) -> Dict:
    """
    Use LLM to extract structured information from meeting transcript.
    Falls back to a simple extraction if OpenAI API is not available.
    """
    
    prompt = f"""Extract structured information from the following meeting transcript. 
Return a JSON object with the following structure:
{{
    "title": "Meeting title (extract or generate)",
    "date": "YYYY-MM-DD or null if not found",
    "participants": [
        {{"name": "Name", "email": "email@example.com or null", "role": "role or null"}}
    ],
    "summary": "2-3 sentence summary of the meeting",
    "action_items": [
        {{
            "description": "Action item description",
            "assignee": "Person name or null",
            "deadline": "YYYY-MM-DD or null",
            "priority": "low/medium/high"
        }}
    ],
    "key_decisions": [
        {{
            "decision_text": "The decision made",
            "context": "Context or background for the decision"
        }}
    ]
}}

Transcript:
{transcript}

Return ONLY valid JSON, no additional text."""

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a helpful assistant that extracts structured information from meeting transcripts. Always return valid JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )
        
        content = response.choices[0].message.content.strip()
        # Remove markdown code blocks if present
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()
        
        result = json.loads(content)
        return result
    except Exception as e:
        print(f"Error calling OpenAI API: {e}")
        # Fallback to simple extraction
        return extract_meeting_info_fallback(transcript)

def extract_meeting_info_fallback(transcript: str) -> Dict:
    """
    Fallback extraction method when LLM is not available.
    Provides basic structure extraction.
    """
    lines = transcript.split('\n')
    
    # Try to extract title from first line
    title = lines[0].strip() if lines else "Meeting Transcript"
    if len(title) > 100:
        title = title[:100] + "..."
    
    # Simple participant extraction (look for common patterns)
    participants = []
    participant_keywords = ["attendees:", "participants:", "present:", "attending:"]
    for i, line in enumerate(lines[:20]):  # Check first 20 lines
        line_lower = line.lower()
        for keyword in participant_keywords:
            if keyword in line_lower:
                # Try to extract names from next few lines
                for j in range(i+1, min(i+10, len(lines))):
                    name_part = lines[j].strip()
                    if name_part and len(name_part) < 100:
                        participants.append({"name": name_part, "email": None, "role": None})
                break
    
    if not participants:
        # Default participant
        participants = [{"name": "Unknown", "email": None, "role": None}]
    
    # Generate summary (first 200 chars)
    summary = transcript[:200] + "..." if len(transcript) > 200 else transcript
    
    # Simple action items extraction
    action_items = []
    action_keywords = ["action:", "todo:", "task:", "follow up:"]
    for line in lines:
        line_lower = line.lower()
        for keyword in action_keywords:
            if keyword in line_lower:
                description = line.split(":", 1)[1].strip() if ":" in line else line.strip()
                if description:
                    action_items.append({
                        "description": description,
                        "assignee": None,
                        "deadline": None,
                        "priority": "medium"
                    })
    
    # Simple decisions extraction
    key_decisions = []
    decision_keywords = ["decided:", "decision:", "agreed:", "conclusion:"]
    for line in lines:
        line_lower = line.lower()
        for keyword in decision_keywords:
            if keyword in line_lower:
                decision_text = line.split(":", 1)[1].strip() if ":" in line else line.strip()
                if decision_text:
                    key_decisions.append({
                        "decision_text": decision_text,
                        "context": None
                    })
    
    return {
        "title": title,
        "date": None,
        "participants": participants[:10],  # Limit to 10
        "summary": summary,
        "action_items": action_items[:20],  # Limit to 20
        "key_decisions": key_decisions[:10]  # Limit to 10
    }

