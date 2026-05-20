

export function addToFavorites(city){
    return {
        type: "ADD_TO_FAVORITES",
        payload: city
    }
}

export function removeFromFavorites(city){
    return {
        type: "REMOVE_FROM_FAVORITES",
        payload: city
    }
}

