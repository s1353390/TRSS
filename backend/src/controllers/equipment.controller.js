const mysql = require('mysql2/promise');
const axios = require('axios');
const config = require('../config');
const UserBehavior = require('../models/userBehavior.model');
const dbService = require('../services/db.service');

// Get all equipment
exports.getAllEquipment = async (req, res, next) => {
  try {
    const equipment = await dbService.getAll('equipment');
    
    res.status(200).json({
      success: true,
      data: equipment
    });
  } catch (error) {
    next(error);
  }
};

// Get equipment by ID
exports.getEquipmentById = async (req, res, next) => {
  try {
    const equipment = await dbService.getById('equipment', 'equipment_id', req.params.id);
    
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: equipment
    });
  } catch (error) {
    next(error);
  }
};

// Get personalized equipment recommendations
exports.getPersonalizedRecommendations = async (req, res, next) => {
  try {
    const userPreferences = req.user.preferences;
    
    const userBehavior = await UserBehavior.findOne({ userId: req.user._id });
    
    const userData = {
      userId: req.user._id.toString(),
      preferences: userPreferences,
      behaviors: userBehavior ? userBehavior.behaviors : []
    };
    
    try {
      const response = await axios.post(
        `${config.recommendationServiceUrl}/api/recommendations/equipment`,
        userData
      );
      
      if (response.data && response.data.recommendedIds && response.data.recommendedIds.length > 0) {
        const placeholders = response.data.recommendedIds.map(() => '?').join(',');
        const sql = `SELECT * FROM equipment WHERE equipment_id IN (${placeholders})`;
        const equipment = await dbService.query(sql, response.data.recommendedIds);
        
        return res.status(200).json({
          success: true,
          data: equipment
        });
      }
      
      const essentialEquipment = await dbService.query(
        "SELECT * FROM equipment WHERE essential_level = 'essential' LIMIT 10"
      );
      
      res.status(200).json({
        success: true,
        data: essentialEquipment
      });
    } catch (error) {
      console.error('Recommendation service error:', error.message);
      
      const essentialEquipment = await dbService.query(
        "SELECT * FROM equipment WHERE essential_level = 'essential' LIMIT 10"
      );
      
      res.status(200).json({
        success: true,
        data: essentialEquipment,
        message: 'Fallback to essential equipment recommendations'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Get equipment recommendations for a specific attraction
exports.getEquipmentForAttraction = async (req, res, next) => {
  try {
    const attractionId = req.params.attractionId;
    
    const sql = `
      SELECT e.* FROM equipment e
      JOIN attraction_equipment_relation r ON e.equipment_id = r.equipment_id
      WHERE r.attraction_id = ?
      ORDER BY r.relevance_score DESC
    `;
    
    const relatedEquipment = await dbService.query(sql, [attractionId]);
    
    if (relatedEquipment.length === 0) {
      const essentialEquipment = await dbService.query(
        "SELECT * FROM equipment WHERE essential_level = 'essential' LIMIT 5"
      );
      
      return res.status(200).json({
        success: true,
        data: essentialEquipment,
        message: 'General essential equipment (no specific recommendations available)'
      });
    }
    
    res.status(200).json({
      success: true,
      data: relatedEquipment
    });
  } catch (error) {
    next(error);
  }
};
