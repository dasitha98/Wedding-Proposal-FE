import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface DropdownState {
  /** Instance id of the currently open dropdown/autocomplete panel, if any. Only one may be open at a time. */
  openId: string | null;
}

const initialState: DropdownState = {
  openId: null,
};

const dropdownSlice = createSlice({
  name: 'dropdown',
  initialState,
  reducers: {
    openIdChanged: (state, action: PayloadAction<string | null>) => {
      state.openId = action.payload;
    },
  },
});

export const { openIdChanged } = dropdownSlice.actions;
export const dropdownReducer = dropdownSlice.reducer;
