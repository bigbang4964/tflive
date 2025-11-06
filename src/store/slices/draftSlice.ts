import { createSlice, PayloadAction } from '@reduxjs/toolkit';


interface DraftState {
drafts: any[];
}


const initialState: DraftState = { drafts: [] };


const draftSlice = createSlice({
name: 'draft',
initialState,
reducers: {
setDrafts(state, action: PayloadAction<any[]>) { state.drafts = action.payload; },
addDraft(state, action: PayloadAction<any>) { state.drafts.unshift(action.payload); },
removeDraft(state, action: PayloadAction<number>) { state.drafts = state.drafts.filter(d => d.id !== action.payload); }
}
});


export const { setDrafts, addDraft, removeDraft } = draftSlice.actions;
export default draftSlice.reducer;