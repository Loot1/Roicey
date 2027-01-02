import { Outlet } from 'react-router'
import dashboard from '../../../config/locales/fr/dashboard.json'
import { registerLocaleResources } from '../../../config/i18n'

// Adds the dashboard strings to French, for the demo and the docs page that quotes the dashboard. See src/config/i18n.ts.
registerLocaleResources('fr', dashboard)

/** Pathless route: it carries a section's strings, not a layout. */
export default function FrenchDashboardResources() {
    return <Outlet />
}
