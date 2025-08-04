const axios = require('axios');
const config = require('../config');
const UserBehavior = require('../models/userBehavior.model');
const dbService = require('../services/db.service');

// Helper function to generate budget-based SQL conditions
function getBudgetCondition(userBudget) {
  const budgetLevels = {
    'budget': ['free', 'budget'],
    'mid-range': ['free', 'budget', 'moderate'], 
    'luxury': ['free', 'budget', 'moderate', 'expensive']
  };
  
  const allowedPriceRanges = budgetLevels[userBudget] || budgetLevels['mid-range'];
  
  if (allowedPriceRanges.length > 0) {
    const placeholders = allowedPriceRanges.map(() => '?').join(',');
    return {
      condition: `price_range IN (${placeholders})`,
      params: allowedPriceRanges
    };
  }
  
  return { condition: null, params: [] };
}

// Get all attractions
exports.getAllAttractions = async (req, res, next) => {
  try {
    // Get query parameters for filtering
    const { region, activityType, interest, priceRange, search } = req.query;

    let sql = 'SELECT * FROM attractions WHERE 1=1';
    const params = [];

    // Apply filters
    if (region) {
      sql += ' AND region = ?';
      params.push(region);
    }

    if (activityType) {
      sql += ' AND activity_type = ?';
      params.push(activityType);
    }

    if (interest) {
      sql += ' AND interest LIKE ?';
      params.push(`%${interest}%`);
    }

    if (priceRange) {
      sql += ' AND price_range = ?';
      params.push(priceRange);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ? OR location LIKE ? OR region LIKE ? OR interest LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    sql += ' ORDER BY popularity_score DESC';

    const attractions = await dbService.query(sql, params);

    res.status(200).json({
      success: true,
      data: attractions
    });
  } catch (error) {
    next(error);
  }
};

// Get attraction by ID
exports.getAttractionById = async (req, res, next) => {
  try {
    const attraction = await dbService.getById('attractions', 'attraction_id', req.params.id);

    if (!attraction) {
      return res.status(404).json({
        success: false,
        message: 'Attraction not found'
      });
    }

    res.status(200).json({
      success: true,
      data: attraction
    });
  } catch (error) {
    next(error);
  }
};

// Get personalized attraction recommendations
exports.getPersonalizedRecommendations = async (req, res, next) => {
  try {
    // Get user preferences and behavior
    const userPreferences = req.user.preferences;

    // Get user behavior history
    const userBehavior = await UserBehavior.findOne({ userId: req.user._id });

    // Prepare data for recommendation service
    const userData = {
      userId: req.user._id.toString(),
      preferences: userPreferences,
      behaviors: userBehavior ? userBehavior.behaviors : []
    };

    // Call recommendation service
    try {
      const response = await axios.post(
        `${config.recommendationServiceUrl}/api/recommendations/attractions`,
        userData
      );

      // Get attraction details from MySQL
      if (response.data && response.data.recommendedIds && response.data.recommendedIds.length > 0) {
        const placeholders = response.data.recommendedIds.map(() => '?').join(',');
        const sql = `SELECT * FROM attractions WHERE attraction_id IN (${placeholders})`;
        const attractions = await dbService.query(sql, response.data.recommendedIds);

        return res.status(200).json({
          success: true,
          data: attractions
        });
      }

      // If recommendation service returns no recommendations, get popular attractions
      // Consider user's preferences if available
      let fallbackSql = 'SELECT * FROM attractions';
      let fallbackParams = [];
      let whereConditions = [];

      if (userPreferences && userPreferences.preferredRegions && userPreferences.preferredRegions.length > 0) {
        const regionPlaceholders = userPreferences.preferredRegions.map(() => '?').join(',');
        whereConditions.push(`region IN (${regionPlaceholders})`);
        fallbackParams.push(...userPreferences.preferredRegions);
      }

      if (userPreferences && userPreferences.budgetRange) {
        const budgetCondition = getBudgetCondition(userPreferences.budgetRange);
        if (budgetCondition.condition) {
          whereConditions.push(budgetCondition.condition);
          fallbackParams.push(...budgetCondition.params);
        }
      }

      if (whereConditions.length > 0) {
        fallbackSql += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      fallbackSql += ' ORDER BY popularity_score DESC LIMIT 10';

      const popularAttractions = await dbService.query(fallbackSql, fallbackParams);

      res.status(200).json({
        success: true,
        data: popularAttractions
      });
    } catch (error) {
      // If recommendation service fails, fallback to simple popularity-based recommendation
      console.error('Recommendation service error:', error.message);

      // Consider user's preferences in fallback
      let fallbackSql = 'SELECT * FROM attractions';
      let fallbackParams = [];
      let whereConditions = [];

      if (userPreferences && userPreferences.preferredRegions && userPreferences.preferredRegions.length > 0) {
        const regionPlaceholders = userPreferences.preferredRegions.map(() => '?').join(',');
        whereConditions.push(`region IN (${regionPlaceholders})`);
        fallbackParams.push(...userPreferences.preferredRegions);
      }

      // Add budget filtering
      if (userPreferences && userPreferences.budgetRange) {
        const budgetCondition = getBudgetCondition(userPreferences.budgetRange);
        if (budgetCondition.condition) {
          whereConditions.push(budgetCondition.condition);
          fallbackParams.push(...budgetCondition.params);
        }
      }

      if (whereConditions.length > 0) {
        fallbackSql += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      fallbackSql += ' ORDER BY popularity_score DESC LIMIT 10';

      const popularAttractions = await dbService.query(fallbackSql, fallbackParams);

      res.status(200).json({
        success: true,
        data: popularAttractions,
        message: 'Fallback to popularity-based recommendations'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Get attractions by region
exports.getAttractionsByRegion = async (req, res, next) => {
  try {
    const { region } = req.params;

    const sql = 'SELECT * FROM attractions WHERE region = ? ORDER BY popularity_score DESC';
    const attractions = await dbService.query(sql, [region]);

    res.status(200).json({
      success: true,
      data: attractions
    });
  } catch (error) {
    next(error);
  }
};

// Get attractions by activity type
exports.getAttractionsByActivityType = async (req, res, next) => {
  try {
    const { activityType } = req.params;

    const sql = 'SELECT * FROM attractions WHERE activity_type = ? ORDER BY popularity_score DESC';
    const attractions = await dbService.query(sql, [activityType]);

    res.status(200).json({
      success: true,
      data: attractions
    });
  } catch (error) {
    next(error);
  }
};

// Get attraction statistics by region
exports.getRegionStatistics = async (req, res, next) => {
  try {
    const sql = `
      SELECT 
        region,
        COUNT(*) as total_attractions,
        AVG(popularity_score) as avg_popularity,
        COUNT(CASE WHEN activity_type = 'outdoor' THEN 1 END) as outdoor_count,
        COUNT(CASE WHEN activity_type = 'indoor' THEN 1 END) as indoor_count,
        COUNT(CASE WHEN activity_type = 'both' THEN 1 END) as both_count
      FROM attractions 
      GROUP BY region
      ORDER BY total_attractions DESC
    `;

    const statistics = await dbService.query(sql);

    res.status(200).json({
      success: true,
      data: statistics
    });
  } catch (error) {
    next(error);
  }
};
