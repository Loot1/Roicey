/**
 * What a dashboard page's `clientLoader` returns: its data, or the promise of it.
 *
 * Opening a page, the loader hands back the promise without waiting for it:
 * React Router shows the page at once, and `<Await>` puts a skeleton where the
 * data goes until it arrives. Waiting would keep the previous page on screen,
 * dimmed, for as long as the API takes to answer.
 *
 * Loading the page on screen again (after a save, a deletion, a refresh), the
 * loader waits: the fetcher or revalidator that asked stays busy until the new
 * data is there, so the page keeps its spinners and does not flash back to a
 * skeleton.
 */
export type PageData<T> = { data: T | Promise<T> }

export async function pageData<T>(request: Request, data: Promise<T>): Promise<PageData<T>> {
    return { data: isReloadingCurrentPage(request) ? await data : data }
}

/**
 * Whether the loader runs for the page already on screen: while a navigation
 * loads, the address bar still shows the page being left, so the loader's URL
 * only matches it when that page reloads its own data.
 *
 * The very first load matches too: its data is then waited for behind the
 * dashboard's loading screen, which stays up for the session anyway.
 */
function isReloadingCurrentPage(request: Request): boolean {
    const url = new URL(request.url)
    return url.pathname === window.location.pathname && url.search === window.location.search
}
