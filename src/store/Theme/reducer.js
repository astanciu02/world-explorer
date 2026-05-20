export const initialState = {
    theme:'DARK'
} ;


export function themeReducer(state, action) {

switch (action.type) {

    case 'DARK':
        return {
         ...state,
         theme: 'DARK'
        };
    case 'LIGHT':
        return {
         ...state,
         theme: 'LIGHT'
        };
    default: {
        return state;
    }
  }
}

