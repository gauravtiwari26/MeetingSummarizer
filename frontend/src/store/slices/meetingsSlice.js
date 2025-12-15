import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_BASE = '/api'

// Async thunks
export const uploadTranscript = createAsyncThunk(
  'meetings/upload',
  async (data) => {
    const response = await axios.post(`${API_BASE}/meetings/upload`, data)
    return response.data
  }
)

export const processMeeting = createAsyncThunk(
  'meetings/process',
  async (meetingId) => {
    const response = await axios.post(`${API_BASE}/meetings/${meetingId}/process`)
    return response.data
  }
)

export const fetchMeetings = createAsyncThunk(
  'meetings/fetchAll',
  async (filters = {}) => {
    const params = new URLSearchParams()
    if (filters.search) params.append('search', filters.search)
    if (filters.start_date) params.append('start_date', filters.start_date)
    if (filters.end_date) params.append('end_date', filters.end_date)
    if (filters.participant_name) params.append('participant_name', filters.participant_name)
    
    const response = await axios.get(`${API_BASE}/meetings?${params.toString()}`)
    return response.data
  }
)

export const fetchMeeting = createAsyncThunk(
  'meetings/fetchOne',
  async (meetingId) => {
    const response = await axios.get(`${API_BASE}/meetings/${meetingId}`)
    return response.data
  }
)

export const exportMeeting = createAsyncThunk(
  'meetings/export',
  async (meetingId) => {
    const response = await axios.get(`${API_BASE}/meetings/${meetingId}/export`)
    return response.data
  }
)

const meetingsSlice = createSlice({
  name: 'meetings',
  initialState: {
    items: [],
    currentMeeting: null,
    loading: false,
    error: null,
    exportData: null,
  },
  reducers: {
    clearCurrentMeeting: (state) => {
      state.currentMeeting = null
    },
    clearExport: (state) => {
      state.exportData = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Upload
      .addCase(uploadTranscript.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(uploadTranscript.fulfilled, (state, action) => {
        state.loading = false
        state.currentMeeting = action.payload
      })
      .addCase(uploadTranscript.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      // Process
      .addCase(processMeeting.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(processMeeting.fulfilled, (state, action) => {
        state.loading = false
        state.currentMeeting = action.payload
      })
      .addCase(processMeeting.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      // Fetch all
      .addCase(fetchMeetings.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMeetings.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchMeetings.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      // Fetch one
      .addCase(fetchMeeting.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMeeting.fulfilled, (state, action) => {
        state.loading = false
        state.currentMeeting = action.payload
      })
      .addCase(fetchMeeting.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      // Export
      .addCase(exportMeeting.fulfilled, (state, action) => {
        state.exportData = action.payload.markdown
      })
  },
})

export const { clearCurrentMeeting, clearExport } = meetingsSlice.actions
export default meetingsSlice.reducer

