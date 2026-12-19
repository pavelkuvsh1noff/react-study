import { useEffect, useState } from 'react';
import './mainPage.css';
import type { CharacterResponse } from '../../types/app_types';
import { getAllCharacters } from '../../api/requestApi';

export function MainPage() {
  const currentPage = 1;
  const [characters, setCharacters] = useState<CharacterResponse[]>([]);
  // const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCharacters() {
      setIsLoading(true);
      setError(null);
      const endPoint = '/character/?page=2';
      try {
        const data = await getAllCharacters(endPoint, controller.signal);
        setCharacters(data.results);
        // setTotalPages(data.info.pages)
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchCharacters();
    return () => controller.abort();
  }, [currentPage]);

  return (
    <main className="main main_page">
      <div className="main__wrapper">
        {isLoading && <p className="main__title">Загрузка персонажей...</p>}
        {error && <p className="main__title">Ошибка: {error}</p>}
        {!isLoading && !error && (
          <>
            <h2 className="main__title">Main</h2>
            <div className="characters">
              {characters.map((char) => (
                <div className="character" key={char.id}>
                  <img className="character__image" src={char.image} alt={char.name} />
                  <p className="character__name">{char.name}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
