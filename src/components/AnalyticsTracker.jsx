import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useUser } from "@clerk/react";
import { supabase } from "../supabaseClient";


function getDeviceInfo() {
  const ua = navigator.userAgent;
  let deviceType = "Desktop";
  if (/tablet|ipad|playbook|silk/i.test(ua)) {
    deviceType = "Tablet";
  } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Opera Mini/i.test(ua)) {
    deviceType = "Mobile";
  }

  let browser = "Other";
  if (ua.indexOf("Firefox") > -1) {
    browser = "Firefox";
  } else if (ua.indexOf("Opera") > -1 || ua.indexOf("OPR") > -1) {
    browser = "Opera";
  } else if (ua.indexOf("Chrome") > -1) {
    browser = "Chrome";
  } else if (ua.indexOf("Safari") > -1) {
    browser = "Safari";
  } else if (ua.indexOf("MSIE") > -1 || !!document.documentMode === true) {
    browser = "IE";
  } else if (ua.indexOf("Edge") > -1) {
    browser = "Edge";
  }

  let os = "Other";
  if (ua.indexOf("Win") > -1) os = "Windows";
  else if (ua.indexOf("Mac") > -1) os = "macOS";
  else if (ua.indexOf("X11") > -1) os = "UNIX";
  else if (ua.indexOf("Linux") > -1) os = "Linux";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";

  return { deviceType, browser, os };
}

