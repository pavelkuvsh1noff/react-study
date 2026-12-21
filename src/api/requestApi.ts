import type { AllCharactersResponse, CharacterResponse } from '../types/app_types';

const BASE_API_URL = 'https://rickandmortyapi.com/api';

async function request<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE_API_URL}${endpoint}`, { signal });

  if (!response.ok) {
    throw new Error(`${response.status}`);
  }

  const data: T = await response.json();
  return data;
}

export function getAllCharacters(page: number, searchQuery?: string, signal?: AbortSignal) {
  const searchParams = new URLSearchParams({
    page: String(page),
  });

  if (searchQuery) {
    searchParams.set('name', searchQuery);
  }

  return request<AllCharactersResponse>(`/character/?${searchParams.toString()}`, signal);
}

export function getCharacter(id: string, signal?: AbortSignal) {
  return request<CharacterResponse>(`/character/${id}`, signal);
}
