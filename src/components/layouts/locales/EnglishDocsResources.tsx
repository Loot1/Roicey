import { Outlet } from 'react-router'
import docs from '../../../config/locales/en/docs.json'
import { registerLocaleResources } from '../../../config/i18n'

// Adds the docs strings to English, for the documentation. See src/config/i18n.ts.
registerLocaleResources('en', docs)

/** Pathless route: it carries a section's strings, not a layout. */
export default function EnglishDocsResources() {
    return <Outlet />
}
