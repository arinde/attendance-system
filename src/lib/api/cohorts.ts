// lib/api/cohorts.ts
import { client } from './client';
import type { Cohort } from '../../types';
export const createCohort = async (data: Omit<Cohort, 'id'>): Promise<Cohort> => {
  const response = await client.post<Cohort>('/cohorts', data);
  return response.data;
};
export const getCohorts = async (): Promise<Cohort[]> => {
  const response = await client.get<Cohort[]>('/cohorts');
  return response.data;
};
