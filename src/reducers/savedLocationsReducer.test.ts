import { describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types/weather';
import { savedLocationsReducer } from './savedLocationsReducer';

const sampleCity: SavedLocation = {
  id: '54.22_28.5',
  name: 'Борисов',
  latitude: 54.22,
  longitude: 28.5,
  units: 'metric',
  status: 'success',
  weather: { temp: -2, code: 71, fetchedAt: 1000 },
};

describe('savedLocationsReducer — сохранение и удаление', () => {
  it('добавляет новый город при экшене SAVE', () => {
    const next = savedLocationsReducer([], { type: 'SAVE', payload: sampleCity });
    expect(next).toHaveLength(1);
    expect(next[0]).toEqual(sampleCity);
  });

  it('обновляет существующий город при повторном SAVE с тем же id', () => {
    const updated: SavedLocation = {
      ...sampleCity,
      weather: { temp: 5, code: 0, fetchedAt: 2000 },
    };
    const next = savedLocationsReducer([sampleCity], { type: 'SAVE', payload: updated });

    expect(next).toHaveLength(1);
    expect(next[0].weather?.temp).toBe(5);
  });

  it('удаляет город по id при экшене REMOVE', () => {
    const next = savedLocationsReducer([sampleCity], {
      type: 'REMOVE',
      payload: { id: sampleCity.id },
    });
    expect(next).toHaveLength(0);
  });
});

describe('savedLocationsReducer — обновление карточки', () => {
  it('переводит статус карточки в loading при REFRESH_START', () => {
    const next = savedLocationsReducer([sampleCity], {
      type: 'REFRESH_START',
      payload: { id: sampleCity.id },
    });
    expect(next[0].status).toBe('loading');
  });

  it('обновляет погоду и возвращает статус success при REFRESH_SUCCESS', () => {
    const freshWeather = { temp: 10, code: 1, fetchedAt: 3000 };
    const loadingState: SavedLocation[] = [{ ...sampleCity, status: 'loading' }];

    const next = savedLocationsReducer(loadingState, {
      type: 'REFRESH_SUCCESS',
      payload: { id: sampleCity.id, weather: freshWeather },
    });

    expect(next[0].status).toBe('success');
    expect(next[0].weather).toEqual(freshWeather);
  });

  it('сохраняет текст ошибки и статус error при REFRESH_ERROR', () => {
    const next = savedLocationsReducer([sampleCity], {
      type: 'REFRESH_ERROR',
      payload: { id: sampleCity.id, error: 'Сбой сети' },
    });

    expect(next[0].status).toBe('error');
    expect(next[0].error).toBe('Сбой сети');
  });
});
