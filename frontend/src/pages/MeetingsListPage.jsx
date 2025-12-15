import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchMeetings } from '../store/slices/meetingsSlice'
import { format } from 'date-fns'
import './MeetingsListPage.css'

function MeetingsListPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, loading, error } = useSelector((state) => state.meetings)
  
  const [search, setSearch] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [participantName, setParticipantName] = useState('')

  useEffect(() => {
    dispatch(fetchMeetings())
  }, [dispatch])

  const handleSearch = () => {
    dispatch(fetchMeetings({
      search,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      participant_name: participantName || undefined,
    }))
  }

  const handleClear = () => {
    setSearch('')
    setStartDate('')
    setEndDate('')
    setParticipantName('')
    dispatch(fetchMeetings())
  }

  if (loading && items.length === 0) {
    return (
      <div className="container">
        <div className="loading">Loading meetings...</div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="meetings-list-page">
        <div className="page-header">
          <h1>Meetings</h1>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/upload')}
          >
            + New Meeting
          </button>
        </div>

        <div className="filters card">
          <h3>Search & Filter</h3>
          <div className="filter-grid">
            <div className="form-group">
              <label>Search by Title</label>
              <input
                type="text"
                className="input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search meetings..."
              />
            </div>
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                className="input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                className="input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Participant Name</label>
              <input
                type="text"
                className="input"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Filter by participant..."
              />
            </div>
          </div>
          <div className="filter-actions">
            <button className="btn btn-primary" onClick={handleSearch}>
              Apply Filters
            </button>
            <button className="btn btn-secondary" onClick={handleClear}>
              Clear
            </button>
          </div>
        </div>

        {error && <div className="error-message">Error: {error}</div>}

        {items.length === 0 ? (
          <div className="empty-state">
            <p>No meetings found. Upload your first meeting transcript!</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/upload')}
            >
              Upload Meeting
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Participants</th>
                  <th>Action Items</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((meeting) => (
                  <tr key={meeting.id}>
                    <td>{meeting.title}</td>
                    <td>
                      {meeting.meeting_date 
                        ? format(new Date(meeting.meeting_date), 'MMM dd, yyyy')
                        : 'N/A'}
                    </td>
                    <td>{meeting.participant_count}</td>
                    <td>{meeting.action_items_count}</td>
                    <td>
                      {format(new Date(meeting.created_at), 'MMM dd, yyyy')}
                    </td>
                    <td>
                      <button
                        className="btn btn-primary"
                        onClick={() => navigate(`/meetings/${meeting.id}`)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default MeetingsListPage

