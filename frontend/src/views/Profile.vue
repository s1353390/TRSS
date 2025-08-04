<template>
  <v-container>
    <loading-overlay />
    <error-snackbar />

    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">My Profile</h1>
      </v-col>
    </v-row>

    <v-tabs v-model="activeTab" grow>
      <v-tab value="profile">Profile</v-tab>
      <v-tab value="preferences">Travel Preferences</v-tab>
    </v-tabs>

    <v-window v-model="activeTab" class="mt-6">
      <!-- Profile Tab -->
      <v-window-item value="profile">
        <v-card class="mb-4">
          <v-card-title>Profile Information</v-card-title>

          <v-card-text>
            <v-form @submit.prevent="updateProfile" ref="profileForm">
              <v-text-field v-model="profileData.username" label="Username" :rules="[rules.required, rules.minLength(3)]" prepend-icon="mdi-account"></v-text-field>

              <v-text-field v-model="profileData.email" label="Email" type="email" :rules="[rules.required, rules.email]" prepend-icon="mdi-email"></v-text-field>

              <v-text-field v-model="profileData.profilePicture" label="Profile Picture URL" prepend-icon="mdi-image" hint="Enter URL for your profile picture" persistent-hint></v-text-field>

              <v-btn color="primary" class="mt-4" @click="updateProfile" :disabled="!profileFormValid">
                Update Profile
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>

        <v-card>
          <v-card-title>Password Update</v-card-title>

          <v-card-text>
            <p class="text-body-2 mb-4">
              Password updates are not implemented in this MVP version.
            </p>
          </v-card-text>
        </v-card>
      </v-window-item>

      <!-- Preferences Tab -->
      <v-window-item value="preferences">
        <v-card>
          <v-card-title>Travel Preferences</v-card-title>

          <v-card-text>
            <v-form @submit.prevent="updatePreferences" ref="preferencesForm">
              <!-- Regional Preferences -->
              <v-autocomplete v-model="preferencesData.preferredRegions" :items="regionOptions" label="Preferred Regions" multiple chips prepend-icon="mdi-map" hint="Select regions you're most interested in visiting" persistent-hint class="mb-4"></v-autocomplete>

              <!-- Activity Type Preferences -->
              <v-autocomplete v-model="preferencesData.preferredActivityTypes" :items="activityTypeOptions" label="Activity Type Preferences" multiple chips prepend-icon="mdi-weather-sunny" hint="Select whether you prefer indoor, outdoor, or both types of activities" persistent-hint class="mb-4"></v-autocomplete>

              <!-- Interests -->
              <v-autocomplete v-model="preferencesData.interests" :items="interestOptions" label="Interests" multiple chips prepend-icon="mdi-heart" class="mb-4"></v-autocomplete>

              <!-- Budget Range -->
              <v-select v-model="preferencesData.budgetRange" :items="budgetOptions" label="Budget Range" prepend-icon="mdi-cash" item-title="text" item-value="value" class="mb-4"></v-select>

              <v-btn color="primary" class="mt-4" @click="updatePreferences">
                Update Preferences
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-window-item>
    </v-window>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';

export default {
  name: 'Profile',

  components: {
    LoadingOverlay,
    ErrorSnackbar
  },

  setup() {
    const store = useStore();
    const router = useRouter();
    const activeTab = ref('profile');
    const profileForm = ref(null);
    const preferencesForm = ref(null);

    // Profile data
    const profileData = ref({
      username: '',
      email: '',
      profilePicture: ''
    });

    // Preferences data
    const preferencesData = ref({
      preferredRegions: [],
      preferredActivityTypes: [],
      interests: [],
      budgetRange: 'mid-range'
    });

    // Form validation rules
    const rules = {
      required: value => !!value || 'Required',
      minLength: min => value => value.length >= min || `Min ${min} characters`,
      email: value => {
        const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return pattern.test(value) || 'Invalid e-mail';
      }
    };

    // Options for select fields
    const regionOptions = [
      'Guangzhou',
      'Shenzhen',
      'Hong Kong',
      'Macau',
      'Singapore',
      'Japan'
    ];

    const activityTypeOptions = [
      'Indoor',
      'Outdoor',
      'Hybrid (Indoor/Outdoor)'
    ];

    const interestOptions = [
      'hiking', 'museums', 'food', 'shopping', 'architecture',
      'art', 'music', 'sports', 'nature'
    ];

    const budgetOptions = [
      { text: 'Low-Budget', value: 'budget' },
      { text: 'Mid-Range', value: 'mid-range' },
      { text: 'Luxury', value: 'luxury' }
    ];

    // Form validation
    const profileFormValid = computed(() => {
      return profileData.value.username &&
        profileData.value.email &&
        profileData.value.username.length >= 3 &&
        rules.email(profileData.value.email) === true;
    });

    // Load user data
    onMounted(async () => {
      try {
        await store.dispatch('auth/fetchCurrentUser');
        const user = store.getters['auth/currentUser'];

        if (user) {
          // Populate profile data
          profileData.value.username = user.username || '';
          profileData.value.email = user.email || '';
          profileData.value.profilePicture = user.profilePicture || '';

          // Populate preferences data
          if (user.preferences) {
            preferencesData.value.preferredRegions = user.preferences.preferredRegions || [];
            preferencesData.value.preferredActivityTypes = user.preferences.preferredActivityTypes || [];
            preferencesData.value.interests = user.preferences.interests || [];
            preferencesData.value.budgetRange = user.preferences.budgetRange || 'mid-range';
          }
        }
      } catch (error) {
        console.error('Failed to load user data');
      }
    });

    // Update profile
    const updateProfile = async () => {
      if (!profileFormValid.value) {
        return;
      }

      try {
        await store.dispatch('auth/updateProfile', {
          username: profileData.value.username,
          email: profileData.value.email,
          profilePicture: profileData.value.profilePicture
        });

        // Show success message
        store.dispatch('setError', 'Profile updated successfully');
      } catch (error) {
        // Error handling is already done in the store
        console.log('Profile update failed');
      }
    };

    // Update preferences
    const updatePreferences = async () => {
      try {
        await store.dispatch('auth/updatePreferences', preferencesData.value);

        // Show success message
        store.dispatch('setError', 'Preferences updated successfully');
        
        // Navigate to attractions page
        router.push('/attractions');
      } catch (error) {
        // Error handling is already done in the store
        console.log('Preferences update failed');
      }
    };

    return {
      activeTab,
      profileForm,
      preferencesForm,
      profileData,
      preferencesData,
      rules,
      regionOptions,
      activityTypeOptions,
      interestOptions,
      budgetOptions,
      profileFormValid,
      updateProfile,
      updatePreferences
    };
  }
};
</script>
