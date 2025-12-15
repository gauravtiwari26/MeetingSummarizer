import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  fetchMeeting, 
  processMeeting, 
  exportMeeting,
  clearCurrentMeeting 
} from '../store/slices/meetingsSlice'
import { updateActionItem, deleteActionItem } from '../store/slices/actionItemsSlice'
import { format } from 'date-fns'
import './MeetingDetailPage.css'

function MeetingDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { currentMeeting, loading, error, exportData } = useSelector((state) => state.meetings)
  const { loading: actionItemLoading } = useSelector((state) => state.actionItems)

  const [editingItem, setEditingItem] = useState(null)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    dispatch(fetchMeeting(id))
    return () => {
      dispatch(clearCurrentMeeting())
    }
  }, [dispatch, id])

  const handleStatusChange = async (itemId, newStatus) => {
    await dispatch(updateActionItem({
      id: itemId,
      data: { status: newStatus }
    }))
    dispatch(fetchMeeting(id))
  }

  const handleEdit = (item) => {
    setEditingItem(item.id)
    setEditForm({
      description: item.description,
      assignee: item.assignee || '',
      deadline: item.deadline || '',
      priority: item.priority,
      status: item.status,
    })
  }

  const handleSaveEdit = async (itemId) => {
    await dispatch(updateActionItem({
      id: itemId,
      data: editForm
    }))
    setEditingItem(null)
    dispatch(fetchMeeting(id))
  }

  const handleDelete = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this action item?')) {
      await dispatch(deleteActionItem(itemId))
      dispatch(fetchMeeting(id))
    }
  }

  const handleExport = async () => {
    const result = await dispatch(exportMeeting(id))
    const markdown = result.payload?.markdown || exportData
    if (markdown) {
      const blob = new Blob([markdown], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `meeting-${id}-${format(new Date(), 'yyyy-MM-dd')}.md`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const handleReprocess = async () => {
    if (window.confirm('This will reprocess the transcript and replace existing data. Continue?')) {
      await dispatch(processMeeting(id))
      dispatch(fetchMeeting(id))
    }
  }

  if (loading && !currentMeeting) {
    return (
      <div className="container">
        <div className="loading">Loading meeting details...</div>
      </div>
    )
  }

  if (error || !currentMeeting) {
    return (
      <div className="container">
        <div className="error-message">
          {error || 'Meeting not found'}
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          Back to Meetings
        </button>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="meeting-detail-page">
        <div className="page-header">
          <div>
            <button 
              className="btn btn-secondary"
              onClick={() => navigate('/')}
            >
              ← Back
            </button>
            <h1>{currentMeeting.title}</h1>
            {currentMeeting.meeting_date && (
              <p className="meeting-date">
                {format(new Date(currentMeeting.meeting_date), 'MMMM dd, yyyy')}
              </p>
            )}
          </div>
          <div className="header-actions">
            <button 
              className="btn btn-secondary"
              onClick={handleReprocess}
              disabled={loading}
            >
              Reprocess
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleExport}
            >
              Export Markdown
            </button>
          </div>
        </div>

        <div className="meeting-content">
          <div className="card">
            <h2>Participants</h2>
            {currentMeeting.participants && currentMeeting.participants.length > 0 ? (
              <ul className="participants-list">
                {currentMeeting.participants.map((p) => (
                  <li key={p.id}>
                    <strong>{p.name}</strong>
                    {p.email && <span> ({p.email})</span>}
                    {p.role && <span> - {p.role}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No participants found</p>
            )}
          </div>

          {currentMeeting.processed_summary && (
            <div className="card">
              <h2>Summary</h2>
              <p>{currentMeeting.processed_summary}</p>
            </div>
          )}

          <div className="card">
            <h2>Action Items</h2>
            {currentMeeting.action_items && currentMeeting.action_items.length > 0 ? (
              <div className="action-items-list">
                {currentMeeting.action_items.map((item) => (
                  <div key={item.id} className="action-item">
                    {editingItem === item.id ? (
                      <div className="edit-form">
                        <textarea
                          className="textarea"
                          value={editForm.description}
                          onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                          rows="3"
                        />
                        <div className="edit-fields">
                          <input
                            type="text"
                            className="input"
                            placeholder="Assignee"
                            value={editForm.assignee}
                            onChange={(e) => setEditForm({...editForm, assignee: e.target.value})}
                          />
                          <input
                            type="date"
                            className="input"
                            value={editForm.deadline}
                            onChange={(e) => setEditForm({...editForm, deadline: e.target.value})}
                          />
                          <select
                            className="select"
                            value={editForm.priority}
                            onChange={(e) => setEditForm({...editForm, priority: e.target.value})}
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                          <select
                            className="select"
                            value={editForm.status}
                            onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                        <div className="edit-actions">
                          <button
                            className="btn btn-success"
                            onClick={() => handleSaveEdit(item.id)}
                            disabled={actionItemLoading}
                          >
                            Save
                          </button>
                          <button
                            className="btn btn-secondary"
                            onClick={() => setEditingItem(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="action-item-header">
                          <p className="action-item-description">{item.description}</p>
                          <div className="action-item-badges">
                            <span className={`badge badge-${item.status}`}>
                              {item.status.replace('_', ' ')}
                            </span>
                            <span className={`badge badge-${item.priority}`}>
                              {item.priority}
                            </span>
                          </div>
                        </div>
                        <div className="action-item-details">
                          {item.assignee && <span><strong>Assignee:</strong> {item.assignee}</span>}
                          {item.deadline && (
                            <span><strong>Deadline:</strong> {format(new Date(item.deadline), 'MMM dd, yyyy')}</span>
                          )}
                        </div>
                        <div className="action-item-actions">
                          <select
                            className="select"
                            value={item.status}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            disabled={actionItemLoading}
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                          <button
                            className="btn btn-secondary"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDelete(item.id)}
                            disabled={actionItemLoading}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p>No action items found</p>
            )}
          </div>

          <div className="card">
            <h2>Key Decisions</h2>
            {currentMeeting.key_decisions && currentMeeting.key_decisions.length > 0 ? (
              <ul className="decisions-list">
                {currentMeeting.key_decisions.map((decision) => (
                  <li key={decision.id}>
                    <p><strong>{decision.decision_text}</strong></p>
                    {decision.context && <p className="decision-context">{decision.context}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No key decisions found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MeetingDetailPage