export function AnalyticsTracker() {
  const { user, isLoaded, isSignedIn } = useUser();
  const location = useLocation();

  
  const sessionIdRef = useRef(null);
  const sessionStartRef = useRef(null);
  const activeSessionDurationRef = useRef(0);
  const lastSessionActiveTickRef = useRef(null);

  
  const currentCityRef = useRef(null);
  const currentCityViewIdRef = useRef(null);
  const currentCityViewStartRef = useRef(null);
  const activeCityDurationRef = useRef(0);
  const lastCityActiveTickRef = useRef(null);

  
  useEffect(() => {
    const tickInterval = setInterval(() => {
      const now = Date.now();

      
      if (sessionIdRef.current && lastSessionActiveTickRef.current !== null) {
        if (document.visibilityState === "visible") {
          const elapsed = (now - lastSessionActiveTickRef.current) / 1000;
          activeSessionDurationRef.current += elapsed;
          sessionStorage.setItem("world_explorer_session_active_duration", activeSessionDurationRef.current.toString());
        }
        lastSessionActiveTickRef.current = now;
      }

      
      if (currentCityRef.current && lastCityActiveTickRef.current !== null) {
        if (document.visibilityState === "visible") {
          const elapsed = (now - lastCityActiveTickRef.current) / 1000;
          activeCityDurationRef.current += elapsed;
        }
        lastCityActiveTickRef.current = now;
      }
    }, 1000);

    const handleVisibilityChange = () => {
      const now = Date.now();
      if (document.visibilityState === "visible") {
        if (lastSessionActiveTickRef.current !== null) {
          lastSessionActiveTickRef.current = now;
        }
        if (lastCityActiveTickRef.current !== null) {
          lastCityActiveTickRef.current = now;
        }
      }
    };

    window.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(tickInterval);
      window.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;

    const initSession = async () => {
      let cachedSessionId = sessionStorage.getItem("world_explorer_session_id");
      let cachedSessionStart = sessionStorage.getItem("world_explorer_session_start");

      if (cachedSessionId && cachedSessionStart) {
        sessionIdRef.current = cachedSessionId;
        sessionStartRef.current = parseInt(cachedSessionStart, 10);
        let cachedActiveDuration = sessionStorage.getItem("world_explorer_session_active_duration");
        activeSessionDurationRef.current = cachedActiveDuration ? parseFloat(cachedActiveDuration) : 0;
        lastSessionActiveTickRef.current = Date.now();
      } else {
        const { deviceType, browser, os } = getDeviceInfo();
        const email = user.primaryEmailAddress?.emailAddress || null;

        try {
          const { data, error } = await supabase
            .from("user_sessions")
            .insert({
              user_id: user.id,
              user_email: email,
              device_type: deviceType,
              browser: browser,
              os: os,
            })
            .select("id")
            .single();

          if (error) {
            console.error("[AnalyticsTracker] Error creating session:", error.message);
            return;
          }

          if (data) {
            sessionIdRef.current = data.id;
            sessionStartRef.current = Date.now();
            activeSessionDurationRef.current = 0;
            lastSessionActiveTickRef.current = Date.now();
            sessionStorage.setItem("world_explorer_session_id", data.id);
            sessionStorage.setItem("world_explorer_session_start", sessionStartRef.current.toString());
            sessionStorage.setItem("world_explorer_session_active_duration", "0");
          }
        } catch (err) {
          console.error("[AnalyticsTracker] Exception during session init:", err);
        }
      }
    };

    initSession();
  }, [user, isLoaded, isSignedIn]);

  
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user || !sessionIdRef.current) return;

    const pathParts = location.pathname.split("/");
    const isCityPage = pathParts[1] === "city" && pathParts[2];
    const cityName = isCityPage ? decodeURIComponent(pathParts[2]) : null;

    
    const endCurrentCityView = async () => {
      const cityViewId = currentCityViewIdRef.current;
      const city = currentCityRef.current;
      const duration = Math.round(activeCityDurationRef.current);

      if (cityViewId) {
        try {
          await supabase
            .from("city_views")
            .update({
              last_ping: new Date().toISOString(),
              duration_seconds: duration,
            })
            .eq("id", cityViewId);
        } catch (err) {
          console.error(`[AnalyticsTracker] Error ending city view for ${city}:`, err);
        }
      }

      currentCityRef.current = null;
      currentCityViewIdRef.current = null;
      currentCityViewStartRef.current = null;
      lastCityActiveTickRef.current = null;
    };

    
    const startNewCityView = async (newCity) => {
      currentCityRef.current = newCity;
      currentCityViewStartRef.current = Date.now();
      activeCityDurationRef.current = 0;
      lastCityActiveTickRef.current = Date.now();

      try {
        const { data, error } = await supabase
          .from("city_views")
          .insert({
            session_id: sessionIdRef.current,
            user_id: user.id,
            city_name: newCity,
          })
          .select("id")
          .single();

        if (error) {
          console.error(`[AnalyticsTracker] Error starting city view for ${newCity}:`, error.message);
          return;
        }

        if (data) {
          currentCityViewIdRef.current = data.id;
        }
      } catch (err) {
        console.error(`[AnalyticsTracker] Exception starting city view for ${newCity}:`, err);
      }
    };

    
    
    if (!cityName || currentCityRef.current !== cityName) {
      if (currentCityRef.current) {
        endCurrentCityView();
      }
    }

    
    const handleTrackCityView = async (e) => {
      const verifiedCityName = e.detail.city;
      
      if (currentCityRef.current !== verifiedCityName) {
        if (currentCityRef.current) {
          await endCurrentCityView();
        }
        await startNewCityView(verifiedCityName);
      }
    };

    window.addEventListener("track-city-view", handleTrackCityView);

    return () => {
      window.removeEventListener("track-city-view", handleTrackCityView);
    };
  }, [location.pathname, user, isLoaded, isSignedIn]);

  
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;

    const interval = setInterval(async () => {
      
      if (sessionIdRef.current) {
        const sessionDuration = Math.round(activeSessionDurationRef.current);
        try {
          await supabase
            .from("user_sessions")
            .update({
              last_ping: new Date().toISOString(),
              duration_seconds: sessionDuration,
            })
            .eq("id", sessionIdRef.current);
        } catch (err) {
          console.warn("[AnalyticsTracker] Session heartbeat failed:", err);
        }
      }

      
      if (currentCityViewIdRef.current) {
        const cityDuration = Math.round(activeCityDurationRef.current);
        try {
          await supabase
            .from("city_views")
            .update({
              last_ping: new Date().toISOString(),
              duration_seconds: cityDuration,
            })
            .eq("id", currentCityViewIdRef.current);
        } catch (err) {
          console.warn("[AnalyticsTracker] City view heartbeat failed:", err);
        }
      }
    }, 15000);

    
    const handleBeforeUnload = () => {
      if (sessionIdRef.current) {
        const sessionDuration = Math.round(activeSessionDurationRef.current);
        const sessionData = JSON.stringify({
          last_ping: new Date().toISOString(),
          duration_seconds: sessionDuration
        });
        const blob = new Blob([sessionData], { type: 'application/json' });
        const beaconUrl = `${process.env.REACT_APP_SUPABASE_URL}/rest/v1/user_sessions?id=eq.${sessionIdRef.current}&apikey=${process.env.REACT_APP_SUPABASE_ANON_KEY}`;
        navigator.sendBeacon(beaconUrl, blob);
      }

      if (currentCityViewIdRef.current) {
        const cityDuration = Math.round(activeCityDurationRef.current);
        const cityData = JSON.stringify({
          last_ping: new Date().toISOString(),
          duration_seconds: cityDuration
        });
        const beaconUrl = `${process.env.REACT_APP_SUPABASE_URL}/rest/v1/city_views?id=eq.${currentCityViewIdRef.current}&apikey=${process.env.REACT_APP_SUPABASE_ANON_KEY}`;
        const blob = new Blob([cityData], { type: 'application/json' });
        navigator.sendBeacon(beaconUrl, blob);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isLoaded, isSignedIn, user]);

  return null;
}

export default AnalyticsTracker;
