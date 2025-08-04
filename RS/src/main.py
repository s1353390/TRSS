"""
Travel Recommendation System (TRSS) - Python Microservice
A hybrid recommendation system combining traditional filtering and machine learning
for balanced speed and effectiveness.
"""

import os
import logging
import asyncio
from typing import List, Dict, Optional, Any
from datetime import datetime, timedelta
import json
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
import torch
import torch.nn as nn
import torch.optim as optim
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from contextlib import asynccontextmanager
import decimal
import mysql.connector
from mysql.connector import Error
import structlog
import uvicorn

logging.basicConfig(level=logging.INFO)
logger = structlog.get_logger()


class Config:
    # Database configuration
    MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
    MYSQL_USER = os.getenv('MYSQL_USER', 'traveluser')
    MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', 'iJhf2lgo2CXCqF40x.')
    MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'travel_app')
    MYSQL_PORT = int(os.getenv('MYSQL_PORT', 3306))

    # Model configuration
    EMBEDDING_DIM = 64
    HIDDEN_DIM = 128
    LEARNING_RATE = 0.001
    BATCH_SIZE = 32

    # Recommendation configuration
    DEFAULT_RECOMMENDATION_COUNT = 10
    COLD_START_THRESHOLD = 5 

    # Cache configuration
    CACHE_TTL = 3600  # 1 hour in seconds


class UserPreferences(BaseModel):
    preferredRegions: List[str] = []
    preferredActivityTypes: List[str] = []
    interests: List[str] = []
    budgetRange: str = "mid-range"


class UserBehavior(BaseModel):
    type: str  # view, click, search, bookmark
    targetId: str
    targetType: str  # attraction, equipment
    timestamp: datetime


class UserData(BaseModel):
    userId: str
    preferences: UserPreferences
    behaviors: List[UserBehavior] = []


class RecommendationRequest(BaseModel):
    userId: str
    preferences: UserPreferences
    behaviors: List[UserBehavior] = []
    count: int = Field(default=10, ge=1, le=50)
    includeExplanations: bool = False


class RecommendationResponse(BaseModel):
    recommendedIds: List[str]
    scores: List[float]
    method: str
    explanations: Optional[List[str]] = None


class NeuralCollaborativeFiltering(nn.Module):
    def __init__(self, num_users: int, num_items: int, embedding_dim: int, hidden_dim: int):
        super().__init__()
        self.user_embedding = nn.Embedding(num_users, embedding_dim)
        self.item_embedding = nn.Embedding(num_items, embedding_dim)

        self.mlp = nn.Sequential(
            nn.Linear(embedding_dim * 2, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, 1),
            nn.Sigmoid()
        )

    def forward(self, user_ids, item_ids):
        user_embed = self.user_embedding(user_ids)
        item_embed = self.item_embedding(item_ids)

        # Concatenate embeddings
        concat_embed = torch.cat([user_embed, item_embed], dim=1)

        # Pass through MLP
        output = self.mlp(concat_embed)
        return output.squeeze()


