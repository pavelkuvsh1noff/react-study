import './detailedCharacter.css';

import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import type { CharacterResponse } from '../../types/app_types';
import { getCharacter } from '../../api/requestApi';

export function DetailedCharacter() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [character, setCharacter] = useState<CharacterResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const characterId: string = id;
    const controller = new AbortController();

    async function fetchCharacter(elemId: string) {
      setError(null);
      setIsLoading(true);

      try {
        const data = await getCharacter(elemId, controller.signal);
        setCharacter(data);
        console.log(data);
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

    fetchCharacter(characterId);
    return () => controller.abort();
  }, [id]);

  function handleClose() {
    navigate({
      pathname: '/',
      search: searchParams.toString(),
    });
  }

  return (
    <div className="detailed_character">
      <div className="detailed_character__cover">
        <button className="detailed_character__button-close" onClick={handleClose}>
          &times;
        </button>
        <div className="detailed_character__wrapper">
          {isLoading && <p className="main__title">Загрузка персонажа...</p>}
          {error && <p className="main__title">Ошибка: {error}</p>}
          <img className="detailed_character__img" src={character?.image} alt={character?.name} />
          <p className="detailed_character__text">
            Name: <b>{character?.name}</b>
          </p>
          <p className="detailed_character__text">
            Status: <b>{character?.status}</b>
          </p>
          <p className="detailed_character__text">
            Species: <b>{character?.species}</b>
          </p>
          <p className="detailed_character__text">
            Type: <b>{character?.type}</b>
          </p>
          <p className="detailed_character__text">
            Gender: <b>{character?.gender}</b>
          </p>
          <p className="detailed_character__text">
            Total episodes: <b>{character?.episode?.length}</b>
          </p>
        </div>
      </div>
    </div>
  );
}
