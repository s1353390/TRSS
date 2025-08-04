/**
 * Utility functions for Amazon integration
 */

/**
 * Generate an Amazon search URL for equipment
 * @param {string} equipmentName - The name of the equipment to search for
 * @param {string} category - Optional category to refine search
 * @returns {string} Amazon search URL
 */
export function generateAmazonSearchUrl(equipmentName, category = '') {
  // Clean up the equipment name for URL
  let searchQuery = equipmentName.trim();
  
  // Add category if provided to make search more specific
  if (category && category.trim()) {
    searchQuery = `${searchQuery} ${category.trim()}`;
  }
  
  // Encode the search query for URL
  const encodedQuery = encodeURIComponent(searchQuery);
  
  // Return Amazon search URL
  return `https://www.amazon.com/s?k=${encodedQuery}`;
}

/**
 * Open Amazon search in a new tab
 * @param {string} equipmentName - The name of the equipment to search for
 * @param {string} category - Optional category to refine search
 */
export function openAmazonSearch(equipmentName, category = '') {
  const url = generateAmazonSearchUrl(equipmentName, category);
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Format equipment name for better Amazon search results
 * @param {string} name - Equipment name
 * @param {string} category - Equipment category
 * @returns {string} Formatted search term
 */
export function formatEquipmentForAmazonSearch(name, category) {
  // Remove common words that might not be helpful in Amazon search
  const wordsToRemove = ['for', 'the', 'and', 'or', 'with', 'without'];
  
  let formattedName = name;
  wordsToRemove.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    formattedName = formattedName.replace(regex, '');
  });
  
  // Clean up extra spaces
  formattedName = formattedName.replace(/\s+/g, ' ').trim();
  
  return formattedName;
}