class DatabaseManager:
    def __init__(self):
        self.connection_pool = None
        self._initialize_connection_pool()

    def _initialize_connection_pool(self):
        """Initialize MySQL connection pool"""
        try:
            self.connection_pool = mysql.connector.pooling.MySQLConnectionPool(
                pool_name="recommendation_pool",
                pool_size=10,
                pool_reset_session=True,
                host=Config.MYSQL_HOST,
                user=Config.MYSQL_USER,
                password=Config.MYSQL_PASSWORD,
                database=Config.MYSQL_DATABASE,
                port=Config.MYSQL_PORT,
                autocommit=True
            )
            logger.info("Database connection pool initialized successfully")
        except Error as e:
            logger.error(f"Error initializing database connection pool: {e}")
            raise

    def get_connection(self):
        """Get connection from pool"""
        try:
            return self.connection_pool.get_connection()
        except Error as e:
            logger.error(f"Error getting database connection: {e}")
            raise

    async def execute_query(self, query: str, params: Optional[tuple] = None) -> List[Dict]:
        """Execute a SELECT query and return results"""
        try:
            connection = self.get_connection()
            cursor = connection.cursor(dictionary=True)

            cursor.execute(query, params or ())
            results = cursor.fetchall()

            cursor.close()
            connection.close()

            return results
        except Error as e:
            logger.error(f"Database query error: {e}")
            raise HTTPException(status_code=500, detail="Database error")

    async def fetch_attractions(self, filters: Optional[Dict] = None) -> pd.DataFrame:
        """Fetch attractions with optional filters"""
        query = """
        SELECT attraction_id, name, description, location, interest, price_range,
               average_duration, popularity_score, region, activity_type
        FROM attractions
        """

        where_conditions = []
        params = []

        if filters:
            if 'regions' in filters and filters['regions']:
                placeholders = ','.join(['%s'] * len(filters['regions']))
                where_conditions.append(f"region IN ({placeholders})")
                params.extend(filters['regions'])

            if 'activity_types' in filters and filters['activity_types']:
                placeholders = ','.join(
                    ['%s'] * len(filters['activity_types']))
                where_conditions.append(f"activity_type IN ({placeholders})")
                params.extend(filters['activity_types'])

            if 'interests' in filters and filters['interests']:
                interest_conditions = []
                for interest in filters['interests']:
                    interest_conditions.append("interest LIKE %s")
                    params.append(f"%{interest}%")
                where_conditions.append(
                    f"({' OR '.join(interest_conditions)})")

            if 'budget_range' in filters:
                budget_levels = {
                    'budget': ['free', 'budget'],
                    'mid-range': ['free', 'budget', 'moderate'],
                    'luxury': ['free', 'budget', 'moderate', 'expensive']
                }
                allowed_prices = budget_levels.get(
                    filters['budget_range'], budget_levels['mid-range'])
                placeholders = ','.join(['%s'] * len(allowed_prices))
                where_conditions.append(f"price_range IN ({placeholders})")
                params.extend(allowed_prices)

        if where_conditions:
            query += " WHERE " + " AND ".join(where_conditions)

        query += " ORDER BY popularity_score DESC"

        results = await self.execute_query(query, tuple(params))
        df = pd.DataFrame(results)

        # Convert decimal values to float
        if not df.empty:
            numeric_columns = ['average_duration', 'popularity_score']
            for col in numeric_columns:
                if col in df.columns:
                    df[col] = df[col].apply(lambda x: float(
                        x) if isinstance(x, decimal.Decimal) else x)

        return df

    async def fetch_user_interactions(self, user_id: Optional[str] = None) -> pd.DataFrame:
        """Fetch user behavior data for collaborative filtering from backend API"""
        interactions = []

        try:
            # Import aiohttp for async HTTP requests
            import aiohttp

            backend_base_url = os.getenv(
                'BACKEND_URL', 'http://localhost:3001')

            try:
                async with aiohttp.ClientSession() as session:

                    url = f"{backend_base_url}/api/users/behavior/export"

                    # Make request with timeout
                    async with session.get(url, timeout=aiohttp.ClientTimeout(total=10)) as response:
                        if response.status == 200:
                            data = await response.json()

                            if data.get('success') and data.get('interactions'):
                                behavior_weights = {
                                    'view': 0.3,
                                    'click': 0.6,
                                    'search': 0.4,
                                    'bookmark': 1.0
                                }

                                user_interactions = {}
                                for interaction in data['interactions']:
                                    if interaction['target_type'] == 'attraction':
                                        user_id_str = interaction['user_id']
                                        attraction_id = interaction['target_id']
                                        behavior_type = interaction['behavior_type']

                                        key = (user_id_str, attraction_id)
                                        weight = behavior_weights.get(
                                            behavior_type, 0.3)

                                        if key not in user_interactions:
                                            user_interactions[key] = 0

                                        user_interactions[key] += weight * 0.2

                                # Convert to interactions list
                                for (uid, aid), rating in user_interactions.items():
                                    interactions.append({
                                        'user_id': str(uid),
                                        'attraction_id': str(aid),
                                        # Normalize to max 1.0
                                        'rating': min(rating, 1.0)
                                    })

                                logger.info(
                                    f"Loaded {len(interactions)} real user interactions from backend")

                            else:
                                logger.warning(
                                    "No user interaction data received from backend")
                        else:
                            logger.warning(
                                f"Backend API returned status {response.status}")

            except Exception as api_error:
                logger.warning(
                    f"Could not fetch real user behavior data from backend: {api_error}")

        except ImportError:
            logger.warning(
                "aiohttp not available, falling back to synthetic data")
        except Exception as e:
            logger.warning(f"Error setting up user behavior fetch: {e}")

        if not interactions:
            logger.info("Falling back to improved synthetic data generation")

            try:
                attractions_df = await self.fetch_attractions()
                num_synthetic_users = 50

                for i in range(num_synthetic_users):
                    user_synthetic_id = f"user_{i}"

                    user_type = np.random.choice(
                        ['culture', 'nature', 'adventure', 'food', 'shopping'])

                    for _, attraction in attractions_df.iterrows():
                        # Convert decimal to float for comparison
                        popularity = float(attraction['popularity_score']) if isinstance(
                            attraction['popularity_score'], decimal.Decimal) else attraction['popularity_score']

                        # Interest alignment score
                        interest_match = 0.5  # Default
                        attraction_interest = str(
                            attraction.get('interest', '')).lower()
                        attraction_activity = str(
                            attraction.get('activity_type', '')).lower()

                        if user_type in attraction_interest:
                            interest_match = 0.8
                        elif user_type in attraction_activity:
                            interest_match = 0.7

                        interaction_prob = (
                            popularity * 0.4 + interest_match * 0.6) * 0.25

                        if np.random.random() < interaction_prob:
                            base_rating = popularity * 0.5 + interest_match * 0.5
                            noise = np.random.uniform(-0.1, 0.1)
                            rating = np.clip(base_rating + noise, 0.3, 1.0)

                            interactions.append({
                                'user_id': user_synthetic_id,
                                'attraction_id': str(attraction['attraction_id']),
                                'rating': rating
                            })

                logger.info(
                    f"Generated {len(interactions)} improved synthetic user interactions")

            except Exception as e:
                logger.error(f"Error generating synthetic data: {e}")

        if not interactions:
            try:
                attractions_df = await self.fetch_attractions()
                for i, (_, attraction) in enumerate(attractions_df.head(10).iterrows()):
                    interactions.append({
                        'user_id': f"default_user_{i % 3}",
                        'attraction_id': str(attraction['attraction_id']),
                        'rating': 0.7
                    })
                logger.info("Created minimal default interaction data")
            except Exception as e:
                logger.error(f"Error creating default interactions: {e}")

        return pd.DataFrame(interactions)


