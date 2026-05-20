
export const initialState = {
    cities: []
}

export const favoritesReducer = (state, action) => {
    switch (action.type) {
    case "ADD_TO_FAVORITES": {
      const isAlreadyAdded = state.cities.includes(action.payload);
      if (isAlreadyAdded) {
        return state;
      } else {
        return {
          cities: [action.payload, ...state.cities],
        };
      }
    }
    case "REMOVE_FROM_FAVORITES": {
      return {
        cities: state.cities.filter((city) => city !== action.payload),
      };
    }
    default: {
      return state;
    }
  }
}
