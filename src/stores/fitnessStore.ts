// src/stores/fitnessStore.ts
import { defineStore } from 'pinia'
import type { 
  RecommendationRequest, 
  RecommendationResponse, 
  ByFocusRequest,
  ByFocusResponse 
} from '../types'
import apiClient from '../api/client'
import { saveGuestPlan } from '../lib/guestPlan'

/**
 * Fitness Store: Jantung manajemen state untuk Fitness-RS Engine.
 * Mengelola data input, status loading mesin, dan hasil akhir optimasi.
 */

export const useFitnessStore = defineStore('fitness', {
  state: () => ({
    // Data input pengguna (Engine Parameters)
    userProfile: {
      gender: 'male',
      height_cm: 170,
      weight_kg: 65,
      injuries: [],
      available_days: 3,
      preferred_body_part: [],
      preferred_equipment: []
    } as RecommendationRequest,

    // Status Mesin (Processing State)
    isProcessing: false,

    // Hasil Optimasi (Output Data)
    recommendationResult: null as RecommendationResponse | null,
    singleFocusResult: null as ByFocusResponse | null,
    
    // Error Handling
    error: null as string | null
  }),

  actions: {
    /**
     * Membersihkan state sebelum memulai proses optimasi baru.
     */
    resetEngine() {
      this.recommendationResult = null
      this.error = null
    },

    /**
     * Memanggil Endpoint Utama: POST /recommendation/
     */
    async generateWeeklySchedule() {
      this.resetEngine()
      this.isProcessing = true

      try {
        const response = await apiClient.post<RecommendationResponse>('/recommendation/', this.userProfile)

        this.recommendationResult = response.data
        saveGuestPlan(this.userProfile, response.data)
        
      } catch (err: any) {
        this.error = err.response?.data?.message || 'Server belum bisa menyusun program. Coba lagi sebentar lagi.'
      } finally {
        this.isProcessing = false
      }
    },

    /**
     * Memanggil Endpoint: POST /recommendation/by-focus
     */
    async generateDailyFocus(payload: ByFocusRequest) {
      this.isProcessing = true
      try {
        const response = await apiClient.post<ByFocusResponse>('/recommendation/by-focus', payload)
        this.singleFocusResult = response.data
      } catch (err: any) {
        this.error = 'Gagal mengambil rekomendasi fokus harian.'
      } finally {
        this.isProcessing = false
      }
    }
  },

  getters: {
    /**
     * Menghitung BMI secara reaktif untuk ditampilkan di UI.
     */
    currentBmi: (state) => {
      const hm = state.userProfile.height_cm / 100
      return state.userProfile.weight_kg / (hm * hm)
    }
  }
})