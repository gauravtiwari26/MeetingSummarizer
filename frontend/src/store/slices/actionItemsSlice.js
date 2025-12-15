import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_BASE = '/api'

export const updateActionItem = createAsyncThunk(
  'actionItems/update',
  async ({ id, data }) => {
    const response = await axios.put(`${API_BASE}/action-items/${id}`, data)
    return response.data
  }
)

export const deleteActionItem = createAsyncThunk(
  'actionItems/delete',
  async (id) => {
    await axios.delete(`${API_BASE}/action-items/${id}`)
    return id
  }
)

const actionItemsSlice = createSlice({
  name: 'actionItems',
  initialState: {
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(updateActionItem.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateActionItem.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(updateActionItem.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(deleteActionItem.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteActionItem.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(deleteActionItem.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
  },
})

export default actionItemsSlice.reducer

