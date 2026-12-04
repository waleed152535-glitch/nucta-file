"use client";

import { useEffect, useState } from "react";
import { appLockOn, inApp, setAppLock } from "@/components/NativeBridge";

/** In the iPhone, iPad and Mac app only: whether Face ID (or Touch ID) locks the app. */
export default function AppLockSetting() {
  const [shown, setShown] = useState(false);
  const [on, setOn] = useState(true);
  useEffect(() => { if (inApp()) { setShown(true); setOn(appLockOn()); } }, []);
  if (!shown) return null;
  return (
    <div className="card" id="app-lock">
      <div className="hd"><h3>App lock</h3></div>
      <div className="bd">
        <label className="toggle-row">
          <input type="checkbox" checked={on} onChange={(e) => { setOn(e.target.checked); setAppLock(e.target.checked); }} />
          <span>Lock the app with Face ID or Touch ID<small>When the app opens, and when you come back to it after five minutes away. This applies to this device only.</small></span>
        </label>
      </div>
    </div>
  );
}