class FeatureEngineer:
    def __init__(self):
        self.tfidf_vectorizer = TfidfVectorizer(
            max_features=1000, stop_words='english')
        self.scaler = StandardScaler()
        self.attraction_features: Optional[np.ndarray] = None
        self.content_similarity_matrix: Optional[np.ndarray] = None

    async def prepare_content_features(self, attractions_df: pd.DataFrame):
        """Prepare content-based features for attractions"""
        # Combine text features
        attractions_df['combined_text'] = (
            attractions_df['name'].fillna('') + ' ' +
            attractions_df['description'].fillna('') + ' ' +
            attractions_df['interest'].fillna('')
        )

        # TF-IDF features
        tfidf_features = self.tfidf_vectorizer.fit_transform(
            attractions_df['combined_text'])

        # Numerical features
        numerical_features = ['average_duration', 'popularity_score']
        numerical_data = attractions_df[numerical_features].fillna(0)
        scaled_numerical = self.scaler.fit_transform(numerical_data)

        # Categorical features (one-hot encoding)
        categorical_features = pd.get_dummies(
            attractions_df[['location', 'price_range', 'region', 'activity_type']])

        # Combine all features
        try:
            if hasattr(tfidf_features, 'toarray'):
                tfidf_array = tfidf_features.toarray()  # type: ignore
            else:
                tfidf_array = np.array(tfidf_features)

            self.attraction_features = np.hstack([
                tfidf_array,
                scaled_numerical,
                categorical_features.values
            ])

            # Clean up any NaN or infinite values
            self.attraction_features = np.nan_to_num(
                self.attraction_features, nan=0.0, posinf=1.0, neginf=-1.0)

            epsilon = 1e-8
            self.attraction_features = np.where(
                np.abs(self.attraction_features) < epsilon,
                epsilon,
                self.attraction_features
            )

            # Compute content similarity matrix with error handling
            with np.errstate(divide='ignore', invalid='ignore', over='ignore'):
                self.content_similarity_matrix = cosine_similarity(
                    self.attraction_features)
                self.content_similarity_matrix = np.nan_to_num(
                    self.content_similarity_matrix, nan=0.0, posinf=1.0, neginf=0.0)

            logger.info(
                f"Content features prepared: {self.attraction_features.shape}")
        except Exception as e:
            logger.error(f"Error preparing content features: {e}")
            self.attraction_features = np.hstack(
                [scaled_numerical, categorical_features.values])
            self.attraction_features = np.nan_to_num(
                self.attraction_features, nan=0.0, posinf=1.0, neginf=-1.0)

            epsilon = 1e-8
            self.attraction_features = np.where(
                np.abs(self.attraction_features) < epsilon,
                epsilon,
                self.attraction_features
            )

            with np.errstate(divide='ignore', invalid='ignore', over='ignore'):
                self.content_similarity_matrix = cosine_similarity(
                    self.attraction_features)
                self.content_similarity_matrix = np.nan_to_num(
                    self.content_similarity_matrix, nan=0.0, posinf=1.0, neginf=0.0)
            logger.info(
                f"Fallback content features prepared: {self.attraction_features.shape}")

    def get_user_profile_vector(self, user_data: UserData, attractions_df: pd.DataFrame) -> np.ndarray:
        """Create user profile vector based on preferences and behavior"""
        if self.attraction_features is None:
            return np.array([])

        profile_vector = np.zeros(self.attraction_features.shape[1])

        # Weight based on preferences
        preference_weight = 0.7
        behavior_weight = 0.3

        if user_data.preferences.preferredRegions:
            for region in user_data.preferences.preferredRegions:
                region_attractions = attractions_df[attractions_df['region'] == region]
                if not region_attractions.empty:
                    region_indices = region_attractions.index.tolist()
                    for idx in region_indices:
                        if idx < len(self.attraction_features):
                            profile_vector += self.attraction_features[idx] * \
                                preference_weight

        if user_data.preferences.interests:
            for interest in user_data.preferences.interests:
                interest_attractions = attractions_df[attractions_df['interest'].str.contains(
                    interest, na=False)]
                if not interest_attractions.empty:
                    interest_indices = interest_attractions.index.tolist()
                    for idx in interest_indices:
                        if idx < len(self.attraction_features):
                            profile_vector += self.attraction_features[idx] * \
                                preference_weight

        for behavior in user_data.behaviors[-10:]:
            if behavior.targetType == 'attraction':
                attraction_row = attractions_df[attractions_df['attraction_id']
                                                == behavior.targetId]
                if not attraction_row.empty:
                    idx = attraction_row.index[0]
                    if idx < len(self.attraction_features):
                        weight = behavior_weight * \
                            (2.0 if behavior.type in [
                             'bookmark', 'click'] else 1.0)
                        profile_vector += self.attraction_features[idx] * weight

        # Normalize
        norm = np.linalg.norm(profile_vector)
        if norm > 0:
            profile_vector = profile_vector / norm

        return profile_vector


