import { Outlet } from 'react-router'
import english from '../../../config/locales/en/dashboard.json'
import french from '../../../config/locales/fr/dashboard.json'
import { registerLocaleResources } from '../../../config/i18n'

// In both locales, for the same reason as in EveryLocaleResources.
registerLocaleResources('fr', french)
registerLocaleResources('en', english)

/** Pathless route: it carries the dashboard's strings, not a layout. */
export default function EveryLocaleDashboardResources() {
    return <Outlet />
}
