import { createContext, useReducer } from 'react';
import { themeReducer, initialState } from './reducer.js';


export const ThemeContext = createContext();


export function ThemeProvider({ children }) {
    const [themeState, themeDispatch] = useReducer(themeReducer, initialState);

    return (
        <ThemeContext.Provider value={{ themeState, themeDispatch }}>
            {children}
        </ThemeContext.Provider>
    );
}
