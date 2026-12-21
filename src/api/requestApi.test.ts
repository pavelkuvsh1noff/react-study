import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getAllCharacters, getCharacter } from './requestApi';

describe('requestApi', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('getAllCharacters отправляет запрос с параметром page', async () => {
    const mockData = { info: { count: 1, pages: 1, next: null, prev: null }, results: [] };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockData),
    } as Response);

    const result = await getAllCharacters(2);

    expect(fetchSpy).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/?page=2', {
      signal: undefined,
    });
    expect(result).toEqual(mockData);
  });

  it('getAllCharacters добавляет параметр name при передаче поискового запроса', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ info: {}, results: [] }),
    } as Response);

    await getAllCharacters(1, 'Rick Sanchez');

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character/?page=1&name=Rick+Sanchez',
      { signal: undefined },
    );
  });

  it('getCharacter запрашивает конкретного персонажа по ID', async () => {
    const mockCharacter = { id: 5, name: 'Jerry Smith' };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockCharacter),
    } as Response);

    const result = await getCharacter('5');

    expect(fetchSpy).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/5', {
      signal: undefined,
    });
    expect(result).toEqual(mockCharacter);
  });

  it('выбрасывает ошибку со статусом при неуспешном ответе сервера', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
    } as Response);

    await expect(getAllCharacters(999)).rejects.toThrow('404');
  });
});
