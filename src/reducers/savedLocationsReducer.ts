// import type { SavedLocation, WeatherInfo } from '../types/weather';

import type { SavedLocation, WeatherInfo } from '../types/weather';

// export type SavedLocationsAction =
//   | { type: 'SAVE'; payload: SavedLocation }
//   | { type: 'REMOVE'; payload: { id: string } }
//   | { type: 'REFRESH_START'; payload: { id: string } }
//   | { type: 'REFRESH_SUCCESS'; payload: { id: string; weather: WeatherInfo } }
//   | { type: 'REFRESH_ERROR'; payload: { id: string; error: string } };

// export function savedLocationsReducer(
//   state: SavedLocation[],
//   action: SavedLocationsAction,
// ): SavedLocation[] {
//   switch (action.type) {
//     case 'SAVE': {
//       const exists = state.some((item) => item.id === action.payload.id);
//       return exists
//         ? state.map((item) => (item.id === action.payload.id ? action.payload : item))
//         : [...state, action.payload];
//     }

//     case 'REMOVE':
//       return state.filter((item) => item.id !== action.payload.id);

//     case 'REFRESH_START':
//       return state.map((item) =>
//         item.id === action.payload.id ? { ...item, status: 'loading', error: undefined } : item,
//       );

//     case 'REFRESH_SUCCESS':
//       return state.map((item) =>
//         item.id === action.payload.id
//           ? { ...item, status: 'success', weather: action.payload.weather, error: undefined }
//           : item,
//       );

//     case 'REFRESH_ERROR':
//       return state.map((item) =>
//         item.id === action.payload.id
//           ? { ...item, status: 'error', error: action.payload.error }
//           : item,
//       );

//     default:
//       return state;
//   }
// }

export type SavedLocationsAction =
  | { type: 'SAVE'; payload: SavedLocation }
  | { type: 'REMOVE'; payload: { id: string } }
  | { type: 'REFRESH_START'; payload: { id: string } }
  | { type: 'REFRESH_SUCCESS'; payload: { id: string; weather: WeatherInfo } }
  | { type: 'REFRESH_ERROR'; payload: { id: string; error: string } };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'SAVE': {
      const exists = state.some((item) => item.id === action.payload.id);
      return exists
        ? state.map((item) => (item.id === action.payload.id ? action.payload : item))
        : [...state, action.payload];
    }
    case 'REMOVE':
      return state.filter((item) => item.id !== action.payload.id);
    case 'REFRESH_START':
      return state.map((item) =>
        item.id === action.payload.id ? { ...item, status: 'loading', error: undefined } : item,
      );
    case 'REFRESH_SUCCESS': {
      return state.map((item) =>
        item.id === action.payload.id
          ? { ...item, status: 'success', weather: action.payload.weather, error: undefined }
          : item,
      );
    }
    case 'REFRESH_ERROR': {
      return state.map((item) =>
        item.id === action.payload.id
          ? { ...item, status: 'error', error: action.payload.error }
          : item,
      );
    }
    default:
      return state;
  }
}
