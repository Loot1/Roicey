import { Outlet } from 'react-router'
import docs from '../../../config/locales/fr/docs.json'
import { registerLocaleResources } from '../../../config/i18n'

// Adds the docs strings to French, for the documentation. See src/config/i18n.ts.
registerLocaleResources('fr', docs)

/** Pathless route: it carries a section's strings, not a layout. */
export default function FrenchDocsResources() {
    return <Outlet />
}
