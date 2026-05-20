import { useUser } from "@clerk/react";
import { supabase } from "../supabaseClient";

export function useTrackSearch() {
  const { user, isSignedIn } = useUser();

  const trackSearch = async (cityName) => {
    if (!isSignedIn || !user) return;

    const { error } = await supabase.from("search_history").insert({
      user_id: user.id,
      city_name: cityName.trim(),
    });

    if (error) {
      console.error("[useTrackSearch] Eroare la inserare:", error.message);
    }
  };

  return trackSearch;
}

export default useTrackSearch;
