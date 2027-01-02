import common from './common.json'
import landing from './landing.json'
import seo from './seo.json'

/**
 * The strings any page of this locale can need, in a single module.
 *
 * Importing them from one place lets the bundler put them in their own chunk,
 * so an unprefixed page downloads these strings and not the other locale's.
 * docs.json and dashboard.json are left out: only the sections that show them
 * load them (see src/routes.ts).
 */
export default { ...common, ...landing, ...seo }