class RecommendationEngine:
    def __init__(self):
        self.db_manager = DatabaseManager()
        self.feature_engineer = FeatureEngineer()
        self.ncf_model: Optional[NeuralCollaborativeFiltering] = None
        self.attractions_df: Optional[pd.DataFrame] = None
        self.user_item_matrix: Optional[pd.DataFrame] = None
        self.item_clusters: Optional[np.ndarray] = None
        self.popularity_scores: Dict[str, float] = {}

    async def initialize(self):
        """Initialize the recommendation engine"""
        logger.info("Initializing recommendation engine...")

        # Load attractions data
        self.attractions_df = await self.db_manager.fetch_attractions()
        logger.info(f"Loaded {len(self.attractions_df)} attractions")

        # Prepare content features
        await self.feature_engineer.prepare_content_features(self.attractions_df)

        # Initialize popularity scores
        self.popularity_scores = dict(zip(
            self.attractions_df['attraction_id'],
            self.attractions_df['popularity_score']
        ))

        # Prepare collaborative filtering data
        await self._prepare_collaborative_filtering()

        # Create item clusters for diversity
        await self._create_item_clusters()

        logger.info("Recommendation engine initialized successfully")

    async def _prepare_collaborative_filtering(self):
        """Prepare collaborative filtering model"""
        try:
            interactions_df = await self.db_manager.fetch_user_interactions()

            if not interactions_df.empty:
                # Create user-item matrix
                self.user_item_matrix = interactions_df.pivot_table(
                    index='user_id',
                    columns='attraction_id',
                    values='rating',
                    fill_value=0
                )

                # Initialize Neural Collaborative Filtering model
                num_users = len(self.user_item_matrix.index)
                num_items = len(self.user_item_matrix.columns)

                self.ncf_model = NeuralCollaborativeFiltering(
                    num_users, num_items,
                    Config.EMBEDDING_DIM, Config.HIDDEN_DIM
                )

                logger.info(
                    f"Collaborative filtering prepared: {num_users} users, {num_items} items")
            else:
                logger.warning("No user interaction data available")
        except Exception as e:
            logger.error(f"Error preparing collaborative filtering: {e}")

    async def _create_item_clusters(self):
        """Create item clusters for recommendation diversity"""
        try:
            if (self.feature_engineer.attraction_features is not None and
                    self.attractions_df is not None):
                # Use K-means to cluster attractions
                # Adaptive cluster count
                n_clusters = min(10, len(self.attractions_df) // 5)
                kmeans = KMeans(n_clusters=n_clusters, random_state=42)
                self.item_clusters = kmeans.fit_predict(
                    self.feature_engineer.attraction_features)

                logger.info(
                    f"Created {n_clusters} item clusters for diversity")
        except Exception as e:
            logger.error(f"Error creating item clusters: {e}")

    async def get_recommendations(self, request: RecommendationRequest) -> RecommendationResponse:
        """Main recommendation method"""
        # Create UserData object from request
        user_data = UserData(
            userId=request.userId,
            preferences=request.preferences,
            behaviors=request.behaviors
        )
        count = request.count

        try:
            # Choose recommendation strategy based on user data
            if len(user_data.behaviors) < Config.COLD_START_THRESHOLD:
                # Cold start: use content-based + popularity
                recommendations = await self._cold_start_recommendations(user_data, count)
                method = "content_based_popularity"
            else:
                # Warm start: use hybrid approach
                recommendations = await self._hybrid_recommendations(user_data, count)
                method = "hybrid"

            # Ensure diversity
            recommendations = self._ensure_diversity(recommendations, count)

            # Filter out already interacted items
            interacted_items = {behavior.targetId for behavior in user_data.behaviors
                                if behavior.targetType == 'attraction'}
            recommendations = [
                rec for rec in recommendations if rec['attraction_id'] not in interacted_items]

            # Take top recommendations
            recommendations = recommendations[:count]

            recommended_ids = [rec['attraction_id'] for rec in recommendations]
            scores = [rec['score'] for rec in recommendations]

            explanations = None
            if request.includeExplanations:
                explanations = [rec.get('explanation', 'Recommended based on your preferences')
                                for rec in recommendations]

            return RecommendationResponse(
                recommendedIds=recommended_ids,
                scores=scores,
                method=method,
                explanations=explanations
            )

        except Exception as e:
            logger.error(f"Error generating recommendations: {e}")
            # Fallback to popularity-based recommendations
            fallback_recs = await self._popularity_based_recommendations(user_data, count)
            return RecommendationResponse(
                recommendedIds=[rec['attraction_id'] for rec in fallback_recs],
                scores=[rec['score'] for rec in fallback_recs],
                method="popularity_fallback"
            )

    async def _cold_start_recommendations(self, user_data: UserData, count: int) -> List[Dict]:
        """Content-based recommendations for new users"""
        recommendations = []

        try:
            # Filter attractions based on user preferences
            filters = {
                'regions': user_data.preferences.preferredRegions,
                'activity_types': user_data.preferences.preferredActivityTypes,
                'interests': user_data.preferences.interests,
                'budget_range': user_data.preferences.budgetRange
            }

            filtered_attractions = await self.db_manager.fetch_attractions(filters)

            if filtered_attractions.empty and self.attractions_df is not None:
                filtered_attractions = self.attractions_df

            # Score based on content similarity and popularity
            if (hasattr(self.feature_engineer, 'attraction_features') and
                self.feature_engineer.attraction_features is not None and
                    self.attractions_df is not None):

                user_profile = self.feature_engineer.get_user_profile_vector(
                    user_data, self.attractions_df)

                for idx, attraction in filtered_attractions.iterrows():
                    array_idx = int(idx) if isinstance(
                        idx, (int, np.integer)) else 0
                    if array_idx < len(self.feature_engineer.attraction_features):
                        user_profile_reshaped = user_profile.reshape(1, -1)
                        attraction_feature_reshaped = self.feature_engineer.attraction_features[array_idx].reshape(
                            1, -1)

                        # Compute similarity with error handling
                        with np.errstate(divide='ignore', invalid='ignore', over='ignore'):
                            content_sim = cosine_similarity(
                                user_profile_reshaped,
                                attraction_feature_reshaped
                            )[0][0]

                        # Clean up any NaN or infinite values
                        content_sim = np.nan_to_num(
                            content_sim, nan=0.0, posinf=1.0, neginf=0.0)

                        popularity_score = float(
                            attraction['popularity_score'])

                        # Combine content similarity and popularity
                        final_score = 0.7 * content_sim + 0.3 * popularity_score

                        recommendations.append({
                            'attraction_id': str(attraction['attraction_id']),
                            'score': final_score,
                            'explanation': f"Matches your interests in {', '.join(user_data.preferences.interests[:2])}"
                        })
            else:
                # Fallback to popularity only
                for _, attraction in filtered_attractions.iterrows():
                    recommendations.append({
                        'attraction_id': str(attraction['attraction_id']),
                        'score': float(attraction['popularity_score']),
                        'explanation': "Popular attraction matching your preferences"
                    })

            # Sort by score
            recommendations.sort(key=lambda x: x['score'], reverse=True)

        except Exception as e:
            logger.error(f"Error in cold start recommendations: {e}")
            recommendations = await self._popularity_based_recommendations(user_data, count)

        return recommendations

    async def _hybrid_recommendations(self, user_data: UserData, count: int) -> List[Dict]:
        """Hybrid recommendations combining multiple approaches"""
        recommendations = []

        try:
            # Get recommendations from different methods
            content_recs = await self._cold_start_recommendations(user_data, count * 2)
            popularity_recs = await self._popularity_based_recommendations(user_data, count)

            # Combine and weight different approaches
            combined_scores = {}

            # Content-based (weight: 0.5)
            for rec in content_recs[:count]:
                attraction_id = rec['attraction_id']
                combined_scores[attraction_id] = combined_scores.get(
                    attraction_id, 0) + 0.5 * rec['score']

            # Popularity-based (weight: 0.3)
            for rec in popularity_recs:
                attraction_id = rec['attraction_id']
                combined_scores[attraction_id] = combined_scores.get(
                    attraction_id, 0) + 0.3 * rec['score']

            # Collaborative filtering (weight: 0.2) - if available
            if self.ncf_model is not None:
                try:
                    collab_recs = await self._collaborative_filtering_recommendations(user_data, count)
                    for rec in collab_recs:
                        attraction_id = rec['attraction_id']
                        combined_scores[attraction_id] = combined_scores.get(
                            attraction_id, 0) + 0.2 * rec['score']
                except Exception as e:
                    logger.warning(f"Collaborative filtering failed: {e}")

            # Convert to recommendation list
            for attraction_id, score in combined_scores.items():
                recommendations.append({
                    'attraction_id': attraction_id,
                    'score': score,
                    'explanation': "Recommended based on your preferences and similar users"
                })

            # Sort by combined score
            recommendations.sort(key=lambda x: x['score'], reverse=True)

        except Exception as e:
            logger.error(f"Error in hybrid recommendations: {e}")
            recommendations = await self._cold_start_recommendations(user_data, count)

        return recommendations

    async def _collaborative_filtering_recommendations(self, user_data: UserData, count: int) -> List[Dict]:
        """Collaborative filtering recommendations using neural network"""
        recommendations = []

        try:
            if self.ncf_model is None or self.user_item_matrix is None:
                return recommendations

            user_attractions = [behavior.targetId for behavior in user_data.behaviors
                                if behavior.targetType == 'attraction']

            if not user_attractions:
                return recommendations

            similar_items = set()
            for attraction_id in user_attractions:
                if attraction_id in self.user_item_matrix.columns:
                    item_users = self.user_item_matrix[self.user_item_matrix[attraction_id] > 0].index

                    for user in item_users[:5]:  # Top 5 similar users
                        user_items = self.user_item_matrix.loc[user]
                        top_items = user_items.nlargest(5).index
                        similar_items.update(top_items)

            # Score similar items
            for item_id in similar_items:
                if item_id not in user_attractions:  
                    avg_rating = self.user_item_matrix[item_id].mean()
                    recommendations.append({
                        'attraction_id': item_id,
                        'score': avg_rating,
                        'explanation': "Liked by users with similar preferences"
                    })

            recommendations.sort(key=lambda x: x['score'], reverse=True)

        except Exception as e:
            logger.error(f"Error in collaborative filtering: {e}")

        return recommendations

    async def _popularity_based_recommendations(self, user_data: UserData, count: int) -> List[Dict]:
        """Simple popularity-based recommendations"""
        recommendations = []

        try:
            if self.attractions_df is None:
                return recommendations

            filtered_df = self.attractions_df.copy()

            if user_data.preferences.preferredRegions:
                filtered_df = filtered_df[filtered_df['region'].isin(
                    user_data.preferences.preferredRegions)]

            if user_data.preferences.preferredActivityTypes:
                filtered_df = filtered_df[filtered_df['activity_type'].isin(
                    user_data.preferences.preferredActivityTypes)]

            budget_levels = {
                'budget': ['free', 'budget'],
                'mid-range': ['free', 'budget', 'moderate'],
                'luxury': ['free', 'budget', 'moderate', 'expensive']
            }
            allowed_prices = budget_levels.get(
                user_data.preferences.budgetRange, budget_levels['mid-range'])
            filtered_df = filtered_df[filtered_df['price_range'].isin(
                allowed_prices)]

            if filtered_df.empty:
                filtered_df = self.attractions_df 

            # Sort by popularity and take top items
            top_attractions = filtered_df.nlargest(
                count * 2, 'popularity_score')

            for _, attraction in top_attractions.iterrows():
                recommendations.append({
                    'attraction_id': str(attraction['attraction_id']),
                    'score': float(attraction['popularity_score']),
                    'explanation': "Popular attraction in your preferred regions"
                })

        except Exception as e:
            logger.error(f"Error in popularity-based recommendations: {e}")
            # Ultimate fallback
            if self.attractions_df is not None:
                for _, attraction in self.attractions_df.nlargest(count, 'popularity_score').iterrows():
                    recommendations.append({
                        'attraction_id': str(attraction['attraction_id']),
                        'score': float(attraction['popularity_score']),
                        'explanation': "Popular attraction"
                    })

        return recommendations

    def _ensure_diversity(self, recommendations: List[Dict], count: int) -> List[Dict]:
        """Ensure diversity in recommendations using item clusters"""
        if (self.item_clusters is None or
            len(recommendations) <= count or
                self.attractions_df is None):
            return recommendations

        try:
            diverse_recommendations = []
            used_clusters = set()

            # First pass: one item per cluster
            for rec in recommendations:
                attraction_id = rec['attraction_id']
                attraction_row = self.attractions_df[self.attractions_df['attraction_id'] == attraction_id]

                if not attraction_row.empty:
                    idx = attraction_row.index[0]
                    if idx < len(self.item_clusters):
                        cluster = self.item_clusters[idx]
                        if cluster not in used_clusters:
                            diverse_recommendations.append(rec)
                            used_clusters.add(cluster)

                            if len(diverse_recommendations) >= count:
                                break

            # Second pass: fill remaining slots
            if len(diverse_recommendations) < count:
                for rec in recommendations:
                    if rec not in diverse_recommendations:
                        diverse_recommendations.append(rec)
                        if len(diverse_recommendations) >= count:
                            break

            return diverse_recommendations

        except Exception as e:
            logger.error(f"Error ensuring diversity: {e}")
            return recommendations[:count]


class EquipmentRecommender:
    def __init__(self, db_manager: DatabaseManager):
        self.db_manager = db_manager

    async def recommend_equipment(self, attraction_ids: List[str], count: int = 5) -> List[str]:
        """Recommend equipment based on selected attractions"""
        try:
            if not attraction_ids:
                return []

            # Query equipment relationships
            placeholders = ','.join(['%s'] * len(attraction_ids))
            query = f"""
            SELECT e.equipment_id, e.name, e.essential_level, 
                   AVG(aer.relevance_score) as avg_relevance
            FROM equipment e
            JOIN attraction_equipment_relation aer ON e.equipment_id = aer.equipment_id
            WHERE aer.attraction_id IN ({placeholders})
            GROUP BY e.equipment_id, e.name, e.essential_level
            ORDER BY avg_relevance DESC, 
                     CASE e.essential_level 
                         WHEN 'essential' THEN 3
                         WHEN 'recommended' THEN 2
                         WHEN 'optional' THEN 1
                         ELSE 0
                     END DESC
            LIMIT %s
            """

            params = tuple(attraction_ids) + (count,)
            results = await self.db_manager.execute_query(query, params)

            return [result['equipment_id'] for result in results]

        except Exception as e:
            logger.error(f"Error recommending equipment: {e}")
            return []


# Global instances
recommendation_engine = RecommendationEngine()
equipment_recommender = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize services on startup and cleanup on shutdown"""
    global equipment_recommender

    logger.info("Starting Travel Recommendation System...")

    try:
        await recommendation_engine.initialize()
        equipment_recommender = EquipmentRecommender(
            recommendation_engine.db_manager)
        logger.info("All services initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize services: {e}")
        raise

    yield

    # Cleanup on shutdown
    logger.info("Shutting down Travel Recommendation System...")

# FastAPI Application
app = FastAPI(
    title="Travel Recommendation System",
    description="A hybrid recommendation system for travel attractions",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


@app.post("/api/recommendations/attractions", response_model=RecommendationResponse)
async def get_attraction_recommendations(request_body: dict):
    """Get personalized attraction recommendations"""
    try:
        # Handle both request formats
        if 'userData' in request_body:
            # Backend sends nested userData
            user_data_dict = request_body['userData']
            user_data = UserData(**user_data_dict)
            count = request_body.get('count', 10)
            include_explanations = request_body.get(
                'includeExplanations', False)
        else:
            # Direct format
            user_data = UserData(**request_body)
            count = 10
            include_explanations = False

        logger.info(f"Generating recommendations for user {user_data.userId}")

        # Create request object
        request = RecommendationRequest(
            userId=user_data.userId,
            preferences=user_data.preferences,
            behaviors=user_data.behaviors,
            count=count,
            includeExplanations=include_explanations
        )

        recommendations = await recommendation_engine.get_recommendations(request)

        logger.info(
            f"Generated {len(recommendations.recommendedIds)} recommendations using {recommendations.method}")

        return recommendations

    except Exception as e:
        logger.error(f"Error in attraction recommendations: {e}")
        raise HTTPException(
            status_code=500, detail="Failed to generate recommendations")


@app.post("/api/recommendations/equipment")
async def get_equipment_recommendations(request_body: dict):
    """Get equipment recommendations based on selected attractions"""
    try:
        logger.info(f"Equipment recommendation request: {request_body}")

        # Handle different request formats
        attraction_ids = []
        count = 5

        if isinstance(request_body, dict):
            if 'attraction_ids' in request_body:
                attraction_ids = request_body['attraction_ids']
            elif 'attractionIds' in request_body:
                attraction_ids = request_body['attractionIds']
            elif 'attractions' in request_body:
                attraction_ids = request_body['attractions']
            elif 'selectedAttractions' in request_body:
                attraction_ids = request_body['selectedAttractions']
            elif 'ids' in request_body:
                attraction_ids = request_body['ids']
            else:
                for key, value in request_body.items():
                    if isinstance(value, list) and value:
                        attraction_ids = value
                        break

            count = request_body.get('count', 5)
        elif isinstance(request_body, list):
            attraction_ids = request_body

        logger.info(f"Extracted attraction IDs: {attraction_ids}")

        if not attraction_ids:
            logger.warning(
                "No attraction IDs provided, returning popular equipment")
            try:
                # Get some popular equipment items
                query = """
                SELECT e.equipment_id 
                FROM equipment e
                ORDER BY e.essential_level DESC
                LIMIT %s
                """
                results = await recommendation_engine.db_manager.execute_query(query, (count,))
                equipment_ids = [result['equipment_id'] for result in results]

                return {
                    "equipmentIds": equipment_ids,
                    "count": len(equipment_ids),
                    "message": "Returned popular equipment (no attractions specified)"
                }
            except Exception as e:
                logger.error(f"Error getting popular equipment: {e}")
                return {
                    "equipmentIds": [],
                    "count": 0,
                    "message": "No equipment recommendations available"
                }

        if equipment_recommender is None:
            raise HTTPException(
                status_code=500, detail="Equipment recommender not initialized")

        equipment_ids = await equipment_recommender.recommend_equipment(attraction_ids, count)

        return {
            "equipmentIds": equipment_ids,
            "count": len(equipment_ids)
        }

    except Exception as e:
        logger.error(f"Error in equipment recommendations: {e}")
        # Return popular equipment as fallback
        try:
            query = """
            SELECT e.equipment_id 
            FROM equipment e
            ORDER BY e.essential_level DESC
            LIMIT 5
            """
            results = await recommendation_engine.db_manager.execute_query(query, (5,))
            equipment_ids = [result['equipment_id'] for result in results]

            return {
                "equipmentIds": equipment_ids,
                "count": len(equipment_ids),
                "message": "Fallback: returned popular equipment due to error"
            }
        except Exception as fallback_error:
            logger.error(f"Fallback equipment query failed: {fallback_error}")
            return {
                "equipmentIds": [],
                "count": 0,
                "message": "No equipment recommendations available"
            }


@app.get("/api/recommendations/equipment")
async def get_popular_equipment(count: int = 5):
    """Get popular equipment recommendations"""
    try:
        query = """
        SELECT e.equipment_id, e.name, e.essential_level
        FROM equipment e
        ORDER BY CASE e.essential_level 
                     WHEN 'essential' THEN 3
                     WHEN 'recommended' THEN 2
                     WHEN 'optional' THEN 1
                     ELSE 0
                 END DESC,
                 e.name ASC
        LIMIT %s
        """
        results = await recommendation_engine.db_manager.execute_query(query, (count,))

        return {
            "equipmentIds": [result['equipment_id'] for result in results],
            "count": len(results),
            "message": "Popular equipment recommendations"
        }

    except Exception as e:
        logger.error(f"Error getting popular equipment: {e}")
        return {
            "equipmentIds": [],
            "count": 0,
            "message": "No equipment recommendations available"
        }


@app.get("/api/recommendations/popular")
async def get_popular_attractions(region: Optional[str] = None, count: int = 10):
    """Get popular attractions, optionally filtered by region"""
    try:
        filters = {}
        if region:
            filters['regions'] = [region]

        attractions_df = await recommendation_engine.db_manager.fetch_attractions(filters)
        top_attractions = attractions_df.nlargest(count, 'popularity_score')

        return {
            "attractions": top_attractions['attraction_id'].tolist(),
            "scores": top_attractions['popularity_score'].tolist()
        }

    except Exception as e:
        logger.error(f"Error getting popular attractions: {e}")
        raise HTTPException(
            status_code=500, detail="Failed to get popular attractions")


@app.post("/api/model/retrain")
async def retrain_model(background_tasks: BackgroundTasks):
    """Trigger model retraining (background task)"""
    async def retrain():
        try:
            logger.info("Starting model retraining...")
            await recommendation_engine.initialize()
            logger.info("Model retraining completed")
        except Exception as e:
            logger.error(f"Model retraining failed: {e}")

    background_tasks.add_task(retrain)
    return {"message": "Model retraining started in background"}

if __name__ == "__main__":
    # Run the application
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
