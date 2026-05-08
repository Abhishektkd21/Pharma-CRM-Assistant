import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface InteractionState {
  hcpName: string;
  interactionType: string;
  date: string;
  time: string;
  attendees: string[];
  topics: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative' | '';
  outcomes: string;
  followUpActions: string;
  materialsShared: string[];
  samplesDistributed: string[];
}

const initialState: InteractionState = {
  hcpName: '',
  interactionType: 'Meeting',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
  attendees: [],
  topics: '',
  sentiment: '',
  outcomes: '',
  followUpActions: '',
  materialsShared: [],
  samplesDistributed: [],
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateField: (state, action: PayloadAction<{ field: keyof InteractionState; value: any }>) => {
      const { field, value } = action.payload;
      (state as any)[field] = value;
    },
    resetForm: () => initialState,
    setBulkFields: (state, action: PayloadAction<Partial<InteractionState>>) => {
      return { ...state, ...action.payload };
    },
  },
});

export const { updateField, resetForm, setBulkFields } = interactionSlice.actions;
export default interactionSlice.reducer;
