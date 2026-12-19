export interface CharacterResponse {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: ResponseUrlGroup;
  location: ResponseUrlGroup;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface ResponseUrlGroup {
  name: string;
  url: string;
}

export interface ResponseInfo {
  count: number;
  next: null | string;
  pages: number;
  prev: null | string;
}

export interface AllCharactersResponse {
  info: ResponseInfo;
  results: CharacterResponse[];
}
