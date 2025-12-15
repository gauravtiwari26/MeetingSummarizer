import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { uploadTranscript } from '../store/slices/meetingsSlice'
import './UploadPage.css'

function UploadPage() {
  const [transcript, setTranscript] = useState('')
  const [title, setTitle] = useState('')
  const [meetingDate, setMeetingDate] = useState('')
  const [file, setFile] = useState(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state) => state.meetings)

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0]
    if (uploadedFile && uploadedFile.type === 'text/plain') {
      setFile(uploadedFile)
      const reader = new FileReader()
      reader.onload = (event) => {
        setTranscript(event.target.result)
      }
      reader.readAsText(uploadedFile)
    } else {
      alert('Please upload a .txt file')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!transcript.trim()) {
      alert('Please provide a transcript')
      return
    }

    try {
      const result = await dispatch(uploadTranscript({
        transcript,
        title: title || undefined,
        meeting_date: meetingDate || undefined,
      })).unwrap()
      
      navigate(`/meetings/${result.id}`)
    } catch (err) {
      console.error('Upload failed:', err)
    }
  }

  return (
    <div className="container">
      <div className="upload-page">
        <h1>Upload & Process Meeting Transcript</h1>
        
        <form onSubmit={handleSubmit} className="upload-form">
          <div className="form-group">
            <label htmlFor="title">Meeting Title (Optional)</label>
            <input
              type="text"
              id="title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter meeting title"
            />
          </div>

          <div className="form-group">
            <label htmlFor="meetingDate">Meeting Date (Optional)</label>
            <input
              type="date"
              id="meetingDate"
              className="input"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="file">Upload .txt File</label>
            <input
              type="file"
              id="file"
              accept=".txt"
              onChange={handleFileUpload}
              className="file-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="transcript">Or Paste Transcript</label>
            <textarea
              id="transcript"
              className="textarea"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste your meeting transcript here..."
              rows="15"
            />
          </div>

          {error && <div className="error-message">Error: {error}</div>}

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading || !transcript.trim()}
          >
            {loading ? 'Processing...' : 'Upload & Process'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default UploadPage

