import apiClient from './client'
import type {
  FeedbackCreate,
  FeedbackOut,
  FeedbackPage,
  SafetyReportCreate,
  SafetyReportOut,
  SafetyReportPage,
  SafetyReportUpdate,
  SafetyStatus,
} from '../types/feedback'

export const feedbackService = {
  async submitFeedback(payload: FeedbackCreate): Promise<FeedbackOut> {
    const response = await apiClient.post<FeedbackOut>('/feedback', payload)
    return response.data
  },

  async listFeedback(cursor: string | null): Promise<FeedbackPage> {
    const response = await apiClient.get<FeedbackPage>('/feedback', {
      params: { limit: 20, ...(cursor ? { cursor } : {}) },
    })
    return response.data
  },

  async submitSafetyReport(
    payload: SafetyReportCreate,
  ): Promise<SafetyReportOut> {
    const response = await apiClient.post<SafetyReportOut>(
      '/safety-reports',
      payload,
    )
    return response.data
  },

  /** Admin only. */
  async listSafetyReports(
    status: SafetyStatus,
    cursor: string | null,
  ): Promise<SafetyReportPage> {
    const response = await apiClient.get<SafetyReportPage>('/admin/safety-reports', {
      params: { status, limit: 20, ...(cursor ? { cursor } : {}) },
    })
    return response.data
  },

  /** Admin only. */
  async updateSafetyReport(id: string, payload: SafetyReportUpdate): Promise<SafetyReportOut> {
    const response = await apiClient.patch<SafetyReportOut>(
      `/admin/safety-reports/${id}`,
      payload,
    )
    return response.data
  },
}
