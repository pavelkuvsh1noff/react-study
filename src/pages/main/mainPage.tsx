import { useEffect, useState } from 'react';
import './mainPage.css';
import type { CharacterResponse } from '../../types/app_types';
import { getAllCharacters } from '../../api/requestApi';
import { useSearchParams } from 'react-router';

const BASE_IMAGE_URL = 'https://rickandmortyapi.com/api/character/avatar/19.jpeg';

export function MainPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Number(searchParams.get('page')) || 1;
  const [characters, setCharacters] = useState<CharacterResponse[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCharacters() {
      setIsLoading(true);
      setError(null);
      const endPoint = `/character/?page=${currentPage}`;
      try {
        const data = await getAllCharacters(endPoint, controller.signal);
        setCharacters(data.results);
        setTotalPages(data.info.pages);
        console.log(data.results);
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

  function handlePageChange(pageNumber: number) {
    setSearchParams({ page: String(pageNumber) });
  }

  return (
    <main className="main main_page">
      <div className="main__wrapper">
        {isLoading && <p className="main__title">Загрузка персонажей...</p>}
        {error && <p className="main__title">Ошибка: {error}</p>}
        {!isLoading && !error && (
          <>
            <div className="characters">
              {characters.map((char) => (
                <div className="character" key={char.id}>
                  <img
                    className="character__image"
                    src={BASE_IMAGE_URL}
                    alt={char.name}
                    loading="lazy"
                  />
                  <p className="character__name">{char.name}</p>
                </div>
              ))}
            </div>
            <div className="pagination">
              <button
                type="button"
                className="pagination__button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                ◀
              </button>
              <p>
                {currentPage} / {totalPages}
              </p>
              <button
                type="button"
                className="pagination__button"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                ▶
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
