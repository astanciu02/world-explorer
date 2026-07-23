import React, { useReducer } from "react";
import "./style.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { Home } from "./pages/Home";
import { CityDetails } from "./pages/CityDetails";
import { Favorites } from "./pages/Favorites";
import { Contact } from "./pages/Contact";
import { Page404 } from "./pages/Page404";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Pricing } from "./pages/Pricing";
import { Footer } from "./components/Footer";

import { Header } from "./components/Header";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/AdminRoute";
import { FloatingChatWidget } from "./components/chat/FloatingChatWidget";

import { ThemeContext } from './store/Theme/context.js';
import { themeReducer } from './store/Theme/reducer.js';
import { initialState as themeInitialState } from './store/Theme/reducer.js';
import { FavoritesProvider } from './store/Favorites/context.js';
import { SubscriptionProvider } from './store/Subscription/context.js';
import { LanguageProvider } from './store/Language/context.js';

export default function App() {

  const [themeState, themeDispatch] = useReducer(
    themeReducer,
    themeInitialState
  );

  const themeContextValue = {
    themeState,
    themeDispatch
  };

  const layout = (Page) => (
    <ProtectedRoute>
      <>
        <Header />
        <Page />
        <FloatingChatWidget />
        <Footer />
      </>
    </ProtectedRoute>
  );

  const router = createBrowserRouter([
    {
      path: "/",
      element: layout(Home),
    },
    {
      path: "/city/:city",
      element: layout(CityDetails),
    },
    {
      path: "/favorites",
      element: layout(Favorites),
    },
    {
      path: "/pricing",
      element: layout(Pricing),
    },
    {
      path: "/contact",
      element: layout(Contact),
    },
    {
      path: "/admin-dashboard",
      element: (
        <ProtectedRoute>
          <AdminRoute>
            <>
              <Header />
              <AdminDashboard />
              <FloatingChatWidget />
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

  return (
    <ThemeContext.Provider value={themeContextValue}>
      <LanguageProvider>
        <SubscriptionProvider>
          <FavoritesProvider>
            <div className={`App ${themeState.theme === 'DARK' ? 'theme-dark' : 'theme-light'}`}>
              <RouterProvider router={router} />
            </div>
          </FavoritesProvider>
        </SubscriptionProvider>
      </LanguageProvider>
    </ThemeContext.Provider>
  );
}
