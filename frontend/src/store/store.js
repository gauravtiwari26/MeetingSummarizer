import { configureStore } from '@reduxjs/toolkit'
import meetingsReducer from './slices/meetingsSlice'
import actionItemsReducer from './slices/actionItemsSlice'

export const store = configureStore({
  reducer: {
    meetings: meetingsReducer,
    actionItems: actionItemsReducer,
  },
})

