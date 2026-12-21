import { useEffect, useState, type SubmitEvent } from 'react';
import './mainPage.css';
import type { CharacterResponse } from '../../types/app_types';
import { getAllCharacters } from '../../api/requestApi';
import { Link, Outlet, useSearchParams } from 'react-router';

const BASE_IMAGE_URL = 'https://rickandmortyapi.com/api/character/avatar/19.jpeg';

export function MainPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Number(searchParams.get('page')) || 1;
  const searchQuery = searchParams.get('search') || '';

  const [inputValue, setInputValue] = useState(searchQuery);

  const [characters, setCharacters] = useState<CharacterResponse[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!searchParams.get('page')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', '1');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCharacters() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getAllCharacters(currentPage, searchQuery, controller.signal);
        setCharacters(data.results);
        setTotalPages(data.info.pages);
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
  }, [currentPage, searchQuery]);

  function handlePageChange(pageNumber: number) {
    if (searchQuery) {
      setSearchParams({ page: String(pageNumber), search: searchQuery });
    } else {
      setSearchParams({ page: String(pageNumber) });
    }
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (inputValue) {
      setSearchParams({ page: String(1), search: inputValue });
    } else {
      setSearchParams({ page: String(1) });
    }
  }

  return (
    <main className="main main_page">
      <div className="main__wrapper">
        {isLoading && <p className="main__title">Загрузка персонажей...</p>}
        {error && <p className="main__title">Ошибка: {error}</p>}
        {!isLoading && !error && (
          <div className="main__content">
            <form className="search_form" onSubmit={handleSubmit}>
              <input
                className="search_form__input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="search..."
              />
              <button type="submit" className="search_form__button">
                Search
              </button>
            </form>
            <div className="characters">
              {characters.map((char) => (
                <Link
                  to={`character/${String(char.id)}?${searchParams.toString()}`}
                  className="character"
                  key={char.id}
                >
                  <img
                    className="character__image"
                    src={BASE_IMAGE_URL}
                    alt={char.name}
                    loading="lazy"
                  />
                  <p className="character__name">{char.name}</p>
                </Link>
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
          </div>
        )}
        <Outlet />
      </div>
    </main>
  );
}
