import React, { useReducer } from "react";
import "./style.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { Home } from "./pages/Home";
import { CityDetails } from "./pages/CityDetails";
import { Favorites } from "./pages/Favorites";
import { Contact } from "./pages/Contact";
import { Page404 } from "./pages/Page404";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Footer } from "./components/Footer";

import { Header } from "./components/Header";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/AdminRoute";

import { ThemeContext } from './store/Theme/context.js';
import { themeReducer } from './store/Theme/reducer.js';
import { initialState as themeInitialState } from './store/Theme/reducer.js';
import { FavoritesProvider } from './store/Favorites/context.js';

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <>
          <Header />
          <Home />
          <Footer />
        </>
      </ProtectedRoute>
    ),
  },
  {
    path: "/city/:city",
    element: (
      <ProtectedRoute>
        <>
          <Header />
          <CityDetails />
          <Footer />
        </>
      </ProtectedRoute>
    ),
  },
  {
    path: "/favorites",
    element: (
      <ProtectedRoute>
        <>
          <Header />
          <Favorites />
          <Footer />
        </>
      </ProtectedRoute>
    ),
  },
  {
    path: "/contact",
    element: (
      <ProtectedRoute>
        <>
          <Header />
          <Contact />
          <Footer />
        </>
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin-dashboard",
    element: (
      <ProtectedRoute>
        <AdminRoute>
          <>
            <Header />
            <AdminDashboard />
            <Footer />
          </>
        </AdminRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: "*",
    element: (
      <>
        <Header />
        <Page404 />
        <Footer />
      </>
    ),
  },
]);

export default function App() {

  const [themeState, themeDispatch] = useReducer(
    themeReducer,
    themeInitialState
  );


const themeContextValue = {
  themeState,
  themeDispatch
};


  return (
    <ThemeContext.Provider value={themeContextValue}>
      <FavoritesProvider>
      <div className={`App ${themeState.theme === 'DARK' ? 'theme-dark' : 'theme-light'}`}>
        <RouterProvider router={router} />
      </div>
      </FavoritesProvider>
    </ThemeContext.Provider>
  );
}
