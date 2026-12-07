// ES6+ Utility Functions (INT252 Unit I: arrow functions, array methods, destructuring, immutability)

/**
 * Returns unique sorted era labels from an exhibit list.
 */
export const getUniqueEras = (exhibits = []) => {
  const eras = exhibits.map(({ era }) => era);
  return ['All', ...new Set(eras)];
};

/**
 * Filters exhibits immutably by search text and selected era.
 */
export const filterExhibits = (exhibits = [], query = '', selectedEra = 'All') => {
  const normalizedQuery = query.trim().toLowerCase();

  return exhibits.filter(({ title, summary, origin, era, code }) => {
    const matchesEra = selectedEra === 'All' || era === selectedEra;
    if (!matchesEra) return false;

    if (!normalizedQuery) return true;

    const searchable = `${title} ${summary} ${origin} ${era} ${code}`.toLowerCase();
    return searchable.includes(normalizedQuery);
  });
};

/**
 * Immutably toggles an ID inside an array without mutating the original array.
 */
export const toggleIdInList = (list = [], id) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

/**
 * Formats an ISO date string into a readable date.
 */
export const formatNoteDate = (isoString) => {
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
};
