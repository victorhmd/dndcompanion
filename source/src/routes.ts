import { createElement } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import App from './App'
import { CombatPage, FeedbackPage, Home, MaintenancePage, PlayersPage } from './pages'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    children: [
      { index: true, Component: Home },
      { path: 'inicio', element: createElement(Navigate, { to: '/', replace: true }) },
      { path: 'ficha', Component: PlayersPage },
      { path: 'combate', Component: CombatPage },
      { path: 'caldeirao-da-tasha', Component: MaintenancePage },
      { path: 'configuracao', Component: MaintenancePage },
      { path: 'erro', element: createElement(FeedbackPage, { error: true }) },
      { path: '*', Component: FeedbackPage },
    ],
  },
])
