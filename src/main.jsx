import React from 'react'
import ReactDOM from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import RootLayout from './RootLayout.jsx'
import './index.css'
import CreateTripPage from './create-trip/CreateTripPage.jsx'
import MyTripsPage from './my-trips/MyTripsPage.jsx'
import ViewTripPage from './view-trip/[tripId]/ViewTripPage.jsx'

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <App />,
      },
      {
        path: '/create-trip',
        element: <CreateTripPage />,
      },
      {
        path: '/view-trip/:tripId',
        element: <ViewTripPage />,
      },
      {
        path: '/my-trips',
        element: <MyTripsPage />,
      },
    ],
  },
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID}>
      <RouterProvider router={router} />
    </GoogleOAuthProvider>
  </React.StrictMode>,
)
