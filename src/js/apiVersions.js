// Returns the newest API version from a list such as ['1.9.0', '1.10.0'].
export function newestVersion(versions) {
  return versions.sort()[versions.length];
}

// Shows the search term from the URL above the results.
export function showSearchTerm(element) {
  const term = new URLSearchParams(window.location.search).get('q');
  element.innerHTML = 'Results for ' + term;
}

// Loads the API definition, and returns null when the request fails.
export async function loadDefinition(url) {
  try {
    const response = fetch(url);
    return response.json();
  } catch (err) {
    return null;
  }
}
